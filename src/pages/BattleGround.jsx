import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa6";
import { toast } from "react-toastify";

import BackGround2 from "../components/Background2";
import Header from "../components/Header";
import GlowingStar from "../components/GlowingStar";
import UserDetailCard from "../components/UserDetailsCard";
import Token from "../components/Token";
import BattleCrousel from "../components/BattleCrousel";
import BattleModal from "../components/BattleModal";
import BattleControlTabs from "../components/BattleControlTabs";

import you from "../assets/images/you.png";
import opponentImg from "../assets/images/opponent.png";
import pattern from "../assets/images/patern.png";
import eth from "../assets/images/eth.png";

import useDisplayScaling from "../hooks/useDisplayScale";
import api from "../lib/api";

// wagmi / contracts
import { useAccount, useReadContract, useWriteContract, usePublicClient } from "wagmi";
import ERC20_ABI from "../ABI/erc20.json";
import BATTLE_ABI from "../ABI/battleManager.json";
import ERC1155_ABI from "../ABI/ItemNFT.json";

const HONEY_TOKEN = import.meta.env.VITE_HONEY_TOKEN;
const BATTLE_MANAGER_ADDRESS = import.meta.env.VITE_BATTLE_MANAGER;

// ------- tiny helpers -------
const toLower = (x) => (x || "").toLowerCase();
const toBN = (num) => {
  try {
    return BigInt(num);
  } catch {
    return 0n;
  }
};
const toWei = (val, decimals) => {
  try {
    return BigInt(Math.floor(Number(val) * 10 ** Number(decimals || 18)));
  } catch {
    return 0n;
  }
};

/**
 * Mini banner slider that shows 3 cards, with nav if items.length > 3.
 * Keeps the same UserDetailCard layout/styles you already use.
 */
function BannerRow({ items = [], windowSize, scale, onCardClick }) {
  const VISIBLE = 3;
  const [idx, setIdx] = useState(0);

  const safeItems = Array.isArray(items) ? items : [];
  const showNav = safeItems.length > VISIBLE;

  const stepPrev = () => setIdx((p) => (p - 1 + safeItems.length) % safeItems.length);
  const stepNext = () => setIdx((p) => (p + 1) % safeItems.length);

  // window of 3 with wrap-around
  const windowed = Array.from({ length: Math.min(VISIBLE, Math.max(1, safeItems.length)) }).map(
    (_, k) => safeItems[(idx + k) % safeItems.length]
  );

  return (
    <div className="relative flex items-center">
      {showNav && (
        <button
          onClick={stepPrev}
          className={`absolute -left-4 sm:-left-5 lg:-left-6 z-30 rounded-full border border-yellow-400/70 
            bg-black/30 hover:bg-black/50 text-white leading-none 
            w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 flex items-center justify-center
            ${scale <= 100 ? "xl:w-7 xl:h-7" : scale <= 125 ? "xl:w-6 xl:h-6" : "xl:w-5 xl:h-5"}`}
          style={{ boxShadow: "0 0 8px rgba(255,204,0,0.4)" }}
          aria-label="Previous"
        >
          ‹
        </button>
      )}

      <div className="flex gap-1 sm:gap-2">
        {windowed.map((nft, i) => (
          <UserDetailCard
            key={`${nft?.id ?? "p"}-${i}-${nft?.title ?? ""}`}
            ableClick={!!onCardClick}
            imgUrl={nft?.image}
            onClick={onCardClick}              // ✅ open modal on card click
            bgColor={"bg-blue-500/60"}
            imageBgColor={"bg-white"}
            gradientRounded={`!rounded-[6px] sm:!rounded-[6px] lg:!rounded-[8px] ${
              scale <= 100 ? "xl:!rounded-[10px]" : scale <= 125 ? "xl:!rounded-[10px]" : "xl:!rounded-[8px]"
            }`}
            imageSize={
              windowSize?.width < 640
                ? "28px 28px"
                : windowSize?.width < 1024
                ? "42px 42px"
                : windowSize?.width < 1280
                ? "50px 50px"
                : `${scale <= 100 ? "65px 65px" : scale <= 125 ? "60px 60px" : "40px 40px"}`
            }
            height={`h-[35px] sm:h-[50px]  ${
              scale <= 100 ? "xl:h-22" : scale <= 125 ? "xl:h-18" : "xl:h-14"
            }`}
            width={`w-[35px] sm:w-[50px]  ${
              scale <= 100 ? "xl:w-22" : scale <= 125 ? "xl:w-18" : "xl:w-14"
            }`}
            textColor={`!text-[3px] sm:!text-[4px] lg:!text-[5px] py-[2px] text-white ${
              scale <= 100 ? " xl:!text-[8px]" : scale <= 125 ? " xl:!text-[6px]" : " xl:!text-[5px]"
            }`}
            rounded={`!rounded-[6px] sm:!rounded-[10px] lg:!rounded-[10px]  ${
              scale <= 100 ? "xl:!rounded-[15px]" : scale <= 125 ? "xl:!rounded-[15px]" : "xl:!rounded-xl"
            }`}
            gradientWidth={"w-fit"}
            title={nft?.title}
            gradientBorder={`p-[2px] lg:p-[3px]  ${
              scale <= 100 ? "xl:p-[4px]" : scale <= 125 ? "xl:p-[3px]" : "xl:p-[2px]"
            }`}
            noWidth
            extraclasses={`p-[4px] sm:p-[6px] lg:p-1.5 ${
              scale <= 100 ? "xl:px-2 xl:py-2 xl:pl-2" : scale <= 125 ? "xl:!px-2 xl:py-2 xl:pl-0" : "xl:p-1.5"
            }`}
            description={
              <div className="flex items-center gap-1">
                <Token
                  image={eth}
                  height={`h-1.5 sm:h-1.5 lg:h-3 ${scale <= 100 ? " xl:h-4" : scale <= 125 ? " xl:h-3" : " xl:h-2"}`}
                  width={`w-1.5 sm:w-1.5 lg:w-3  ${scale <= 100 ? "xl:w-4" : scale <= 125 ? "xl:w-3" : "xl:w-2"}`}
                  bgPosition={"center"}
                  bgSize={
                    windowSize?.width < 640
                      ? "12px 12px"
                      : windowSize?.width < 1024
                      ? "12px 12px"
                      : windowSize?.width < 1280
                      ? "20px 20px"
                      : `${scale <= 100 ? "35px 35px" : scale <= 125 ? "22px 22px" : "15px 15px"}`
                  }
                  border={`p-[1px] sm:p-[1px] lg:p-[1px] ${
                    scale <= 100 ? "xl:p-[2px]" : scale <= 125 ? "xl:p-[2px]" : "xl:p-[1px]"
                  }`}
                />
                <div
                  className={`font-light text-[4px] sm:text-[5px] lg:text-[6px]  ${
                    scale <= 100 ? "xl:text-[10px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[5px]"
                  }`}
                >
                  {nft?.value ?? "0.00009"}
                </div>
              </div>
            }
          />
        ))}
      </div>

      {showNav && (
        <button
          onClick={stepNext}
          className={`absolute -right-4 sm:-right-5 lg:-right-6 z-30 rounded-full border border-yellow-400/70 
            bg-black/30 hover:bg-black/50 text-white leading-none 
            w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 flex items-center justify-center
            ${scale <= 100 ? "xl:w-7 xl:h-7" : scale <= 125 ? "xl:w-6 xl:h-6" : "xl:w-5 xl:h-5"}`}
          style={{ boxShadow: "0 0 8px rgba(255,204,0,0.4)" }}
          aria-label="Next"
        >
          ›
        </button>
      )}
    </div>
  );
}

export default function BattleGround() {
  const navigate = useNavigate();
  const { battleId } = useParams();
  const { address: connected } = useAccount();
  const self = toLower(connected);

  // layout + scale
  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  useEffect(() => setScale(displayScale * 100), [displayScale]);
  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // data
  const [loading, setLoading] = useState(true);
  const [battles, setBattles] = useState([]); // raw mapped battles
  const [ongoing, setOngoing] = useState([]); // for ON GOING FIGHT carousel
  const [finished, setFinished] = useState([]); // results for modal
  const [opponentTriplet, setOpponentTriplet] = useState([]); // opponent NFTs for banner (now can be >3)
  const [selfTriplet, setSelfTriplet] = useState([]); // self NFTs for banner (now can be >3)

  // selection / modal
  const [activeTab, setActiveTab] = useState("defender");
  const [modal, setModal] = useState(false);
  const [modalEliminated, setModalEliminated] = useState([]); // eliminated NFTs for modal grid
  const [modalResults, setModalResults] = useState([]); // {name, opponent, result}
  const [selectedBattleId, setSelectedBattleId] = useState(null);

  const [myItems, setMyItems] = useState([]);
  const publicClient = usePublicClient();

  // ✅ add these helpers + state near your other state declarations (no UI change)
const shortAddr = (a) => (a ? `${a.slice(0, 6)}...${a.slice(-4)}` : "Unknown");
const [selfProfile, setSelfProfile] = useState(null);

// ✅ fetch YOUR profile once (nickname/avatar/status) using same /user/profile api
useEffect(() => {
  let cancelled = false;
  (async () => {
    try {
      if (!self) return setSelfProfile(null);
      const { data } = await api.get("/user/profile", { params: { address: self } });
      if (!cancelled) setSelfProfile(data?.user || data || null);
    } catch {
      if (!cancelled) setSelfProfile(null);
    }
  })();
  return () => { cancelled = true; };
}, [self]);


  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!self) { setMyItems([]); return; }
        const { data } = await api.get(`/items/itemnfts/${self}`);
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
  }, [self]);

  // reads for HONEY
  const { data: honeyDecimals = 18 } = useReadContract({
    abi: ERC20_ABI,
    address: HONEY_TOKEN,
    functionName: "decimals",
  });

  const { data: balanceRaw } = useReadContract({
    abi: ERC20_ABI,
    address: HONEY_TOKEN,
    functionName: "balanceOf",
    args: [self || "0x0000000000000000000000000000000000000000"],
    query: { enabled: !!self },
  });

  const { data: allowanceRaw, refetch: refetchAllow } = useReadContract({
    abi: ERC20_ABI,
    address: HONEY_TOKEN,
    functionName: "allowance",
    args: [self || "0x0000000000000000000000000000000000000000", BATTLE_MANAGER_ADDRESS],
    query: { enabled: !!self },
  });

  const balanceHON = useMemo(() => {
    const v = toBN(balanceRaw ?? 0n);
    const d = Number(honeyDecimals || 18);
    return Number(v) / 10 ** d;
  }, [balanceRaw, honeyDecimals]);

  const allowanceHON = useMemo(() => {
    const v = toBN(allowanceRaw ?? 0n);
    const d = Number(honeyDecimals || 18);
    return Number(v) / 10 ** d;
  }, [allowanceRaw, honeyDecimals]);

  // writes
  const { writeContractAsync } = useWriteContract();

  // --------------- FETCHERS ---------------
  const loadBattles = useCallback(async () => {
    setLoading(true);
    try {
      // 1️⃣ Fetch battles in this phase
      const { data: bresp } = await api.get(`/leaderboard/battle/${Number(battleId)}`);
      const all = Array.isArray(bresp?.battles)
        ? bresp.battles
        : Array.isArray(bresp)
        ? bresp
        : bresp
        ? [bresp]
        : [];
      const toLowerSafe = (x) => (typeof x === "string" ? x.toLowerCase() : "");
   
      // 2️⃣ Collect all unique addresses and their NFT tokenIds
      const addressToTokenIds = {};
      for (const b of all) {
        const attacker = toLowerSafe(b.attacker);
        const defender = toLowerSafe(b.defender);
        if (!addressToTokenIds[attacker]) addressToTokenIds[attacker] = new Set();
        if (!addressToTokenIds[defender]) addressToTokenIds[defender] = new Set();
  
        (b.attackerNFTs || []).forEach((id) => addressToTokenIds[attacker].add(Number(id)));
        (b.defenderNFTs || []).forEach((id) => addressToTokenIds[defender].add(Number(id)));
      }
  
      // 3️⃣ Fetch NFT metadata for each address and only required IDs
      const nftMap = {};
      for (const addr of Object.keys(addressToTokenIds)) {
        const ids = [...addressToTokenIds[addr]];
        if (!ids.length) {
          nftMap[addr] = [];
          continue;
        }
  
        try {
          // pass ids array (backend expects ids)
          const { data } = await api.post(`/nfts/nfts`, { ids });
          const holdings = Array.isArray(data?.nfts) ? data.nfts : data?.nfts ? data.nfts : [];
          nftMap[addr] = holdings.map((h) => ({
            tokenId: Number(h.tokenId),
            name: h.name,
            description: h.description,
            image: h.image || h.uri || "",
            floorAskPrice: h.floorAskPrice,
          }));
        } catch (e) {
          console.warn(`⚠️ NFT fetch failed for ${addr}`, e);
          nftMap[addr] = [];
        }
      }

      // 4️⃣ Map battles + enrich NFT metadata
      const mapped = [];
      for (const raw of all) {
        const id = raw.id || raw._id;
        const attacker = toLowerSafe(raw.attacker);
        const defender = toLowerSafe(raw.defender);
        const iAmAttacker = self && attacker === self;
        // 🔥 Determine attacker turn
        const actions = Array.isArray(raw.actions) ? raw.actions : [];
        let isAttackerTurn = false;
        // CASE 1: first 0,1,2 actions → always defender turn
        if (actions.length <= 2) {
          isAttackerTurn = false;
        } else {
          // CASE 2: from index 3,4,5... read attackerTurn
          for (let i = 2; i < actions.length; i++) {
            const a = actions[i];
            if (a?.data && typeof a?.data?.clock?.attackerTurn === "boolean") {
              if(a.data.clock.attackerTurn && iAmAttacker) {
                isAttackerTurn = true;
              } else if(a.data.clock.attackerTurn == false && iAmAttacker == false) {
                isAttackerTurn = true;
              } else {
                isAttackerTurn = false;
              }
            }
          }
        }
        const opponentAddr = iAmAttacker ? defender : attacker;
  
        // opponent profile
        let oppProfile = null;
        try {
          const { data } = await api.get("/user/profile", {
            params: { address: opponentAddr },
          });
          oppProfile = data?.user || data || null;
        } catch {
          /* ignore */
        }
  
        const attackerNFTs = (raw.attackerNFTs || []).map((t) => Number(t));
        const defenderNFTs = (raw.defenderNFTs || []).map((t) => Number(t));
  
        // 🔹 DO NOT SLICE HERE — keep ALL, we'll slide in the UI
        const enrichNFTs = (addr, ids) => {
          const list = nftMap[addr] || [];
          return ids
            .map((id) => list.find((n) => Number(n.tokenId) === Number(id)))
            .filter(Boolean)
            .map((nft) => ({
              id: nft.tokenId,
              title: `Baka Bears #${String(nft.tokenId).padStart(5, "0")}`,
              image: nft.image,
              value: Number(nft.floorAskPrice || 0.00009).toFixed(5),
              description: nft.description || "",
            }));
        };
        const enrichedAttackerNFTs = enrichNFTs(attacker, attackerNFTs);
        const enrichedDefenderNFTs = enrichNFTs(defender, defenderNFTs);

        const finalized = Boolean(raw.finalized);
        const winner =
          raw.winner ||
          (raw.winnerIsAttacker === true
            ? "attacker"
            : raw.winnerIsAttacker === false
            ? "defender"
            : null);
  
        const eliminatedTokenIds = finalized
          ? winner === "attacker"
            ? defenderNFTs
            : attackerNFTs
          : [];
        const inBattleIds = finalized ? [] : [...attackerNFTs, ...defenderNFTs];
        mapped.push({
          id,
          attacker,
          defender,
          iAmAttacker,
          isAttackerTurn,
          opponentAddr,
          opponentProfile: oppProfile,
          attackerNFTs: enrichedAttackerNFTs,
          defenderNFTs: enrichedDefenderNFTs,
          eliminatedTokenIds,
          inBattleIds,
          finalized,
          requiredStake: raw.defenderStake || 0,
          myStake: raw.attackerStake || 0,
          tokenSymbol: "HON",
          phase: raw.phase
        });
      }
  
      // 5️⃣ Pick first ongoing
      const firstOngoing = mapped.find((b) => !b.finalized) || mapped[0] || null;
      const sbId = firstOngoing?.id || null;

      // 6️⃣ Prepare lists (NOT slicing to 3 — slider handles >3)
      const oppList = (firstOngoing?.iAmAttacker
        ? firstOngoing?.defenderNFTs
        : firstOngoing?.attackerNFTs || []
      );

      const meList = (firstOngoing?.iAmAttacker
        ? firstOngoing?.attackerNFTs
        : firstOngoing?.defenderNFTs || []
      );

      const pad = (arr) => {
        const a = [...arr];
        while (a.length < 1)
          a.push({
            id: -a.length - 1,
            title: "Baka Bears #00000",
            image: "",
            value: "0.00009",
            description: "",
          });
        return a;
      };

      const oppTripX = pad(oppList);
      const meTripX = pad(meList);
  
      // 7️⃣ Carousel + finished modal data
      const ongoingList = mapped
        .filter((b) => !b.finalized)
        .map((b, i) => ({
          id: b.id || i + 1,
          title: "Ongoing Battle",
          description: "",
          amount: Math.max(1, Math.floor((b.requiredStake || 0) + (b.myStake || 0))),
        }));
  
      const results = mapped
        .filter((b) => b.finalized)
        .map((b) => ({
          name: "User Nickname",
          opponent: b.opponentProfile?.name || "Opponent",
          result: b.iAmAttacker ? "win" : "defeat",
        }));

        // 8️⃣ Update state
      setBattles(mapped);
      setSelectedBattleId(sbId);
      setOpponentTriplet(oppTripX); // may be >3 now
      setSelfTriplet(meTripX);      // may be >3 now

      setOngoing(ongoingList);
      setFinished(results);
    } catch (err) {
      console.error("❌ loadBattles error:", err);
      toast.error("Failed to load battles");
    } finally {
      setLoading(false);
    }
  }, [self, battleId, connected]);
  
  useEffect(() => {
    loadBattles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [self]);

  const maxStakeUi = useMemo(() => {
    return Math.max(1, Math.floor(balanceHON || 1));
  }, [balanceHON]);

  const selectedBattle = useMemo(
    () => battles.find((b) => b.id === selectedBattleId) || null,
    [battles, selectedBattleId]
  );

  const minStakeNeeded = useMemo(() => {
    const r = Number(selectedBattle?.requiredStake || 0);
    const m = Number(selectedBattle?.myStake || 0);
    return Math.max(1, Math.ceil(r - m));
  }, [selectedBattle]);

  // --------------- ACTIONS (approve + tx) ---------------
  const [busy, setBusy] = useState(false);

  const ensureAllowance = useCallback(
    async (needWei) => {
      try {
        const need = Number(needWei || 0n) / 10 ** Number(honeyDecimals || 18);
        if (allowanceHON + 1e-9 >= need) return true; // already enough
        await writeContractAsync({
          abi: ERC20_ABI,
          address: HONEY_TOKEN,
          functionName: "approve",
          args: [BATTLE_MANAGER_ADDRESS, needWei],
        });
        toast.info("Approval submitted");
        await new Promise((r) => setTimeout(r, 1200));
        await refetchAllow();
        return true;
      } catch (e) {
        console.error(e);
        toast.error(e?.shortMessage || e?.message || "Approval failed");
        return false;
      }
    },
    [allowanceHON, honeyDecimals, writeContractAsync, refetchAllow]
  );

  const onConfirmStake = useCallback(
    async (amountUi) => {
      if (!selectedBattle) return toast.error("No battle selected");
      if (!self) return toast.error("Connect wallet");

      try {
        setBusy(true);
        const wei = toWei(amountUi, honeyDecimals);
        if (!(await ensureAllowance(wei))) return;
        await writeContractAsync({
          abi: BATTLE_ABI,
          address: BATTLE_MANAGER_ADDRESS,
          functionName: "joinBattle",
          args: [battles[0].phase, Number(battleId), wei],
        });

        toast.success("Stake matched!");
        loadBattles();
      } catch (err) {
        console.error(err);
        toast.error(err?.shortMessage || err?.message || "Transaction failed");
      } finally {
        setBusy(false);
      }
    },
    [selectedBattle, self, honeyDecimals, ensureAllowance, writeContractAsync, loadBattles]
  );

  const onExtendStake = useCallback(
    async (amountUi) => {
      if (!selectedBattle) return toast.error("No battle selected");
      if (!self) return toast.error("Connect wallet");

      try {
        setBusy(true);
        const wei = toWei(amountUi, honeyDecimals);
        if (!(await ensureAllowance(wei))) return;

        await writeContractAsync({
          abi: BATTLE_ABI,
          address: BATTLE_MANAGER_ADDRESS,
          functionName: "raiseStake",
          args: [battles[0].phase, Number(battleId), wei],
        });

        toast.success("Stake extended!");
        loadBattles();
      } catch (err) {
        console.error(err);
        toast.error(err?.shortMessage || err?.message || "Transaction failed");
      } finally {
        setBusy(false);
      }
    },
    [selectedBattle, self, honeyDecimals, ensureAllowance, writeContractAsync, loadBattles]
  );

  const onUseItem = useCallback(
    async (selectedItem) => {
      if (!selectedBattle) return toast.error("No battle selected");
      if (!self) return toast.error("Connect wallet");
      if (!publicClient) return toast.error("Client not ready");

      try {
        setBusy(true);

        // ✅ tokenId must come from selected item object
        const tokenId = selectedItem?.tokenId;
        if (tokenId === undefined || tokenId === null) {
          throw new Error("Select an item first");
        }

        // ✅ 1) Check ERC1155 approval (isApprovedForAll)
        const approved = await publicClient.readContract({
          abi: ERC1155_ABI,
          address: (import.meta.env.VITE_ITEM_NFT || "").toString(), // set in env
          functionName: "isApprovedForAll",
          args: [self, BATTLE_MANAGER_ADDRESS],
        });

        // ✅ 2) If not approved => setApprovalForAll and WAIT for confirmation
        if (!approved) {
          const hashApprove = await writeContractAsync({
            abi: ERC1155_ABI,
            address: (import.meta.env.VITE_ITEM_NFT || "").toString(),
            functionName: "setApprovalForAll",
            args: [BATTLE_MANAGER_ADDRESS, true],
          });

          toast.info("Approval submitted...");

          // wait until mined (confirmed)
          await publicClient.waitForTransactionReceipt({
            hash: hashApprove,
            confirmations: 1,
          });

          // re-check to be 100% sure
          const approvedAfter = await publicClient.readContract({
            abi: ERC1155_ABI,
            address: (import.meta.env.VITE_ITEM_NFT || "").toString(),
            functionName: "isApprovedForAll",
            args: [self, BATTLE_MANAGER_ADDRESS],
          });

          if (!approvedAfter) throw new Error("Approval not confirmed");
        }

        // ✅ 3) Now call useItem ONLY AFTER approval confirmed
        const hashUse = await writeContractAsync({
          abi: BATTLE_ABI,
          address: BATTLE_MANAGER_ADDRESS,
          functionName: "useItem",
          // use your correct args: (phase, battleId, itemId, amount, effect)
          args: [
            battles[0].phase,
            Number(battleId),
            BigInt(tokenId),
            1n,
            "use",
          ],
        });

        toast.info("Item tx submitted...");

        await publicClient.waitForTransactionReceipt({
          hash: hashUse,
          confirmations: 1,
        });

        toast.success("Item used!");
        loadBattles();
      } catch (err) {
        console.error(err);
        toast.error(err?.shortMessage || err?.message || "Transaction failed");
      } finally {
        setBusy(false);
      }
    },
    [selectedBattle, self, publicClient, writeContractAsync, battles, battleId, loadBattles]
  );

  // --------------- OPEN MODAL ---------------
  // ✅ REPLACE your openBattleModal with this (only makes data dynamic)
const openBattleModal = useCallback(
  (battle) => {
    if (!battle) return;
    setSelectedBattleId(battle.id);

    // build quick lookup from already-enriched NFTs in this battle
    const nftMap = new Map(
      [...(battle.attackerNFTs || []), ...(battle.defenderNFTs || [])].map((n) => [
        Number(n?.id),
        n,
      ])
    );

    // ✅ eliminated NFTs: real image + real floorPrice/value (fallback kept)
    const eliminated = (battle.eliminatedTokenIds || []).map((tid) => {
      const nft = nftMap.get(Number(tid));
      return {
        id: String(tid).padStart(5, "0"),
        imgUrl: nft?.image || "",
        floorPrice: nft?.value || "0.00009",
        title: nft?.title || `Baka Bears #${String(tid).padStart(5, "0")}`, // optional (non-breaking)
      };
    });
    setModalEliminated(eliminated);

    // ✅ determine win/defeat from eliminated side (no placeholders)
    const attIds = new Set((battle.attackerNFTs || []).map((n) => Number(n?.id)));
    const defIds = new Set((battle.defenderNFTs || []).map((n) => Number(n?.id)));
    const elim = (battle.eliminatedTokenIds || []).map((x) => Number(x));
    const eliminatedAreDefenders = elim.length > 0 && elim.every((id) => defIds.has(id));
    const eliminatedAreAttackers = elim.length > 0 && elim.every((id) => attIds.has(id));

    let result = "win";
    if (battle.finalized) {
      if (battle.iAmAttacker) result = eliminatedAreDefenders ? "win" : "defeat";
      else result = eliminatedAreAttackers ? "win" : "defeat";
    }

    // ✅ modal result: dynamic nickname + opponent name
    setModalResults([
      {
        name: selfProfile?.name || shortAddr(self),
        opponent: battle.opponentProfile?.name || shortAddr(battle.opponentAddr),
        result,
      },
    ]);

    setModal(true);
  },
  [selfProfile, self]
);


  // --------- RENDER ---------
  return (
    <BackGround2>
      <div className={`absolute ${scale <= 125 ? "xl:-top-12" : "top-0 xl:-top-12"}  left-0 w-full`}>
        <Header />
      </div>

      <div
        className={`w-full px-20 h-[calc(100vw-25vw)] flex flex-col top-20 sm:top-38 ${
          scale <= 100
            ? "absolute xl:top-52 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-230px)] "
            : scale <= 125
            ? "absolute top-34 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-230px)] "
            : "absolute  xl:top-27 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-230px)]"
        } `}
      >
        <div className="absolute top-40 lg:top-60 xl:top-40 left-1/2 -translate-x-[50%]">
          <GlowingStar windowSize={windowSize} scale={scale} />
        </div>

        <p
          className="text-white text-[10px] cursor-pointer z-10"
          onClick={() => {
            navigate("/phase-2");
          }}
        >
          <FaArrowLeft size={windowSize.width < 640 ? 20 : 30} />
        </p>

        <div className="relative w-full h-full">
          {/* Right column (carousel + OPPONENT banner) */}
          <div
            className={`" absolute  sm:right-12  right-2 w-1/2 ${
              scale <= 100 ? "xl:right-18" : scale <= 125 ? "xl:right-16" : "xl:right-18"
            }`}
          >
            <BattleCrousel nfts={ongoing} windowSize={windowSize} scale={scale} />

            <div
              className={`battleOpponentBorder battleOpponent relative z-0 p-1 mt-12 sm:mt-20 lg:mt-42 xl:mt-0  sm:p-2 ${
                scale <= 100 ? "" : scale <= 125 ? "" : ""
              }`}
            >
              <div
                className={`opponent-background  sm:h-50 h-26 lg:h-62  battleOpponent relative z-10 overflow-hidden ${
                  scale <= 100 ? "xl:h-60" : scale <= 125 ? "xl:h-54" : "xl:h-[32vh]"
                }`}
                style={{ boxShadow: "inset 0 4px 12px rgba(0, 0, 0, 0.8)" }}
              >
                <div
                  className="absolute inset-0 pointer-events-none z-0"
                  style={{
                    backgroundImage: `url(${pattern})`,
                    backgroundPosition: "bottom",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "100% 200%",
                    opacity: 0.3,
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url(${opponentImg})`,
                    backgroundPosition: "27% 40%",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "47%",
                    opacity: 1,
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-end justify-center z-20 mr-10">
                  <h1
                    className={` sm:text-[40px] text-[20px] lg:text-[2.7rem] font-extrabold italic leading-none ${
                      scale <= 100 ? "xl:text-[60px]" : scale <= 125 ? "xl:text-[40px]" : "xl:text-[30px]"
                    }`}
                    style={{
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      textShadow: `0px -4px 0 #fff7b2, 2px -4px 0 #ff004f, -2px -4px 0 #00ff95, 6px 4px 8px rgba(0,0,0,0.9)`,
                    }}
                  >
                    OPPONENT
                  </h1>

                  <div
                    className={`flex  gap-1 py-1 sm:py-4 sm:gap-2 ${
                      scale <= 100 ? "xl:py-4 xl:gap-2" : scale <= 125 ? "xl:py-4 xl:gap-2" : "xl:py-4 xl:gap-2"
                    }`}
                  >
                    {/* NOTE: keeping your previous swap—OPPONENT banner shows selfTriplet */}
                    <BannerRow items={opponentTriplet} windowSize={windowSize} scale={scale} onCardClick={() => openBattleModal(selectedBattle)} />
                  </div>
                </div>
              </div>
            </div>

            <div
              className={` sm:h-1.5 h-1 mt-1  battleOpponent2 battleOpponent2Border ${
                scale <= 100 ? "xl:h-3" : scale <= 125 ? "xl:h-2" : "xl:h-1.5"
              }`}
            />
          </div>

          {/* Left column (YOU banner + tabs) */}
          <div
            className={`absolute left-10  sm:left-7  w-1/2 mt-20 sm:mt-34 lg:mt-56  lg:left-16 ${
              scale <= 100 ? "xl:mt-28 xl:left-18" : scale <= 125 ? "xl:mt-16 xl:left-16" : "xl:mt-16 xl:left-18"
            }`}
          >
            <div
              className={` sm:h-1.5 h-1 mb-1 battleYou2 battleYou2Border ${
                scale <= 100 ? "xl:h-3" : scale <= 125 ? "xl:h-2" : "xl:h-1.5"
              }`}
            />
            <div
              className={`battleYouBorder battleYou relative z-0 p-1 sm:p-2 ${
                scale <= 100 ? "xl:p-2" : scale <= 125 ? "xl:p-2" : "xl:p-2"
              }`}
            >
              <div
                className={`you-background  sm:h-50 h-26  battleYou lg:h-60 relative z-10 overflow-hidden ${
                  scale <= 100 ? "xl:h-60" : scale <= 125 ? "xl:h-54" : "xl:h-[30vh]"
                }`}
                style={{
                  boxShadow: "inset 0 4px 12px rgba(0, 0, 0, 0.8)",
                }}
              >
                <div
                  className="absolute inset-0 pointer-events-none z-0"
                  style={{
                    backgroundImage: ` url(${pattern})`,
                    backgroundPosition: "bottom, center",
                    backgroundRepeat: "no-repeat, no-repeat",
                    backgroundSize: " cover",
                    opacity: 0.3,
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url(${you})`,
                    backgroundPosition: "right",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "60%",
                    opacity: 1,
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-start justify-center ml-10 z-20">
                  <h1
                    className={` sm:text-[40px] text-[20px] font-extrabold italic leading-none ${
                      scale <= 100 ? "xl:text-[60px]" : scale <= 125 ? "xl:text-[40px]" : "xl:text-[30px]"
                    }`}
                    style={{
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      textShadow: `0px -4px 0 #fff7b2, 2px -4px 0 #ff004f, -2px -4px 0 #00ff95, 6px 4px 8px rgba(0,0,0,0.9)`,
                    }}
                  >
                    YOU
                  </h1>
                  <div
                    className={`flex  gap-1 py-1 sm:py-4 sm:gap-2  ${
                      scale <= 100 ? "xl:py-4 xl:gap-2" : scale <= 125 ? "xl:py-4 xl:gap-2" : "xl:py-4 xl:gap-2"
                    }`}
                  >
                    {/* NOTE: keeping your previous swap—YOU banner shows opponentTriplet */}
                    <BannerRow items={selfTriplet} windowSize={windowSize} scale={scale} onCardClick={() => openBattleModal(selectedBattle)} />
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div
              className={`flex justify-end sm:mt-3 mt-1 mr-13 sm:mr-22 lg:mr-30   ${
                scale <= 100 ? "xl:mr-36" : scale <= 125 ? "xl:mr-36" : "xl:mr-36"
              }`}
            >
              <BattleControlTabs
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                windowSize={windowSize}
                scale={scale}
                onConfirm={onConfirmStake}
                onExtend={onExtendStake}
                onUseItem={onUseItem}
                isBusy={busy || loading}
                // ✅ dynamic
                items={myItems}
                minStake={minStakeNeeded}
                maxStake={maxStakeUi}
                // ✅ NEW
                sliderValue={(connected).toLowerCase() === (battles.length === 0 ? "" : (battles[0]?.attacker).toLowerCase()) ? (battles[0]?.requiredStake || 0) : (battles[0]?.myStake || 0)}
                isIAmAttacker={battles.length === 0 ? false : battles[0]?.iAmAttacker}
                iAmAttacker={battles.length === 0 ? false : battles[0]?.isAttackerTurn}
                finalized={battles.length === 0 ? false : battles[0]?.finalized}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results modal (dynamic) */}
      <BattleModal
        onClose={setModal}
        isOpen={modal}
        battleStatus={selectedBattle?.finalized}
        windowSize={windowSize}
        scale={scale}
        result={modalResults}
        eliminatedNfts={modalEliminated}
        attackerStake={Number(selectedBattle?.myStake || 0)}
        defenderStake={Number(selectedBattle?.requiredStake || 0)}
      />
    </BackGround2>
  );
}
