import logo from "../assets/images/logo.png";
import CountDiv from "./CountDiv";
import coin1 from "../assets/images/coin1.png";
import honey from "../assets/images/honey.png";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import NotificationModal from "./NotificationModal";
import NotificationDetails from "./NotificationDetails";
import NicknameModal from "./NicknameModal";
import Token from "./Token";
import eth from "../assets/images/eth.png";
import { FaUserLarge, FaBell } from "react-icons/fa6";
import useDisplayScaling from "../hooks/useDisplayScale";

// 🟢 wagmi + api
import { useAccount, useReadContract, useBalance } from "wagmi";
import { formatUnits } from "viem";
import api from "../lib/api";
import ERC20_ABI from "../ABI/erc20.json";
import ERC721_ABI from "../ABI/NFT.json";

// Small details modal (new)
import NotificationDetailsModal from "./NotificationDetailsModal";

// 🟢 read addresses from env (same names you used)
const HONEY_TOKEN = import.meta.env.VITE_HONEY_TOKEN;
const BAKA_NFT = import.meta.env.VITE_BAKE_NFT;

const Header = () => {
  const [profileModal, setProfileModal] = useState(false);

  // 🔔 notifications: modal open + dynamic data
  const [notificationModal, setNotificationModal] = useState(false);
  const [notifications, setNotifications] = useState([]); // list from API
  const [notifNextCursor, setNotifNextCursor] = useState(null);
  const [notifHasMore, setNotifHasMore] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // 🔔 details modal
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const detailsLoadingRef = useRef(false);

  const [userProfile, setUserProfile] = useState(null);

  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  const displayScale = useDisplayScaling();
  const scale = displayScale * 100;

  // 🟢 wallet/account
  const { address, isConnected } = useAccount();

  const [myItems, setMyItems] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!self) { setMyItems([]); return; }
        const { data } = await api.get(`/items/itemnfts/${address}`);
        const holdings = data?.holdings || [];
        const expanded = holdings.flatMap((h) => {
          const count = Number(h.balance || 0);
          if (!count) return [];
          return Array.from({ length: count }, (_, i) => ({
            tokenId: Number(h.tokenId),
            name: h.name,
            description: h.description,
            image: h.image || h.uri || "",
            index: i,
          }));
        });
        if (!cancelled) setMyItems(expanded);
      } catch (e) {
        console.error("items load error", e);
        setMyItems([]);
      }
    })();
    return () => { cancelled = true; };
  }, [address]);

  // 🟢 ETH balance (for tokens in NicknameModal)
  const { data: ethBal } = useBalance({ address, query: { enabled: Boolean(address) } });
  const ethBalance = useMemo(() => {
    const v = ethBal?.formatted ? Number(ethBal.formatted) : 0;
    if (!v) return "0.00";
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(2)}K`;
    return v.toFixed(2);
  }, [ethBal]);

  // 🟡 Honey balance
  const { data: honeyRaw } = useReadContract({
    address: HONEY_TOKEN,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: [address ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: Boolean(HONEY_TOKEN) },
  });

  const { data: honeyDecimals } = useReadContract({
    address: HONEY_TOKEN,
    abi: ERC20_ABI,
    functionName: "decimals",
    query: { enabled: Boolean(HONEY_TOKEN) },
  });

  const honeyBalance = useMemo(() => {
    try {
      if (!honeyRaw || honeyDecimals == null) return "0.00";
      const v = Number(formatUnits(honeyRaw, Number(honeyDecimals)));
      if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
      if (v >= 1_000) return `${(v / 1_000).toFixed(2)}K`;
      return v.toFixed(2);
    } catch {
      return "0.00";
    }
  }, [honeyRaw, honeyDecimals]);

  // 🔷 BAKA NFT count (header left counter)
  const { data: nftRaw } = useReadContract({
    address: BAKA_NFT,
    abi: ERC721_ABI,
    functionName: "balanceOf",
    args: [address ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: Boolean(BAKA_NFT) },
  });
  const nftBalance = nftRaw ? String(nftRaw) : "0";

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);

  // 👤 profile (avatar/nickname + nfts for modal)
  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      try {
        if (!isConnected || !address) {
          setUserProfile(null);
          return;
        }
        const res = await api.get("/user/profile", { params: { address } });
        if (!cancelled) setUserProfile(res?.data ?? null);
      } catch {
        if (!cancelled) setUserProfile(null);
      }
    }
    loadProfile();
    return () => { cancelled = true; };
  }, [isConnected, address]);

  // 🔔 poll unread count (little green dot logic)
  useEffect(() => {
    let t;
    let cancelled = false;

    async function fetchStats() {
      try {
        if (!address) {
          if (!cancelled) setUnreadCount(0);
          return;
        }
        const res = await api.get("/notifications/stats", {
          params: { wallet: address },
        });
        if (!cancelled) setUnreadCount(Number(res?.data?.unreadCount || 0));
      } catch {
        if (!cancelled) setUnreadCount(0);
      }
    }

    // initial + poll every 15s
    fetchStats();
    t = setInterval(fetchStats, 15000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [address]);

  // 🔔 fetch notifications (first page or next)
  const fetchNotifications = useCallback(
    async (isNext = false) => {
      if (!address) return;
      if (notifLoading) return;

      setNotifLoading(true);
      try {
        const params = {
          wallet: address,
          limit: 15,
        };
        if (isNext && notifNextCursor) params.cursor = notifNextCursor;

        const res = await api.get("/notifications", { params });
        const list = Array.isArray(res?.data?.notifications) ? res.data.notifications : [];
        const nextCursor = res?.data?.nextCursor || null;
        const hasMore = Boolean(res?.data?.hasMore);

        setNotifications((prev) => (isNext ? [...prev, ...list] : list));
        setNotifNextCursor(nextCursor);
        setNotifHasMore(hasMore);
      } catch (e) {
        // silent fail to keep UI unchanged
      } finally {
        setNotifLoading(false);
      }
    },
    [address, notifLoading, notifNextCursor]
  );

  // 🔔 open modal → load first page
  const openNotifications = useCallback(() => {
    setNotificationModal(true);
    if (!notifications.length) {
      fetchNotifications(false);
    }
  }, [notifications.length, fetchNotifications]);

  // 🔔 "See details" -> load one notification (with enrichment)
  const handleSeeDetails = useCallback(
    async (notifId) => {
      if (!notifId || detailsLoadingRef.current) return;
      detailsLoadingRef.current = true;
      try {
        const res = await api.get(`/notifications/${notifId}`, {
          params: { enrich: true },
        });
        const payload = res?.data || {};
        setSelectedNotif(payload);
        setDetailsOpen(true);
      } catch (e) {
        // silent to keep UI
      } finally {
        detailsLoadingRef.current = false;
      }
    },
    []
  );

  // 🔔 render each notification row using your existing NotificationDetails component
  const renderedNotifications = useMemo(() => {
    return notifications.map((doc) => (
      <NotificationDetails
        key={doc._id}
        // Your component uses {message, time}. Keep the same props:
        message={doc?.message || doc?.type || ""}
        time={new Date(doc?.createdAt || Date.now()).toLocaleString()}
        // Add a see-details action if your component accepts it.
        // If it doesn't, you can keep NotificationDetails unchanged and handle clicks inside NotificationModal list item.
        onSeeDetails={() => handleSeeDetails(doc._id)}
      />
    ));
  }, [notifications, handleSeeDetails]);

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ✅ tokens for NicknameModal: live ETH + HON (honeyBalance)
  const tokens = useMemo(
    () => [
      { name: "ETH", amount: ethBalance, image: eth, bgColor: "bg-purple-50" },
      { name: "HON", amount: honeyBalance, image: honey, bgColor: "bg-yellow-100" },
    ],
    [ethBalance, honeyBalance]
  );

  // ✅ NFT description cell; if `img` is missing => use current fallback Token (eth icon) and show tokenId
  const NftDescription = useCallback(
    ({ floorPrice }) => (
      <div
        className={`flex justify-start ${
          scale <= 100 ? "gap-2" : scale <= 125 ? "gap-2" : "gap-1"
        }`}
      >
        <Token
          image={eth}
          border={"p-[2px]"}
          bgSize={
            scale <= 100
              ? "30px 30px"
              : scale <= 125
              ? "30px 30px"
              : "20px 20px"
          }
          bgPosition={"center"}
          height={scale <= 100 ? "h-4" : scale <= 125 ? "h-4" : "h-2.5"}
          width={scale <= 100 ? "w-4" : scale <= 125 ? "w-4" : "w-2.5"}
        />
        <p className="pt-0.5">
          {String(floorPrice ?? "").toString().padStart(4, "0")}
        </p>
      </div>
    ),
    [scale]
  );

  // ✅ nfts for NicknameModal: built from API; fallback to previous placeholder style
  const nfts = useMemo(() => {
    const list = userProfile?.nfts;
    if (Array.isArray(list) && list.length) {
      return list.map((n) => ({
        id: String(n.tokenId ?? ""),
        imgUrl: n.uri || "",
        description: <NftDescription floorPrice={n.floorAskPrice} />,
      }));
    }
    return Array(0)
      .fill()
      .map((_, i) => ({
        id: String(i).padStart(5, "0"),
        imgUrl: "",
        description: <NftDescription img={""} floorPrice={0} />,
      }));
  }, [userProfile, NftDescription]);

  const NotificationBell = useCallback(
    ({ size, iconSize, dotSize }) => (
      <div className="relative p-[3px] rounded-full bg-gradient-to-r from-yellow-50 to-yellow-400">
        <div
          onClick={openNotifications}
          className={`cursor-pointer rounded-full bg-black bg-center bg-no-repeat bg-contain flex justify-center items-center`}
          style={{ width: size, height: size }}
          title="Notifications"
        >
          <FaBell className="text-[#FF0D56]" size={iconSize} />
          {/* green dot only if unreadCount > 0 */}
          {unreadCount > 0 && (
            <span
              className="bg-green-400 rounded-full absolute top-1/2 -translate-y-[140%] right-1/2 translate-x-[140%]"
              style={{ width: dotSize, height: dotSize }}
            />
          )}
        </div>
      </div>
    ),
    [openNotifications, unreadCount]
  );

  const countDivConfig = useMemo(
    () => ({
      mobile: {
        logoSize: "h-10",
        rounded: "rounded-[6px]",
        border: "p-[2px]",
        coin: {
          bgImageSize: "28px 28px",
          width: "w-6",
          height: "h-6",
          countClass: "text-[10px]",
          extraClasses: "!min-w-20 !py-[2px]",
          coin1Position: "-2px -1px",
          coin2Position: "-2px -0.2px",
        },
        profile: {
          iconSize: 12,
          width: "w-6",
          height: "h-6",
          countClass: "text-[10px]",
          extraClasses: "!min-w-20 !py-[2px]",
        },
        bell: {
          size: "2.25rem",
          iconSize: 15,
          dotSize: "0.375rem",
        },
      },
      tablet: {
        logoSize: "h-24",
        rounded: "rounded-[10px]",
        border: "p-[3px]",
        coin: {
          bgImageSize: "47px 47px",
          width: "w-10",
          height: "h-10",
          countClass: "text-[16px]",
          extraClasses: "!min-w-28 !py-[2px]",
          coin1Position: "-3.5px -1.5px",
          coin2Position: "-3px -0.5px",
        },
        profile: {
          iconSize: 20,
          width: "w-10",
          height: "h-10",
          countClass: "text-[16px]",
          extraClasses: "!min-w-28 !py-[2px]",
        },
        bell: {
          size: "3rem",
          iconSize: 24,
          dotSize: "0.5rem",
        },
      },
      bigDesktop: {
        logoSize: scale <= 100 ? "h-33" : scale <= 125 ? "h-24" : "h-20",
        rounded: "rounded-[10px]",
        border: "p-[3px]",
        coin: {
          bgImageSize:
            scale <= 100
              ? "59px 59px"
              : scale <= 125
              ? "46px 46px"
              : "38px 38px",
          width: scale <= 100 ? "w-12" : scale <= 125 ? "w-10" : "w-8",
          height: scale <= 100 ? "h-12" : scale <= 125 ? "h-10" : "h-8",
          countClass:
            scale <= 100
              ? "text-[14px]"
              : scale <= 125
              ? "text-[12px]"
              : "text-[9px]",
          extraClasses:
            scale <= 100
              ? "!min-w-40 !py-1.5"
              : scale <= 125
              ? "!min-w-32 !py-1.5"
              : "!min-w-30 !py-1.5",
          coin1Position:
            scale <= 100
              ? "-5px -3px"
              : scale <= 125
              ? "-3px -1px"
              : "-3px -1.5px",
          coin2Position:
            scale <= 100
              ? "-6px -2px"
              : scale <= 125
              ? "-2.8px 0px"
              : "-2.8px -0.5px",
        },
        profile: {
          iconSize: scale <= 100 ? 26 : scale <= 125 ? 24 : 20,
          width: scale <= 100 ? "w-12" : scale <= 125 ? "w-10" : "w-8",
          height: scale <= 100 ? "h-12" : scale <= 125 ? "h-10" : "h-8",
          countClass:
            scale <= 100
              ? "text-[14px]"
              : scale <= 125
              ? "text-[12px]"
              : "text-[9px]",
          extraClasses:
            scale <= 100
              ? "!min-w-40 !py-1.5"
              : scale <= 125
              ? "!min-w-32 !py-1.5"
              : "!min-w-30 !py-1.5",
        },
        bell: {
          size: scale <= 100 ? "3rem" : scale <= 125 ? "2.5rem" : "2.2rem",
          iconSize: scale <= 100 ? 28 : scale <= 125 ? 22 : 18,
          dotSize: "0.5rem",
        },
      },
    }),
    [scale]
  );

  const renderHeader = useCallback(() => {
    let config, padding, logoSize;

    if (windowSize.width < 640) {
      config = countDivConfig.mobile;
      padding = "px-6 py-4";
      logoSize = config.logoSize;
    } else if (windowSize.width < 1280) {
      config = countDivConfig.tablet;
      padding = "px-6 py-10";
      logoSize = config.logoSize;
    } else {
      config = countDivConfig.bigDesktop;
      padding = "pt-20 px-40";
      logoSize = config.logoSize;
    }

    return (
      <div className={`flex justify-between items-center ${padding} z-50`}>
        <div>
          <img src={logo} alt="Bakakuma Logo" className={logoSize} />
        </div>
        <div className="flex items-center gap-8">
          {/* 🔷 BAKA NFT balance (keeps exact placement & styles) */}
          <CountDiv
            image={coin1}
            count={isConnected ? nftBalance : "0"}
            backgroundPosition={config.coin.coin1Position}
            bgImageSize={config.coin.bgImageSize}
            width={config.coin.width}
            height={config.coin.height}
            countClass={config.coin.countClass}
            rounded={config.rounded}
            border={config.border}
            extraClasses={config.coin.extraClasses}
            isGrid={false}
          />

          {/* 🟡 Honey token balance (replaces {scale}) */}
          <CountDiv
            image={honey}
            count={isConnected ? honeyBalance : "0.00"}
            backgroundPosition={config.coin.coin2Position}
            width={config.coin.width}
            height={config.coin.height}
            rounded={config.rounded}
            border={config.border}
            countClass={config.coin.countClass}
            extraClasses={config.coin.extraClasses}
            bgImageSize={config.coin.bgImageSize}
            isGrid={false}
          />

          {/* 👤 Profile avatar + nickname (keeps same layout) */}
          <CountDiv
            image={
              userProfile?.user ? (
                <img
                  src={userProfile?.user.avatar?.imageUrl}
                  alt="avatar"
                  className="rounded-full w-full h-full object-cover"
                />
              ) : (
                <FaUserLarge
                  className="text-white"
                  size={config.profile.iconSize}
                />
              )
            }
            icon
            width={config.profile.width}
            countClass={config.profile.countClass}
            extraClasses={`${config.profile.extraClasses} cursor-pointer`}
            rounded={config.rounded}
            border={config.border}
            height={config.profile.height}
            count={userProfile?.user?.name || "Profile"}
            bgColor={"bg-pink-800"}
            bgImageSize={"38px 38px"}
            onClick={() => setProfileModal(true)}
            isGrid={false}
          />

          <NotificationBell
            size={config.bell.size}
            iconSize={config.bell.iconSize}
            dotSize={config.bell.dotSize}
          />
        </div>
      </div>
    );
  }, [
    windowSize.width,
    countDivConfig,
    NotificationBell,
    scale,
    isConnected,
    honeyBalance,
    nftBalance,
    userProfile,
  ]);

  return (
    <>
      {renderHeader()}

      {hasMounted && (
      <>
        <NotificationModal
          notifications={renderedNotifications}
          tab={"Notification"}
          activeTab={"Notification"}
          open={notificationModal}
          setModal={setNotificationModal}
          loading={notifLoading}
          onLoadMore={notifHasMore ? () => fetchNotifications(true) : undefined}
          hasMore={notifHasMore}
        />

        <NotificationDetailsModal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          data={selectedNotif}
        />

        <NicknameModal
          isOpen={profileModal}
          onClose={() => setProfileModal(false)}
          user={userProfile?.user}
          status={userProfile?.status}
          tokens={tokens}
          items={myItems}
          nfts={nfts}
        />
      </>
    )}
  </>
  );
};

export default Header;
