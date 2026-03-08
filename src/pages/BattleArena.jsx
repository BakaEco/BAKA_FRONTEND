// src/modals/BattleArenaModal.jsx
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import Portal from "./Portal";
import UserDetailCard from "../components/UserDetailsCard";
import CancelButton from "../components/CancelButton";
import avatarFallback from "../assets/Vector.svg";
import eth from "../assets/images/eth.png";
import honey from "../assets/honey1.svg";
import pattern from "../assets/images/patern.png";
import HeadingCard from "../components/HeadingCard";
import grid from "../assets/images/grid.png";
import Polygon from "../components/Polygon";
import Token from "../components/Token";
import useResponsiveScale from "../hooks/useResponsiveScale";
import api from "../lib/api";
import { toast } from "react-toastify";

// wagmi / ERC20 / env
import { useAccount, useReadContract, useWriteContract } from "wagmi";
import ERC20_ABI from "../ABI/erc20.json";
import BATTLE_ABI from "../ABI/battleManager.json";

const HONEY_TOKEN = import.meta.env.VITE_HONEY_TOKEN;
const BATTLE_MANAGER_ADDRESS = import.meta.env.VITE_BATTLE_MANAGER;

const GRADIENT_BORDER =
  "bg-gradient-to-r from-[#F7941D] via-[#C357EA] via-[#82CBFC] to-[#78DFFF]";
const BLUE_FRAME =
  "border border-[#4483FF]/70 shadow-[0_0_18px_rgba(68,131,255,0.35)]";

// lock body scroll while modal is open
function useBodyScrollLock(lock = true) {
  useEffect(() => {
    if (!lock) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = prev);
  }, [lock]);
}

// ----------------- THEMED LOADER -----------------
const ArenaLoader = () => (
  <div className="absolute inset-0 z-[99999] flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px]">
    <div className="relative flex items-center justify-center mb-3">
      <div className="w-20 h-20 rounded-full border-[5px] border-t-[#F5C542] border-l-[#4483FF] border-b-transparent border-r-transparent animate-spin shadow-[0_0_20px_rgba(68,131,255,0.4)]" />
      <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm sm:text-base">
        ⚔️
      </div>
    </div>
    <p className="text-white text-[12px] sm:text-[14px] font-semibold tracking-wide animate-pulse">
      Loading Arena Data…
    </p>
  </div>
);

// ----------------- SUB-COMPONENTS -----------------
const ItemSection = ({ tokens }) => {
  const { scale, isSmallScreen, isMediumScreen } = useResponsiveScale();
  return (
    <div className="flex flex-col items-start gap-2 mb-2">
      <div
        className="flex justify-start gap-2 py-2 w-full overflow-visible"
        style={{
          background:
            "linear-gradient(to right, rgba(0, 0, 0, 0) 10%, rgba(32, 210, 201, 0.4) 30%, rgba(5, 142, 255, 0.4) 50%, rgba(32, 210, 201, 0.4) 70%, rgba(0, 0, 0, 0) 100%)",
        }}
      >
        {tokens.map((token, idx) => (
          <Polygon
            key={`${token.tokenId}-${token.index}-${idx}`}
            image={token.uri}
            name={token.name}
            description={token.description}
            bgColor="bg-blue-900"
            width={
              isSmallScreen
                ? "w-8"
                : isMediumScreen
                ? "w-15"
                : `${scale <= 100 ? "w-[68px]" : scale <= 125 ? "w-[62px]" : "w-[45px]"}`
            }
            height={
              isSmallScreen
                ? "h-7"
                : isMediumScreen
                ? "h-14"
                : `${scale <= 100 ? "h-15" : scale <= 125 ? "h-14" : "h-10"}`
            }
            border={
              isSmallScreen
                ? "inset-[1px]"
                : isMediumScreen
                ? "inset-[3px]"
                : `${scale <= 100 ? "inset-[3px]" : scale <= 125 ? "inset-[3px]" : "inset-[2px]"}`
            }
          />
        ))}
      </div>
    </div>
  );
};

function SectionDivider() {
  return (
    <div className="my-3 w-full h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#4483FF]/70 to-transparent mb-5" />
  );
}

function CarouselRow({
  title,
  items,
  renderItem,
  itemWidth = 120,
  className = "",
  showMask = true,
}) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startLeft = useRef(0);
  const moved = useRef(false);

  const { isSmallScreen, isMediumScreen } = useResponsiveScale();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max <= 0 ? 1 : el.scrollLeft / max);
    };

    const onDown = (e) => {
      dragging.current = true;
      moved.current = false;
      startX.current = e.touches ? e.touches[0].pageX : e.pageX;
      startLeft.current = el.scrollLeft;
    };

    const onMove = (e) => {
      if (!dragging.current) return;
      const x = e.touches ? e.touches[0].pageX : e.pageX;
      const dx = x - startX.current;
      if (Math.abs(dx) > 3) moved.current = true;
      el.scrollLeft = startLeft.current - dx;
    };

    const onUp = () => {
      dragging.current = false;
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("mousedown", onDown);
    el.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    el.addEventListener("touchstart", onDown, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: true });
    el.addEventListener("touchend", onUp);
    onScroll();

    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("mousedown", onDown);
      el.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      el.removeEventListener("touchstart", onDown);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onUp);
    };
  }, []);

  const preventClickWhenDragged = (e) => {
    if (moved.current) {
      e.preventDefault();
      e.stopPropagation();
      moved.current = false;
    }
  };

  return (
    <section className={`w-full flex flex-col items-center ${className}`}>
      {title && (
        <div className="mb-2 flex justify-center relative z-[100]">
          <HeadingCard
            image={grid}
            heading={title}
            bgColor="bg-[#00563f]"
            border="p-[2px]"
            rounded="!rounded-[6px]"
            width="min-w-fit"
            textSize={
              isSmallScreen
                ? "text-[8px] text-center px-2"
                : isMediumScreen
                ? "text-[10px] text-center px-2"
                : "text-[12px] text-center px-3"
            }
          />
        </div>
      )}

      <div className="relative z-[200] w-full overflow-visible">
        <div
          ref={ref}
          onClick={preventClickWhenDragged}
          className={`relative z-[300] flex overflow-x-auto overflow-visible px-1 sm:px-2 gap-2 sm:gap-3 no-scrollbar scroll-smooth touch-pan-x cursor-grab active:cursor-grabbing 
          ${items.length === 1 ? "justify-center" : ""}`}
          style={{
            scrollSnapType: "x proximity",
            WebkitOverflowScrolling: "touch",
            touchAction: "pan-x",               // ⭐ REQUIRED
            msTouchAction: "pan-x",             // ⭐ for older devices
            overflowY: "visible",
          }}
        >
          {items.map((it, i) => (
            <div
              key={i}
              className="flex-shrink-0"
              style={{ width: itemWidth, scrollSnapAlign: "start" }}
            >
              {renderItem(it, i)}
            </div>
          ))}
        </div>

        {showMask && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-8 bg-gradient-to-r from-[#FDE9CB] to-transparent z-[1]" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-8 bg-gradient-to-l from-[#FDE9CB] to-transparent z-[1]" />
          </>
        )}
      </div>

      <div className="mt-2 w-[70%] h-1 rounded-full bg-[#CBB26A]/20">
        <div
          className="h-1 rounded-full bg-gradient-to-r from-[#E0AF3C] to-[#8B6B1A] transition-[width] duration-150"
          style={{ width: `${Math.max(6, progress * 100)}%` }}
        />
      </div>
    </section>
  );
}

// ====== NEW: small tag badges (same placement as "Selected") ======
const InBattleBadge = () => (
  <span className="absolute top-1 right-1 z-10 text-[10px] bg-amber-600 text-white px-1.5 py-0.5 rounded-md">
    In Battle
  </span>
);
const EliminatedBadge = () => (
  <span className="absolute top-1 right-1 z-10 text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded-md">
    Eliminated
  </span>
);

// ================== MAIN MODAL ==================
export default function BattleArenaModal({
  open = false,
  onClose,
  userName = "USER NICK NAME",
  status = "Status Quo",
  isLarge = false,
  opponent, // { address, profile?.avatar?.imageUrl, nfts? }
  pid,
  selfAddress,
}) {
  const { address: connected } = useAccount();
  const myAddress = (selfAddress || connected || "").toLowerCase();

  useBodyScrollLock(open);

  const { scale, isSmallScreen, isMediumScreen } = useResponsiveScale();

  // ---------- Local state ----------
  const [opponentItems, setOpponentItems] = useState([]);
  const [myItems, setMyItems] = useState([]);

  const [opponentNfts, setOpponentNfts] = useState([]);
  const [myNfts, setMyNfts] = useState([]);

  const [selectedOpp, setSelectedOpp] = useState(new Set());
  const [selectedMine, setSelectedMine] = useState(new Set());

  const [boostOpen, setBoostOpen] = useState(false);
  const [boostCoin, setBoostCoin] = useState("Honey-Coin");
  const [boostValue, setBoostValue] = useState(50);

  const [loadingData, setLoadingData] = useState(false);
  const [txPending, setTxPending] = useState(false);

  // NEW: NFT flags from /battles/:phase
  const [inBattleSet, setInBattleSet] = useState(() => new Set());
  const [eliminatedSet, setEliminatedSet] = useState(() => new Set());

  // avatar (opponent) — fitted
  const avatarSrc = useMemo(
    () =>
      opponent?.profile?.avatar?.imageUrl ||
      opponent?.avatarUrl ||
      opponent?.nfts?.[0]?.image ||
      avatarFallback,
    [opponent]
  );

  // ---------- Fetchers ----------
  const fetchItemTokens = useCallback(async (address) => {
    try {
      const { data } = await api.get(`/items/itemnfts/${address}`);
      const holdings = data?.holdings || [];

      // expand each token by its balance
      const expanded = holdings.flatMap((h) => {
        const count = Number(h.balance || 0);
        if (!count) return [];
        return Array.from({ length: count }, (_, i) => ({
          tokenId: h.tokenId,
          uri: h.uri,
          name: h.name,
          description: h.description,
          image: h.image,
          index: i,
        }));
      });

      return expanded;
    } catch (err) {
      console.error("fetchItemTokens error:", err);
      return [];
    }
  }, []);

  // NEW: /battles/:phase -> derive inBattle & eliminated sets
  const fetchBattleFlags = useCallback(async (phase) => {
    try {
      const { data } = await api.get(`/leaderboard/battles/${phase}`);
      const battles = data?.battles || data || [];

      const inBattle = new Set();
      const eliminated = new Set();

      for (const b of battles) {
        const att = (b.attackerNFTs || []).map((n) => String(n));
        const def = (b.defenderNFTs || []).map((n) => String(n));

        if (!b?.finalized) {
          // ongoing -> all involved are locked
          att.forEach((id) => inBattle.add(id));
          def.forEach((id) => inBattle.add(id));
        } else {
          // finalized -> only losing side are eliminated
          const res = String(b.result || "").toLowerCase(); // "attackerwin","defenderwin","tie"
          if (res === "attackerwin") {
            def.forEach((id) => eliminated.add(id));
          } else if (res === "defenderwin") {
            att.forEach((id) => eliminated.add(id));
          } // tie => nobody eliminated
        }
      }

      return { inBattle, eliminated };
    } catch (err) {
      console.error("fetchBattleFlags error:", err);
      return { inBattle: new Set(), eliminated: new Set() };
    }
  }, []);

  const fetchUserWinning = useCallback(async (phase, wallet) => {
    try {
      const { data } = await api.get("/phase/getUsersWinningDetails", {
        params: { pid: phase, wallet },
      });
      const user = data?.user || {};
      const list =
        (user?.nfts || []).map((n, i) => ({
          tokenId: n?.tokenId ?? user?.tokenIds?.[i],
          id: String(n?.tokenId ?? user?.tokenIds?.[i] ?? i).padStart(5, "0"),
          imgUrl: n?.uri || "",
          description: (
            <div className="flex justify-start gap-2">
              <Token
                image={eth}
                border={"p-[2px]"}
                bgSize={"20px 20px"}
                bgPosition={"center"}
                height={"h-4"}
                width={"w-4"}
              />
              <p className="pt-0.5">
                {String(n?.floorAskPrice ?? "0").toString().padStart(4, "0")}
              </p>
            </div>
          ),
        })) || [];
      return list;
    } catch (err) {
      console.error("fetchUserWinning error:", err);
      return [];
    }
  }, []);

  // initial load
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const run = async () => {
      if (!opponent?.address || !myAddress || !pid) return;

      setLoadingData(true);
      try {
        const flagsP = fetchBattleFlags(pid);
        const oppItemsP = fetchItemTokens(opponent.address.toLowerCase());
        const meItemsP = fetchItemTokens(myAddress);
        const oppNftsP = fetchUserWinning(pid, opponent.address.toLowerCase());
        const myNftsP = fetchUserWinning(pid, myAddress);

        const [{ inBattle, eliminated }, oppItems, meItems, oppNftsList, meNftsList] =
          await Promise.all([flagsP, oppItemsP, meItemsP, oppNftsP, myNftsP]);

        if (!cancelled) {
          setInBattleSet(inBattle);
          setEliminatedSet(eliminated);
          setOpponentItems(oppItems);
          setMyItems(meItems);
          setOpponentNfts(oppNftsList);
          setMyNfts(meNftsList);
          setSelectedOpp(new Set());
          setSelectedMine(new Set());
        }
      } catch (e) {
        // ignore
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [open, opponent?.address, myAddress, pid, fetchItemTokens, fetchUserWinning, fetchBattleFlags]);

  // ---------- Selection handlers ----------
  const toggleOpp = (tokenId) => {
    if (inBattleSet.has(String(tokenId))) {
      toast?.info?.("This NFT is currently in a battle.");
      return;
    }
    if (eliminatedSet.has(String(tokenId))) {
      toast?.warning?.("This NFT has been eliminated.");
      return;
    }
    setSelectedOpp((prev) => {
      const n = new Set(prev);
      if (n.has(tokenId)) {
        n.delete(tokenId);
      } else {
        if (n.size >= 50) {
          toast?.warning?.("You can select up to 50 opponent NFTs");
          return n;
        }
        n.add(tokenId);
      }
      return n;
    });
  };

  const toggleMine = (tokenId) => {
    if (inBattleSet.has(String(tokenId))) {
      toast?.info?.("Your NFT is currently in a battle.");
      return;
    }
    if (eliminatedSet.has(String(tokenId))) {
      toast?.warning?.("This NFT has been eliminated.");
      return;
    }
    setSelectedMine((prev) => {
      const n = new Set(prev);
      if (n.has(tokenId)) n.delete(tokenId);
      else n.add(tokenId);
      return n;
    });
  };

  const selectionMatched =
    selectedOpp.size > 0 && selectedOpp.size === selectedMine.size;

  // ---------- HON balance, allowance, approve ----------
  const { data: honeyDecimals } = useReadContract({
    abi: ERC20_ABI,
    address: HONEY_TOKEN,
    functionName: "decimals",
  });
  const decimals = Number(honeyDecimals ?? 18);

  const { data: balanceRaw, refetch: refetchBal } = useReadContract({
    abi: ERC20_ABI,
    address: HONEY_TOKEN,
    functionName: "balanceOf",
    args: [myAddress || "0x0000000000000000000000000000000000000000"],
    query: { enabled: !!myAddress },
  });

  const { data: allowanceRaw, refetch: refetchAllow } = useReadContract({
    abi: ERC20_ABI,
    address: HONEY_TOKEN,
    functionName: "allowance",
    args: [myAddress || "0x0000000000000000000000000000000000000000", BATTLE_MANAGER_ADDRESS],
    query: { enabled: !!myAddress },
  });

  const balanceHON = useMemo(() => {
    try {
      const v = BigInt(balanceRaw ?? 0n);
      return Number(v) / 10 ** decimals;
    } catch {
      return 0;
    }
  }, [balanceRaw, decimals]);

  const allowanceHON = useMemo(() => {
    try {
      const v = BigInt(allowanceRaw ?? 0n);
      return Number(v) / 10 ** decimals;
    } catch {
      return 0;
    }
  }, [allowanceRaw, decimals]);

  // ---- BOOST range follows balance ----
  const balanceCap = Math.max(0, Math.floor(balanceHON));

  useEffect(() => {
    setBoostValue((prev) => {
      const clamped = Math.min(Math.max(prev, 0), balanceCap || 0);
      if (prev === 0 && balanceCap > 0) {
        return Math.max(10, Math.floor(balanceCap * 0.1)); // friendly default
      }
      return clamped;
    });
  }, [balanceCap]);

  const needAmountHON = Math.max(0, Number(boostValue)); // 1 HON = $1
  const minAttackOk = needAmountHON >= 10;
  const hasBalance = balanceHON >= needAmountHON;

  const needAmountWei = useMemo(() => {
    try {
      return BigInt(Math.floor(needAmountHON * 10 ** decimals));
    } catch {
      return 0n;
    }
  }, [needAmountHON, decimals]);

  const { writeContractAsync: writeApprove } = useWriteContract();
  const { writeContractAsync: writeBattle } = useWriteContract();

  // ---------- Attack flow ----------
  const doAttack = async () => {
    if (!selectionMatched) {
      toast?.error?.("Select equal number of your NFTs and opponent NFTs (max 50).");
      return;
    }
    if (!minAttackOk) {
      toast?.error?.("Minimum stake is $10 HON.");
      return;
    }
    if (!hasBalance) {
      toast?.error?.("Insufficient HON balance.");
      return;
    }
    if (!opponent?.address || !pid) {
      toast?.error?.("Missing opponent or phase.");
      return;
    }

    try {
      setTxPending(true);

      if (allowanceHON < needAmountHON) {
        await writeApprove({
          abi: ERC20_ABI,
          address: HONEY_TOKEN,
          functionName: "approve",
          args: [BATTLE_MANAGER_ADDRESS, needAmountWei],
        });
        toast?.info?.("Approval submitted...");
        await new Promise((r) => setTimeout(r, 1200));
        await refetchAllow();
      }

      const attackerNFTs = Array.from(selectedMine).map((x) => BigInt(x));
      const defenderNFTs = Array.from(selectedOpp).map((x) => BigInt(x));

      await writeBattle({
        abi: BATTLE_ABI,
        address: BATTLE_MANAGER_ADDRESS,
        functionName: "initiateBattle",
        args: [
          BigInt(pid),
          opponent.address,
          attackerNFTs,
          defenderNFTs,
          HONEY_TOKEN,
          needAmountWei,
        ],
      });

      toast?.info?.("Battle tx submitted…");
      await new Promise((r) => setTimeout(r, 800));
      toast?.success?.("Battle initiated!");
      onClose?.();
    } catch (err) {
      console.error(err);
      toast?.error?.(err?.shortMessage || err?.message || "Transaction failed");
    } finally {
      setTxPending(false);
      await Promise.allSettled([refetchAllow(), refetchBal()]);
    }
  };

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

  const nftsSkeleton = useMemo(() => {
    return Array(14)
      .fill()
      .map((_, i) => ({
        id: String(i).padStart(5, "0"),
        imgUrl: "",
        description: <NftDescription floorPrice={i} />,
      }));
  }, [NftDescription]);

  const showOppNfts = opponentNfts?.length ? opponentNfts : nftsSkeleton;
  const showMyNfts = myNfts?.length ? myNfts : nftsSkeleton;

  const attackDisabled =
    loadingData ||
    txPending ||
    !minAttackOk ||
    !selectionMatched ||
    !opponent?.address ||
    needAmountHON <= 0;

  const SelectedBadge = () => (
    <span className="absolute top-1 right-1 z-10 text-[10px] bg-green-600 text-white px-1.5 py-0.5 rounded-md">
      Selected
    </span>
  );

  // ============= MAIN RENDER =============
  return (
    <Portal>
      <div className="battle-modal-root fixed inset-0 z-[9999] overflow-hidden">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
          onClick={onClose}
        />

        {/* Loader (on top of everything in this modal) */}
        {loadingData && <ArenaLoader />}

        {/* Content */}
        <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-3">
          <div className="rotate-on-portrait">
            <div
              className={`arena-frame relative ${BLUE_FRAME} rounded-2xl overflow-visible
                          w-[96svw] max-w-[760px]
                          h-[92svh] sm:h-[86svh] max-h-[92svh]
                          flex flex-col min-h-0`}
              style={{
                background:
                  "linear-gradient(to bottom, #FFFFFF 0%, #FEFCF8 11%, #FEF5E7 26%, #FDE9CB 100%)",
              }}
            >
              <div
                className="absolute inset-0 opacity-20 z-0"
                style={{
                  backgroundImage: `url(${pattern})`,
                  backgroundSize: "70% 70%",
                  backgroundPosition: "center",
                }}
              />

              <div className="relative z-10 flex flex-col min-h-0">
                <div className="h-[44px] sm:h-[50px] bg-[#26458B] flex items-center justify-center relative shrink-0 rounded-t-2xl">
                  <h2 className="text-white font-bold text-[13px] sm:text-[15px] tracking-wide">
                    ⚔️ Battle Arena
                  </h2>
                  <button
                    onClick={onClose}
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1 rounded-full text-white text-[10px] sm:text-xs bg-[#376B6A]/70 hover:bg-[#26458B] transition"
                  >
                    Close
                  </button>
                </div>

                {/* body */}
                <div
                  className="flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain touch-pan-y px-3 sm:px-4 py-3 sm:py-4"
                  style={{
                    WebkitOverflowScrolling: "touch",
                    paddingBottom: `calc(env(safe-area-inset-bottom) + ${
                      boostOpen ? 16 : 12
                    }px)`,
                  }}
                >
                  {/* USER HEAD */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-3 sm:mb-5">
                    <div
                      className={`relative w-[66px] h-[66px] sm:w-[88px] sm:h-[88px] p-[2px] ${GRADIENT_BORDER} rounded-md`}
                    >
                      <div className="w-full h-full rounded-md bg-[#26458B] flex items-center justify-center overflow-hidden">
                        <img
                          src={avatarSrc}
                          alt="User"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="text-center sm:text-left">
                      <h3 className="text-black font-bold text-[14px] sm:text-[18px]">
                        {userName}
                      </h3>
                      <p className="text-gray-600 text-[10px] sm:text-[12px] mt-1">
                        {status}
                      </p>
                    </div>
                  </div>

                  {/* OPPONENT ITEMS */}
                  <div
                    className={
                      isLarge
                        ? `${scale <= 100 ? "mt-6" : scale <= 125 ? "mt-6" : "mt-4"}`
                        : "mt-1 sm:mt-4 xl:mt-6"
                    }
                  >
                    <CarouselRow
                      title="OPPONENT ITEMS"
                      itemWidth={360}
                      className="mb-4 sm:mb-5"
                      items={[1]}
                      renderItem={() => (
                        <div className="flex justify-center items-center w-full h-full">
                          <div className="flex justify-center items-center w-full max-w-[95%] mx-auto">
                            <ItemSection tokens={opponentItems} />
                          </div>
                        </div>
                      )}
                    />
                  </div>

                  {/* OPPONENT BAKA BEAR NFT */}
                  <CarouselRow
                    title="OPPONENT BAKA BEAR NFT"
                    itemWidth={96}
                    items={showOppNfts}
                    className="mb-4 sm:mb-5"
                    renderItem={(nft, idx) => {
                      const tid = nft.tokenId ?? nft.id;
                      const tidStr = String(tid);
                      const isSel = selectedOpp.has(tidStr);
                      const isInBattle = inBattleSet.has(tidStr);
                      const isElim = eliminatedSet.has(tidStr);

                      return (
                        <div
                          className="relative"
                          onClick={() => {
                            if (isInBattle) {
                              toast?.info?.("This NFT is currently in a battle.");
                              return;
                            }
                            if (isElim) {
                              toast?.warning?.("This NFT has been eliminated.");
                              return;
                            }
                            toggleOpp(tidStr);
                          }}
                        >
                          {isElim ? <EliminatedBadge /> : isInBattle ? <InBattleBadge /> : null}
                          {isSel && !isInBattle && !isElim && <SelectedBadge />}

                          <UserDetailCard
                            key={idx}
                            imgUrl={nft.imgUrl}
                            title={`Baka Bears #${nft.id}`}
                            description={nft.description}
                            bgColor="bg-[#083837]"
                            imageBgColor="bg-white"
                            extraclasses="flex flex-col justify-center items-center py-2 pb-2 !px-2"
                            height={
                              isSmallScreen
                                ? "h-[60px]"
                                : isMediumScreen
                                ? "h-18"
                                : `${
                                    scale <= 100
                                      ? "h-30"
                                      : scale <= 125
                                      ? "h-24"
                                      : "h-20"
                                  }`
                            }
                            width={
                              isSmallScreen
                                ? "w-[60px]"
                                : isMediumScreen
                                ? "w-18"
                                : `${
                                    scale <= 100
                                      ? "w-30"
                                      : scale <= 125
                                      ? "w-24"
                                      : "w-20"
                                  }`
                            }
                            textColor={
                              isSmallScreen
                                ? "!text-[7px] text-white"
                                : isMediumScreen
                                ? "!text-[11px] text-white"
                                : `${
                                    scale <= 100
                                      ? " !text-[12px] p-1 text-white"
                                      : scale <= 125
                                      ? "p-1 text-white !text-[9px]"
                                      : "p-[3px] !text-[8px] text-white"
                                  }`
                            }
                            imageSize={
                              isSmallScreen
                                ? "57px 57px"
                                : isMediumScreen
                                ? "70px 70px"
                                : `${
                                    scale <= 100
                                      ? "110px 110px"
                                      : scale <= 125
                                      ? "90px 90px"
                                      : "62px 62px"
                                  }`
                            }
                            noWidth
                            gradientBorder={`p-[2px] sm:p-[4px] lg:p-[4px] ${
                              scale <= 100
                                ? "xl:p-[4px]"
                                : scale <= 125
                                ? "xl:p-[3.5px]"
                                : "xl:p-[2.5px]"
                            }`}
                            rounded={`!rounded-xl sm:!rounded-[15px] lg:!rounded-[15px] ${
                              scale <= 100
                                ? "xl:!rounded-[20px]"
                                : scale <= 125
                                ? "xl:!rounded-[20px]"
                                : "xl:!rounded-[20px]"
                            }`}
                            gradientRounded={`!rounded-[8px] sm:!rounded-xl lg:!rounded-xl ${
                              scale <= 100
                                ? "xl:!rounded-xl"
                                : scale <= 125
                                ? "xl:!rounded-xl"
                                : "xl:!rounded-xl"
                            }`}
                          />
                        </div>
                      );
                    }}
                  />

                  {/* Attack CTA */}
                  <div className="flex justify-center items-center my-3">
                    <div className={`p-[1px] rounded-full ${GRADIENT_BORDER}`}>
                      <button
                        className="px-6 py-1.5 bg-[#DB425C] text-white font-bold text-sm sm:text-base rounded-full hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
                        onClick={doAttack}
                        disabled={attackDisabled || txPending}
                      >
                        {txPending ? "PROCESSING…" : "ATTACK"}
                      </button>
                    </div>
                  </div>

                  <SectionDivider />

                  {/* MY ITEMS */}
                  <div
                    className={
                      isLarge
                        ? `${scale <= 100 ? "mt-6" : scale <= 125 ? "mt-6" : "mt-4"}`
                        : "mt-1 sm:mt-4 xl:mt-6"
                    }
                  >
                    <CarouselRow
                      title="MY ITEMS"
                      itemWidth={360}
                      className="mb-4 sm:mb-5"
                      items={[1]}
                      renderItem={() => (
                        <div className="flex justify-center items-center w-full h-full">
                          <div className="flex justify-center items-center w-full max-w-[95%] mx-auto">
                            <ItemSection tokens={myItems} />
                          </div>
                        </div>
                      )}
                    />
                  </div>

                  {/* YOUR BAKA BEAR NFT */}
                  <CarouselRow
                    title="YOUR BAKA BEAR NFT"
                    itemWidth={96}
                    items={showMyNfts}
                    className="mb-4 sm:mb-5"
                    renderItem={(nft, idx) => {
                      const tid = nft.tokenId ?? nft.id;
                      const tidStr = String(tid);
                      const isSel = selectedMine.has(tidStr);
                      const isInBattle = inBattleSet.has(tidStr);
                      const isElim = eliminatedSet.has(tidStr);

                      return (
                        <div
                          className="relative"
                          onClick={() => {
                            if (isInBattle) {
                              toast?.info?.("This NFT is currently in a battle.");
                              return;
                            }
                            if (isElim) {
                              toast?.warning?.("This NFT has been eliminated.");
                              return;
                            }
                            toggleMine(tidStr);
                          }}
                        >
                          {isElim ? <EliminatedBadge /> : isInBattle ? <InBattleBadge /> : null}
                          {isSel && !isInBattle && !isElim && <SelectedBadge />}

                          <UserDetailCard
                            key={idx}
                            imgUrl={nft.imgUrl}
                            title={`Baka Bears #${nft.id}`}
                            description={nft.description}
                            bgColor="bg-[#083837]"
                            imageBgColor="bg-white"
                            extraclasses="flex flex-col justify-center items-center py-2 pb-2 !px-2"
                            height={
                              isSmallScreen
                                ? "h-[60px]"
                                : isMediumScreen
                                ? "h-18"
                                : `${
                                    scale <= 100
                                      ? "h-30"
                                      : scale <= 125
                                      ? "h-24"
                                      : "h-20"
                                  }`
                            }
                            width={
                              isSmallScreen
                                ? "w-[60px]"
                                : isMediumScreen
                                ? "w-18"
                                : `${
                                    scale <= 100
                                      ? "w-30"
                                      : scale <= 125
                                      ? "w-24"
                                      : "w-20"
                                  }`
                            }
                            textColor={
                              isSmallScreen
                                ? "!text-[7px] text-white"
                                : isMediumScreen
                                ? "!text-[11px] text-white"
                                : `${
                                    scale <= 100
                                      ? " !text-[12px] p-1 text-white"
                                      : scale <= 125
                                      ? "p-1 text-white !text-[9px]"
                                      : "p-[3px] !text-[8px] text-white"
                                  }`
                            }
                            imageSize={
                              isSmallScreen
                                ? "57px 57px"
                                : isMediumScreen
                                ? "70px 70px"
                                : `${
                                    scale <= 100
                                      ? "110px 110px"
                                      : scale <= 125
                                      ? "90px 90px"
                                      : "62px 62px"
                                  }`
                            }
                            noWidth
                            gradientBorder={`p-[2px] sm:p-[4px] lg:p-[4px] ${
                              scale <= 100
                                ? "xl:p-[4px]"
                                : scale <= 125
                                ? "xl:p-[3.5px]"
                                : "xl:p-[2.5px]"
                            }`}
                            rounded={`!rounded-xl sm:!rounded-[15px] lg:!rounded-[15px] ${
                              scale <= 100
                                ? "xl:!rounded-[20px]"
                                : scale <= 125
                                ? "xl:!rounded-[20px]"
                                : "xl:!rounded-[20px]"
                            }`}
                            gradientRounded={`!rounded-[8px] sm:!rounded-xl lg:!rounded-xl ${
                              scale <= 100
                                ? "xl:!rounded-xl"
                                : scale <= 125
                                ? "xl:!rounded-xl"
                                : "xl:!rounded-xl"
                            }`}
                          />
                        </div>
                      );
                    }}
                  />

                  {/* Coins row */}
                  <div className="flex justify-center gap-4 sm:gap-6 mt-3">
                    <div className="relative flex items-center bg-[#102B5C] border border-[#F5C542] rounded-lg pl-7 pr-3 py-1 shadow-[0_0_6px_rgba(255,204,0,0.4)]">
                      <div className="absolute -left-4 flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-b from-[#FFE57E] to-[#D6A017] shadow-[0_0_8px_rgba(255,223,99,0.5)]">
                        <img
                          src={honey}
                          alt="Boost"
                          className="w-5 h-5 object-contain drop-shadow-[0_0_3px_rgba(0,0,0,0.3)]"
                        />
                      </div>
                      <span className="text-white font-semibold text-[11px] sm:text-[12px] ml-2">
                        {balanceHON.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Boost toggle */}
                  <div className="w-full flex justify-center items-center my-3">
                    <CancelButton
                      label={boostOpen ? "CLOSE BOOST" : "BOOST"}
                      onClick={() => setBoostOpen((s) => !s)}
                      color="bg-[#2FA4FF]"
                      rounded="rounded-2xl"
                      labelClass="text-[11px] sm:text-[13px] font-bold"
                      noInset
                    />
                  </div>

                  {/* Boost panel */}
                  {boostOpen && (
                    <div className="w-full max-w-[680px] mx-auto bg-[#4483FF] p-3 sm:p-4 rounded-2xl text-white shadow-[0_0_20px_rgba(47,164,255,0.45)]">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-xl px-3 py-2 mb-3">
                        <div className="flex items-center gap-2">
                          <img src={honey} alt="Boost Coin" className="w-8 h-8" />
                          <select
                            value={boostCoin}
                            onChange={(e) => setBoostCoin(e.target.value)}
                            className="bg-transparent text-black font-semibold focus:outline-none text-sm"
                          >
                            <option>Honey-Coin</option>
                          </select>
                        </div>
                        {/* 1 HON = $1 */}
                        <div className="text-black font-bold text-sm">
                          ${Number(boostValue).toFixed(2)} of ${balanceCap}
                        </div>
                      </div>

                      <div className="relative mb-3">
                        <input
                          type="range"
                          min={0}
                          max={balanceCap}
                          step={1}
                          value={Math.min(boostValue, balanceCap)}
                          onChange={(e) => setBoostValue(Number(e.target.value))}
                          className="w-full accent-pink-500"
                        />
                        <div className="flex justify-between text-[10px] text-white/80 mt-1">
                          <span>$0</span>
                          <span>${Math.floor(balanceCap * 0.25)}</span>
                          <span>${Math.floor(balanceCap * 0.50)}</span>
                          <span>${Math.floor(balanceCap * 0.75)}</span>
                          <span>${balanceCap}</span>
                        </div>
                      </div>

                      <div className="w-full flex justify-center">
                        <CancelButton
                          label="CONFIRM"
                          onClick={() => setBoostOpen(false)}
                          color="bg-[#0D922E]"
                          rounded="rounded-2xl"
                          labelClass="text-[11px] sm:text-[13px] font-bold"
                          noInset
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* utilities */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        @media (max-width: 768px) and (orientation: portrait) {
          .rotate-on-portrait {
            position: relative;
            transform: rotate(90deg);
            transform-origin: center center;
            width: 100svh;
            height: 100svw;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }
          .rotate-on-portrait .arena-frame {
            width: 96svh;
            height: 92svw;
            max-width: 96svh;
            max-height: 92svw;
          }
          .rotate-on-portrait .arena-frame .no-scrollbar {
            -webkit-overflow-scrolling: touch;
            touch-action: pan-y pan-x;
          }
          .rotate-on-portrait img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
      `}</style>
    </Portal>
  );
}
