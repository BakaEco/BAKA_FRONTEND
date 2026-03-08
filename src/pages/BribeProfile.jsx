import BackGround2 from "../components/Background2";
import Header from "../components/Header";
import HeadingCard from "../components/HeadingCard";
import Polygon from "../components/Polygon";
import Token from "../components/Token";
import UserCard from "../components/UserCard";
import BribeComponent from "./BribeComponent";
import user2 from "../assets/images/user2.png";
import rank from "../assets/images/rank.png";
import PlayerStatusCard from "../components/PlayerStatusCard.jsx";
import { useEffect, useState, useMemo } from "react";
import BribeSweepPanel from "../components/BribeSweepPanel.jsx";
import { FaArrowLeft } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import useDisplayScaling from "../hooks/useDisplayScale.js";
import { BsFiles } from "react-icons/bs";
import { FaSearch } from "react-icons/fa";
import api from "../lib/api";
import { toast } from "react-toastify";
import { useAccount } from "wagmi";

const BribeProfile = () => {
  const { address } = useAccount();
  const [activeTab, setActiveTab] = useState("tab");
  const navigate = useNavigate();
  const [position, setPosition] = useState(0);

  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  const [walletAddress, setWalletAddress] = useState("");
  const [myItems, setMyItems] = useState([]);

  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // 🔹 Players list + battle stats
  const [players, setPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  /* --------------------------- INIT LOCAL WALLET --------------------------- */
  useEffect(() => {
    const stored = localStorage.getItem("selectedBribeUser");
    setWalletAddress(stored ? stored.replace(/"/g, "") : "");
  }, []);

  useEffect(() => {
    if (!walletAddress) return;
  
    const loadPosition = async () => {
      try {
        const resp = await api.get("/user/getAllUsersWithBattleDetials", {
          params: { phase: 1 }, // or PHASE if you have variable
        });

        const list = resp?.data?.users || [];
  
        // ⭐ KEEP ONLY USERS WHO PARTICIPATED IN AT LEAST 1 BATTLE
      const activeUsers = list.filter(
        (u) => Number(u.playerStats?.battles ?? 0) > 0
      );

      // ⭐ Build ranking based only on active participants
      const ranked = activeUsers
        .map((u) => ({
          address: u.address?.toLowerCase(),
          score: Number(u.playerStats?.score ?? 0),
        }))
        .sort(
          (a, b) =>
            b.score - a.score || a.address.localeCompare(b.address) // stable sorting
        );

        const idx = ranked.findIndex(
          (x) => x.address === walletAddress.toLowerCase()
        );

        // if found → index + 1 ; else → 0
        setPosition(idx >= 0 ? idx + 1 : 0);
      } catch (err) {
        console.error("Failed to calculate position", err);
        setPosition(0);
      }
    };
  
    loadPosition();
  }, [walletAddress]);
  
  

  /* --------------------------- DISPLAY SCALE HOOK -------------------------- */
  useEffect(() => {
    setScale(displayScale * 100);
  }, [displayScale]);

  /* ----------------------- WINDOW SIZE LISTENER ---------------------------- */
  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleResize);
      handleResize();
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  /* --------------------------- LOAD USER PROFILE --------------------------- */
  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        if (!walletAddress) {
          setUserProfile(null);
          setLoadingProfile(false);
          return;
        }

        const res = await api.get("/user/profile", {
          params: { address: walletAddress },
        });

        if (!cancelled) {
          setUserProfile(res?.data ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setUserProfile(null);
        }
        console.error("Profile fetch error:", err?.message || err);
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [walletAddress]);

  /* ---------------------------- LOAD ITEMS (NFTs) -------------------------- */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (!walletAddress) {
          setMyItems([]);
          return;
        }
        const { data } = await api.get(`/items/itemnfts/${walletAddress}`);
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
        if (!cancelled) setMyItems([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [walletAddress]);

  /* ---------------------- LOAD ALL PLAYERS + BATTLE STATS ------------------ */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoadingPlayers(true);
        const { data } = await api.get("/user/getAllUsersWithBattleDetials", {
          // if you support phase in backend, add here:
          // params: { phase: 1 },
        });

        if (!cancelled) {
          if (data?.success && Array.isArray(data.users)) {
            setPlayers(data.users);
          } else {
            setPlayers([]);
          }
        }
      } catch (e) {
        console.error("players load error", e);
        if (!cancelled) setPlayers([]);
      } finally {
        if (!cancelled) setLoadingPlayers(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  /* --------------------------- DERIVED USER FIELDS ------------------------- */
  const safeNickname =
    userProfile?.user?.name?.trim().length > 0
      ? userProfile.user.name
      : "USER NICK NAME";

  const fullAddress = userProfile?.user?.address || walletAddress || "123456009";
  const shortAddress =
    fullAddress && fullAddress.startsWith("0x") && fullAddress.length > 12
      ? `${fullAddress.slice(0, 6)}...${fullAddress.slice(-4)}`
      : fullAddress || "123456009";

  const statusText =
    userProfile?.user?.status &&
    String(userProfile.user?.status).trim().length > 0
      ? userProfile.user.status
      : "Status Quo";

  const avatarUrl =
    userProfile?.user?.avatar?.imageUrl?.trim()
      ? userProfile.user.avatar.imageUrl
      : user2;

  /* -------------------------- TOKEN POLYGONS (ITEMS) ----------------------- */
  const tokenPolygons = useMemo(
    () =>
      myItems.map((item, idx) => (
        <div key={idx} className="shrink-0">
          <Polygon
            image={item.image}
            name={item.name}
            description={item.description}
            width={`w-7 sm:w-15 lg:w-20  ${
              scale <= 100
                ? "xl:w-[75px]"
                : scale <= 125
                ? "xl:w-[55px]"
                : "xl:w-[38px]"
            }`}
            height={`h-6 sm:h-14 lg:h-18  ${
              scale <= 100 ? "xl:h-16" : scale <= 125 ? "xl:h-12" : "xl:h-8"
            }`}
            border={`inset-[1px] sm:inset-[3px] ${
              scale <= 100
                ? "xl:inset-[3px]"
                : scale <= 125
                ? "xl:inset-[3px]"
                : "xl:inset-[2px]"
            }`}
            bgColor={"bg-blue-800"}
          />
        </div>
      )),
    [myItems, scale]
  );

  /* ------------------------ FILTER & MAP PLAYER LIST ----------------------- */

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return players;

    return players.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const addr = (p.address || "").toLowerCase();
      return name.includes(q) || addr.includes(q);
    });
  }, [players, searchQuery]);

  const playerStatusCards = useMemo(
    () =>
      filteredPlayers.map((p, index) => {
        const avatar =
          p?.avatar?.imageUrl?.trim() ? p.avatar.imageUrl : user2;
        const stats = p.playerStats || {};
        return (
          <PlayerStatusCard
            key={p._id || p.address || index}
            windowSize={windowSize}
            scale={scale}
            avatar1={avatar}
            name1={p.name || "Unknown"}
            address1={p.address}
            rank1={index + 1}
            battles1={stats.battles ?? 0}
            wins1={stats.wins ?? 0}
            losses1={stats.losses ?? 0}
            ties1={stats.ties ?? 0}
            score1={stats.score ?? 0}
          />
        );
      }),
    [filteredPlayers, windowSize, scale]
  );

  /* ------------------------------- RENDER ---------------------------------- */

  return (
    <BackGround2>
      <div
        className={`absolute ${
          scale <= 125 ? "xl:-top-12" : "top-0 xl:-top-12"
        }  left-0 w-full`}
      >
        <Header />
      </div>
      <div
        className={`flex gap-4 xl:px-28 sm:px-12 absolute   left-1/2 -translate-x-1/2 lg:top-50   px-4 top-20 sm:top-38  ${
          scale <= 100
            ? "absolute xl:top-52 left-1/2 -translate-x-1/2 xl:w-[100vw]"
            : scale <= 125
            ? "absolute xl:top-34 left-1/2 -translate-x-1/2 xl:w-[100vw] xl:h-[540px]"
            : "absolute  xl:top-27 left-1/2 -translate-x-1/2 xl:w-[98vw] xl:h-[440px]"
        } `}
      >
        <p
          className="text-white text-[10px] cursor-pointer "
          onClick={() => {
            navigate(-1);
          }}
        >
          <FaArrowLeft size={windowSize.width < 640 ? 20 : 30} />
        </p>

        {/* LEFT PANEL */}
        <div className="border-1 border-white rounded-2xl bg-black/30 backdrop-blur-lg sm:!w-[49vw] lg:!w-[480px] xl:!w-[28vw]  w-[300px] ">
          <div className=" border-r sm:pt-4 pt-2 pl-4 ">
            {/* Top card */}
            <div className="flex items-center gap-6 relative">
              <UserCard
                image={avatarUrl}
                bgColor={"bg-black"}
                imageFit="contain"
                outerShadow
                height={`${
                  scale <= 100
                    ? "xl:h-32"
                    : scale <= 125
                    ? "xl:h-25"
                    : "xl:h-18"
                } sm:h-22 lg:h-30 h-15`}
                width={`${
                  scale <= 100
                    ? "xl:w-32"
                    : scale <= 125
                    ? "xl:w-25"
                    : "xl:w-18"
                }  sm:w-22 lg:w-30 w-15`}
                imageSize={
                  windowSize?.width < 640
                    ? "46px 46px"
                    : windowSize?.width < 1024
                    ? "80px 80px"
                    : windowSize?.width < 1280
                    ? "90px 90px"
                    : `${
                        scale <= 100
                          ? "110px 110px"
                          : scale <= 125
                          ? "80px 80px"
                          : "66px 66px"
                      }`
                }
                rounded={`!rounded-[12px] sm:!rounded-[12px] lg:!rounded-[12px] ${
                  scale <= 100
                    ? "xl:!rounded-[12px]"
                    : scale <= 125
                    ? "xl:!rounded-[12px]"
                    : "xl:!rounded-[8px]"
                }`}
                gradientBorder={`p-[1.5px] sm:p-[4px] lg:p-[4px] ${
                  scale <= 100
                    ? "xl:p-[4px]"
                    : scale <= 125
                    ? "xl:p-[4px]"
                    : "xl:p-[2px]"
                }`}
              />
              <div className="flex flex-col gap-4">
                <div>
                  <p
                    className={` flex items-center gap-0.5 ${
                      scale <= 100
                        ? "xl:text-sm"
                        : scale <= 125
                        ? "xl:text-[10px]"
                        : "xl:text-[8px]"
                    } sm:text-[14px] lg:text-[16px] text-[6px] text-white mb-[2px] sm:mb-2"`}
                  >
                    {shortAddress}{" "}
                    <BsFiles
                      scale={4}
                      className="text-white cursor-pointer"
                      onClick={() => {
                        if (fullAddress) {
                          navigator.clipboard.writeText(fullAddress);
                          toast.success("Address copied!");
                        }
                      }}
                    />
                  </p>
                  <h2
                    className={`  ${
                      scale <= 100
                        ? "xl:text-3xl"
                        : scale <= 125
                        ? "xl:text-[20px]"
                        : "xl:text-[18px]"
                    } font-bold  sm:text-[18px] lg:text-[24px]  text-[10px] text-white`}
                  >
                    {safeNickname}
                  </h2>
                  <p
                    className={` flex items-center gap-0.5  ${
                      scale <= 100
                        ? "xl:text-normal"
                        : scale <= 125
                        ? "xl:text-[12px]"
                        : "xl:text-[10px]"
                    } sm:text-[12px] lg:text-[14px] text-[8px] text-white mt-2 sm:mt-4`}
                  >
                    {statusText}{" "}
                  </p>
                </div>
              </div>
              <div
                className={`absolute top-0  sm:-right-3 right-2 lg:w-30 lg:h-26 xl:w-40 sm:w-22 sm:h-18 w-14 xl:h-32 h-10 ${
                  scale <= 100
                    ? "xl:-right-6"
                    : scale <= 125
                    ? "xl:-right-15"
                    : "xl:-right-20"
                }`}
              >
                <div className="relative w-full h-full">
                  <img
                    src={rank}
                    alt="Badge"
                    className={`absolute inset-0 sm:w-22 sm:h-18 lg:w-30 lg:h-26 w-14  h-10 object-cover z-0 ${
                      scale <= 100
                        ? "xl:w-40 xl:h-32"
                        : scale <= 125
                        ? "xl:w-30 xl:h-24"
                        : "xl:w-22 xl:h-16"
                    } `}
                  />
                  <div
                    className={`absolute inset-0 flex items-center justify-center z-10 lg:w-30 lg:h-26 ${
                      scale <= 100
                        ? "xl:w-40 xl:h-32"
                        : scale <= 125
                        ? "xl:w-30 xl:h-24"
                        : "xl:w-22 xl:h-16"
                    }`}
                  >
                    <span
  className={`text-transparent sm:text-[14px] text-[10px]
   bg-gradient-to-r from-yellow-200 via-yellow-300 to-yellow-100 bg-clip-text
   font-bold drop-shadow-[0_0_6px_rgba(255,215,0,0.8)]
   ${
     scale <= 100
       ? "xl:text-2xl"
       : scale <= 125
       ? "xl:text-[14px]"
       : "xl:text-[10px]"
   }`}
>
  {position || 0}
  <span
    className={`xl:text-lg sm:text-[12px] text-[8px] ${
      scale <= 100
        ? "xl:text-lg"
        : scale <= 125
        ? "xl:text-[12px]"
        : "xl:text-[8px]"
    }`}
  >
    {position === 1 ? "st" : position === 2 ? "nd" : position === 3 ? "rd" : "th"}
  </span>
</span>

                  </div>
                </div>
              </div>
            </div>

            {/* -------- OPPONENT ITEM NFT (HORIZONTAL SCROLL) -------- */}
            <div className="sm:mt-6 mt-2">
              <div className="flex flex-col items-start gap-2 mb-2">
                <HeadingCard
                  bgColor={"bg-black"}
                  heading={"OPPONENT ITEM NFT"}
                  rounded={`!rounded-[4px] sm:!rounded-[6px] lg:!rounded-[6px] ${
                    scale <= 100
                      ? "xl:!rounded-[6px]"
                      : scale <= 125
                      ? "xl:!rounded-[6px]"
                      : "xl:!rounded-[6px]"
                  }`}
                  border={`p-[1.5px] sm:p-[1.5px] lg:p-[2px] ${
                    scale <= 100
                      ? "xl:p-[2px]"
                      : scale <= 125
                      ? "xl:p-[1.5px]"
                      : "xl:p-[1.5px]"
                  }`}
                  width={`w-30 sm:w-52 ${
                    scale <= 100
                      ? "xl:w-52"
                      : scale <= 125
                      ? "xl:w-44"
                      : "xl:w-36"
                  }`}
                  textSize={`text-[8px] sm:text-[10px] lg:text-[14px] ${
                    scale <= 100
                      ? "xl:text-[12px]"
                      : scale <= 125
                      ? "xl:text-[10px]"
                      : "xl:text-[8px]"
                  }`}
                />

                {/* Border + scroll container */}
                <div className="w-full">
                  <div
                    className="p-[1.5px] rounded-lg bg-gradient-to-r gradient-border"
                    style={{
                      boxShadow: "4px 4px 10px rgba(0, 0, 0, .3)",
                    }}
                  >
                    <div
                      className={`
                        rounded-lg
                        flex flex-nowrap items-center
                        gap-2 sm:gap-2 lg:gap-2
                        sm:pb-3 pb-2 sm:pt-2 pt-1
                        px-3
                        overflow-x-auto overflow-y-hidden
                      `}
                      style={{
                        background:
                          "linear-gradient(to right, rgba(0, 0, 0, 0) 10%, rgba(32, 210, 201, 0.4) 30%, rgba(5, 142, 255, 0.4) 50%, rgba(32, 210, 201, 0.4) 70%, rgba(0, 0, 0, 0) 100%)",
                      }}
                    >
                      {tokenPolygons.length > 0 ? (
                        tokenPolygons
                      ) : (
                        <span className="text-[10px] sm:text-xs text-white py-1">
                          No item NFTs found.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* -------- PLAYER LIST (DYNAMIC) -------- */}
            <div className="">
              <div className="flex flex-col items-start gap-2 mb-2">
                <HeadingCard
                  bgColor={"bg-black"}
                  heading={"PLAYER LIST"}
                  rounded={`!rounded-[4px] sm:!rounded-[6px] lg:!rounded-[6px] ${
                    scale <= 100
                      ? "xl:!rounded-[6px]"
                      : scale <= 125
                      ? "xl:!rounded-[6px]"
                      : "xl:!rounded-[6px]"
                  }`}
                  border={`p-[1.5px] sm:p-[1.5px] lg:p-[2px] ${
                    scale <= 100
                      ? "xl:p-[2px]"
                      : scale <= 125
                      ? "xl:p-[1.5px]"
                      : "xl:p-[1.5px]"
                  }`}
                  width={`w-30 sm:w-52 ${
                    scale <= 100
                      ? "xl:w-52"
                      : scale <= 125
                      ? "xl:w-44"
                      : "xl:w-36"
                  }`}
                  textSize={`text-[8px] sm:text-[10px] lg:text-[14px] ${
                    scale <= 100
                      ? "xl:text-[12px]"
                      : scale <= 125
                      ? "xl:text-[10px]"
                      : "xl:text-[8px]"
                  }`}
                />
                <div
                  className="p-[1.5px] rounded-lg bg-gradient-to-r gradient-border"
                  style={{
                    boxShadow: "4px 4px 10px rgba(0, 0, 0, .3)",
                  }}
                >
                  <div
                    className={` h-3 sm:h-4 rounded-lg relative overflow-hidden bg-white flex items-center justify-center px-1 w-22 sm:w-32 lg:w-44  ${
                      scale <= 100
                        ? "xl:w-44"
                        : scale <= 125
                        ? "xl:w-36"
                        : "xl:w-30"
                    }`}
                    style={{
                      boxShadow:
                        "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5)",
                    }}
                  >
                    <FaSearch className=" w-2 h-2 text-[#4483FF]  lg:w-3 lg:h-3" />
                    <input
                      className={`w-full h-full text-[6px]  ${
                        scale <= 100
                          ? "sm:text-[10px]"
                          : scale <= 125
                          ? "sm:text-[8px]"
                          : "sm:text-[6px]"
                      } text-black bg-transparent border-none outline-none px-2`}
                      placeholder="Type wallet or name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div
                  className={`sm:h-52 lg:h-70  h-22 overflow-scroll ${
                    scale <= 100
                      ? "xl:h-70"
                      : scale <= 125
                      ? "xl:h-[28vh]"
                      : "xl:h-37"
                  } ${
                    windowSize.width < 1280
                      ? "custom-scrollbar2-mobile"
                      : "custom-scrollbar2"
                  } w-full flex flex-col gap-1`}
                >
                  {loadingPlayers ? (
                    <div className="flex items-center justify-center h-full">
                      <span className="text-xs sm:text-sm text-white/70">
                        Loading players...
                      </span>
                    </div>
                  ) : playerStatusCards.length > 0 ? (
                    playerStatusCards
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <span className="text-xs sm:text-sm text-white/70">
                        No players found.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <BribeComponent
          pannel={
            <BribeSweepPanel
              activeTab={activeTab}
              windowSize={windowSize}
              scale={scale}
              nfts={userProfile?.nfts || []}
            />
          }
          scale={scale}
          windowSize={windowSize}
          tab={
            <HeadingCard
              heading={"CORRUPTION BRIBE"}
              bgColor={"bg-black"}
              rounded={`!rounded-[4px] sm:!rounded-[4px] lg:!rounded-[4px] ${
                scale <= 100
                  ? "xl:!rounded-[6px]"
                  : scale <= 125
                  ? "xl:!rounded-[6px]"
                  : "xl:!rounded-[4px]"
              }`}
              textSize={`text-[6px] text-center ${
                scale <= 100
                  ? "xl:text-[12px] "
                  : scale <= 125
                  ? "xl:text-[10px] "
                  : "xl:text-[6px] "
              }`}
              width={` w-20 !pl-0 ${
                scale <= 100 ? "xl:w-52" : scale <= 125 ? "xl:w-43" : "xl:w-30"
              }`}
              border={"p-[1.5px]"}
            />
          }
          tab2={
            <HeadingCard
              heading={"VOTING DIRECTION BRIBE"}
              rounded={`!rounded-[4px] sm:!rounded-[4px] lg:!rounded-[4px] ${
                scale <= 100
                  ? "xl:!rounded-[6px]"
                  : scale <= 125
                  ? "xl:!rounded-[6px]"
                  : "xl:!rounded-[4px]"
              }`}
              bgColor={"bg-black"}
              textSize={`text-[6px] text-center ${
                scale <= 100
                  ? "xl:text-[12px] "
                  : scale <= 125
                  ? "xl:text-[10px] "
                  : "xl:text-[6px] "
              }`}
              width={` w-20 !pl-0 ${
                scale <= 100 ? "xl:w-52" : scale <= 125 ? "xl:w-43" : "xl:w-30"
              }`}
              border={"p-[1.5px]"}
            />
          }
          tab2Id={"tab2"}
          tabId={"tab"}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
    </BackGround2>
  );
};

export default BribeProfile;
