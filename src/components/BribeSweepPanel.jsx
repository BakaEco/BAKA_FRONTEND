import React, { useMemo, useState, useCallback, useEffect } from "react";
import UserDetailCard from "./UserDetailsCard";
import Token from "./Token";
import eth from "../assets/images/eth.png";
import HeadingCard from "./HeadingCard";
import honey from "../assets/images/honey.png";
import CancelButton from "./CancelButton";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import api from "../lib/api";
import { toast } from "react-toastify";

const HONEY_TOKEN = import.meta.env.VITE_HONEY_TOKEN;
const BTRIBE_ADDRESS = import.meta.env.VITE_BAKE_BTRIBE;

import ERC20_ABI from "../ABI/erc20.json";
import BRIBE_ABI from "../ABI/bribeContract.json";
import VOTING_ABI from "../ABI/votingContract.json";

const BribeSweepPanel = ({ activeTab, windowSize, scale, nfts = [] }) => {
  // One shared value to keep Honey + Sweep sliders in sync
  const [value, setValue] = useState(1);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [choiceIndex, setChoiceIndex] = useState(null); // 0..3 for directional
  const MAX_SELECT = 50;

  const { address: caller } = useAccount();

  // -------- accepter (selected bribe user) from localStorage --------
  const accepter = useMemo(() => {
    try {
      const raw = localStorage.getItem("selectedBribeUser");
      if (!raw) return "0x0000000000000000000000000000000000000000";
      const obj = JSON.parse(raw);
      if (obj && typeof obj === "object" && obj.address) return obj.address;
      return raw.replace(/"/g, "");
    } catch {
      const raw = localStorage.getItem("selectedBribeUser");
      return raw ? raw.replace(/"/g, "") : "0x0000000000000000000000000000000000000000";
    }
  }, []);

  // -------- voting / proposalId --------
  const VOTING_ADDRESS = VOTING_ABI.address;
  const VOTING = VOTING_ABI.abi;
  const { data: currentPhaseRaw } = useReadContract({
    address: VOTING_ADDRESS,
    abi: VOTING,
    functionName: "currentPhase",
    query: { refetchInterval: 10000 },
  });
  const proposalId = useMemo(() => {
    const n = Number(currentPhaseRaw || 0);
    return n > 0 ? n - 1 : 0;
  }, [currentPhaseRaw]);

  // -------- /phase/live (directional options) --------
  const [liveOptions, setLiveOptions] = useState(null);
  useEffect(() => {
    let off = false;
    async function loadLive() {
      try {
        const { data } = await api.get("/phase/live");
        const p = data?.phase;
        if (!p) return;
        const opts = [
          { idx: 0, label: p.option1, image: p.option1Image },
          { idx: 1, label: p.option2, image: p.option2Image },
          { idx: 2, label: p.option3, image: p.option3Image },
          { idx: 3, label: p.option4, image: p.option4Image },
        ].filter(Boolean);
        if (!off) setLiveOptions(opts);
      } catch (e) {
        console.warn("live phase fetch failed (non-blocking):", e?.message || e);
        if (!off) setLiveOptions(null);
      }
    }
    if (activeTab !== "tab") loadLive();
    return () => {
      off = true;
    };
  }, [activeTab]);

  // -------- Honey balance of caller (FYI display) --------
  const { data: honeyRaw } = useReadContract({
    address: HONEY_TOKEN,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: [caller],
    query: { enabled: Boolean(HONEY_TOKEN && caller?.startsWith?.("0x")) },
  });
  const honeyBalance = useMemo(() => {
    try {
      return honeyRaw ? BigInt(honeyRaw.toString()) : 0n;
    } catch {
      return 0n;
    }
  }, [honeyRaw]);

  // slider as % of honey balance
  const honeyAmount = useMemo(() => {
    const pct = BigInt(Math.max(0, Math.min(100, Number(value))) || 0);
    return (honeyBalance * pct) / 100n;
  }, [honeyBalance, value]);

  // -------- reset when tab changes --------
  useEffect(() => {
    setSelectedIds(new Set());
    setValue(1);
    setChoiceIndex(null);
  }, [activeTab]);

  // -------- list / helpers --------
  const nftList =
    nfts.length > 0
      ? nfts
      : Array(0).fill({
          name: "Baka Bears #00000",
          price: "0.00009",
          image: eth,
          tokenId: "0",
        });

  const idOf = (nft) =>
    nft.tokenId ??
    nft.id ??
    `${nft.name || "NFT"}_${Math.random().toString(16).slice(2)}`;
  const imgOf = (nft) => nft.uri || nft.image || eth;
  const priceOf = (nft) => nft.floorAskPrice ?? nft.price ?? "0.00000";

  // ====== fetch accepted bribes to disable already-bribed NFTs ======
  const [disabledIds, setDisabledIds] = useState(() => new Set());

  useEffect(() => {
    let cancel = false;

    async function loadAccepted() {
      // Need accepter's NFTs that are already bribed in THIS proposal
      if (
        !accepter ||
        accepter === "0x0000000000000000000000000000000000000000" ||
        proposalId === undefined ||
        proposalId === null
      ) {
        setDisabledIds(new Set());
        return;
      }

      try {
        const { data } = await api.get("/bribe/accepted", {
          params: { wallet: accepter, pid: proposalId, limit: 200 },
        });

        const offers = Array.isArray(data?.bribes) ? data.bribes : [];
        // Collect ALL tokenIds from accepted offers
        const s = new Set();
        for (const o of offers) {
          const arr = Array.isArray(o?.tokenIds) ? o.tokenIds : [];
          for (const tid of arr) {
            const key =
              typeof tid === "string"
                ? tid.startsWith("0x")
                  ? BigInt(tid).toString()
                  : tid
                : typeof tid === "number"
                ? String(tid)
                : typeof tid === "bigint"
                ? tid.toString()
                : String(tid ?? "");
            if (key) s.add(key);
          }
        }
        if (!cancel) setDisabledIds(s);
      } catch (e) {
        console.warn("accepted bribes fetch failed:", e?.message || e);
        if (!cancel) setDisabledIds(new Set());
      }
    }

    loadAccepted();
    const t = setInterval(loadAccepted, 30_000);
    return () => {
      cancel = true;
      clearInterval(t);
    };
  }, [accepter, proposalId]);

  const isBribed = useCallback(
    (rawId) => {
      if (rawId === undefined || rawId === null) return false;
      let key = rawId;
      if (typeof key === "string" && key.startsWith("0x")) key = BigInt(key).toString();
      return disabledIds.has(String(key));
    },
    [disabledIds]
  );

  const selectedStyle = (tid) =>
    selectedIds.has(String(tid)) || selectedIds.has(Number(tid))
      ? { outline: "2px solid #22c55e", outlineOffset: "0" }
      : undefined;

  // -------- Option image origin helper (CORS-safe) --------
  const proxied = (url) => `/api/image-proxy?url=${encodeURIComponent(url || "")}`;
  const safeImgProps = (url) => ({
    src: url || "",
    crossOrigin: "anonymous",
    referrerPolicy: "no-referrer",
    onError: (e) => {
      if (!url) return;
      const target = e?.currentTarget;
      if (target && !target.dataset.fallback) {
        target.dataset.fallback = "1";
        target.src = proxied(url);
      }
    },
  });

  // -------- selection helpers --------
  const ensureChoiceIfDirectional = useCallback(() => {
    if (activeTab === "tab") return true; // corruption
    if (choiceIndex !== null) return true;
    toast.info("Please select an option (1–4) below before picking NFTs.");
    return false;
  }, [activeTab, choiceIndex]);

  const toggleSelect = useCallback(
    (tid) => {
      if (!ensureChoiceIfDirectional()) return;
      if (isBribed(tid)) {
        toast.info("This NFT is already bribed for the current phase.");
        return;
      }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(tid)) next.delete(tid);
        else {
          if (next.size >= MAX_SELECT) {
            toast.info(`Max ${MAX_SELECT} NFTs can be selected.`);
            return prev;
          }
          next.add(tid);
        }
        return next;
      });
    },
    [ensureChoiceIfDirectional, isBribed]
  );

  // -------- READ ALLOWANCE (owner=caller, spender=BTRIBE) --------
  const { data: allowanceRaw, refetch: refetchAllowance } = useReadContract({
    address: HONEY_TOKEN,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: [caller ?? "0x0000000000000000000000000000000000000000", BTRIBE_ADDRESS],
    query: {
      enabled: Boolean(HONEY_TOKEN && BTRIBE_ADDRESS && caller?.startsWith?.("0x")),
      refetchInterval: 10_000,
    },
  });

  const currentAllowance = useMemo(() => {
    try {
      return allowanceRaw ? BigInt(allowanceRaw.toString()) : 0n;
    } catch {
      return 0n;
    }
  }, [allowanceRaw]);

  const needsApproval = useMemo(
    () => honeyAmount > currentAllowance,
    [honeyAmount, currentAllowance]
  );

  // -------- Write hooks --------
  const { data: txHash, writeContract, writeContractAsync } = useWriteContract();
  useWaitForTransactionReceipt({ hash: txHash });

  // -------- ACTION: Approve (if needed) then createOffer --------
  const onAction = useCallback(async () => {
    const isDirectional = activeTab !== "tab";

    if (!caller) return toast.error("Connect your wallet first.");
    if (
      !accepter ||
      accepter === "0x0000000000000000000000000000000000000000"
    )
      return toast.error("Selected player address not found.");
    if (!HONEY_TOKEN || !BTRIBE_ADDRESS)
      return toast.error("Missing HONEY/BTRIBE addresses.");
    if (selectedIds.size === 0) return toast.error("Select at least 1 NFT.");
    if (honeyAmount <= 0n)
      return toast.error("Honey amount is zero. Increase the slider.");
    if (isDirectional && (choiceIndex === null || choiceIndex < 0 || choiceIndex > 3))
      return toast.error("Pick a choice (1–4).");

    // Final guard: ensure no selected id is disabled
    for (const tid of selectedIds) {
      if (isBribed(tid)) {
        return toast.error("One or more selected NFTs are already bribed.");
      }
    }

    try {
      // Step 1: Approve if required
      if (needsApproval) {
        toast.info("Approving Honey-Coin for bribe contract…");
        await writeContractAsync({
          address: HONEY_TOKEN,
          abi: ERC20_ABI,
          functionName: "approve",
          args: [BTRIBE_ADDRESS, honeyAmount.toString()],
        });
        toast.info("Waiting for approval confirmation…");
        await new Promise((r) => setTimeout(r, 1500));
        await refetchAllowance?.();
        toast.success("Approval confirmed.");
      }

      // Step 2: createOffer
      const tokens = [HONEY_TOKEN];
      const amounts = [honeyAmount.toString()];
      const tokenIds = Array.from(selectedIds).map((x) => BigInt(x));

      // For corruption: choiceIds length == tokenIds length (all zeros).
      const choiceIds = isDirectional
        ? new Array(tokenIds.length).fill(BigInt(choiceIndex)) // 0..3
        : new Array(tokenIds.length).fill(0n);

      toast.info("Submitting bribe offer…");
      await writeContractAsync({
        address: BTRIBE_ADDRESS,
        abi: BRIBE_ABI,
        functionName: "createOffer",
        args: [
          BigInt(proposalId),
          accepter,
          tokens,
          amounts,
          choiceIds,
          tokenIds,
          isDirectional,
        ],
      });
      toast.success("Bribe offer submitted!");
    } catch (e) {
      console.error("createOffer flow error:", e);
      toast.error(e?.shortMessage || e?.message || "Transaction failed.");
    }
  }, [
    activeTab,
    caller,
    accepter,
    selectedIds,
    honeyAmount,
    choiceIndex,
    proposalId,
    needsApproval,
    refetchAllowance,
    writeContractAsync,
    isBribed,
  ]);

  // -------- shared slider handlers (kept in sync) --------
  const handleSlider = (n) => {
    const clamped = Math.max(1, Math.min(100, Number(n) || 1));
    setValue(clamped);
  };

  const renderHoney = (amt) => {
    const decimals = 18n;
    const whole = amt / 10n ** decimals;
    const frac = (amt % 10n ** decimals).toString().padStart(18, "0").slice(0, 4);
    return `${whole.toString()}.${frac}`;
  };

  // --- Simple "Bribed" text tag (matches your "Locked" vibe) ---
  const BribedTag = () => (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <span
        className="px-2 py-[2px] rounded bg-green-600 text-white font-semibold tracking-wide
                   text-[8px] sm:text-[10px] lg:text-[12px] shadow"
      >
        Bribed
      </span>
    </div>
  );

  // Option card button (click sets choiceIndex)
  const OptionCard = ({ opt }) => {
    const selected = choiceIndex === opt.idx;
    const props = safeImgProps(opt.image);
    const label = opt.label || `Option ${opt.idx + 1}`;
  
    return (
      <button
        type="button"
        onClick={() => setChoiceIndex(opt.idx)}
        className={`
          flex flex-col items-center justify-center 
          rounded-lg px-3 py-2 border
          ${selected ? "border-yellow-400" : "border-transparent"}
          shadow-sm bg-black/30 hover:bg-black/40 transition
        `}
        style={{ width: "80px" }}
        title={label}   // full text on hover
      >
        <div
          className="rounded-md overflow-hidden"
          style={{ width: "56px", height: "40px", background: "#111" }}
        >
          {opt.image ? (
            <img
              {...props}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full" />
          )}
        </div>
  
        {/* truncated label with ellipsis */}
        <div
          className="
            mt-1 
            text-[8px] sm:text-[10px] 
            text-white/90 text-center
            w-[72px]
            overflow-hidden text-ellipsis whitespace-nowrap
          "
        >
          {label}
        </div>
      </button>
    );
  };
  

  return (
    <div className=" pb-4  rounded-xl  text-white font-sans">
      <div
        className={` bg-[linear-gradient(to_right,_#245dba_0%,_#05daff59_15%,_#20d2c938_60%,_#20d2c900_100%)] text-left text-white/70  text-[6px] sm:text-[10px] lg:text-[12px] lg:py-1.5  sm:py-1 sm:px-2 py-[1px] px-[4px] rounded-xl sm:rounded-xl lg:rounded-[8px] mb-1 ${
          scale <= 100
            ? "xl:text-sm xl:py-2 xl:px-4 xl:rounded-xl"
            : scale <= 125
            ? "xl:text-[8px] xl:py-2 xl:px-4 xl:rounded-[8px]"
            : "xl:text-[6px] xl:py-0.5 xl:px-2 xl:rounded-[3px]"
        }`}
      >
        Players pay other players to take full control over a certain number of
        their NFTs in the game.
      </div>

      {activeTab === "tab" ? (
        // ---------------- CORRUPTION BRIBE ----------------
        <div className="relative">
          <div
            className={` gradient-bg pb-5  sm:py-2 rounded-xl sm:rounded-xl lg:rounded-xl sm:pb-4 lg:pb-6 ${
              scale <= 100
                ? "xl:pb-10 xl:rounded-xl"
                : scale <= 125
                ? "xl:pb-6 xl:rounded-xl"
                : "xl:pb-4 xl:rounded-[6px]"
            } `}
          >
          {nftList.length === 0 ? (
 <div className="flex items-center justify-center max-h-[100px] sm:max-h-[300px] lg:max-h-[382px] p-3 pt-2 pb-2">
 <div
   className="
     inline-flex items-center gap-2
     px-4 py-2
     rounded-xl
     border border-white/20
     bg-black/40
     shadow-[0_0_12px_rgba(0,0,0,0.5)]
     backdrop-blur-sm
   "
 >
   {/* small dot / icon */}
   <span className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-300 to-blue-400" />

   <span className="text-[10px] sm:text-xs lg:text-sm text-white/80 font-medium tracking-wide">
     No NFT holds
   </span>
 </div>
</div>

) : (
  <div
    className={`grid grid-cols-6 max-h-[100px] sm:max-h-[300px] lg:max-h-[382px] gap-2 overflow-y-auto p-3 pt-2 pb-2 ${
      windowSize.width < 1280
        ? "custom-scrollbar2-mobile"
        : "custom-scrollbar2"
    } ${
      scale <= 100
        ? "xl:gap-6 xl:max-h-[340px]"
        : scale <= 125
        ? "xl:gap-4 xl:max-h-[266px]"
        : "xl:gap-3 xl:max-h-[227px]"
    }`}
  >
    {nftList.map((nft, i) => {
      const rawTid = idOf(nft);
      const tid = String(
        typeof rawTid === "string" && rawTid.startsWith("0x")
          ? BigInt(rawTid).toString()
          : rawTid
      );
      const bribed = isBribed(tid);

      return (
        <div
          key={`${tid}-${i}`}
          onClick={() => (!bribed ? toggleSelect(tid) : null)}
          style={!bribed ? selectedStyle(tid) : undefined}
          className={`relative cursor-pointer ${
            bribed ? "opacity-50 pointer-events-none" : "opacity-100"
          }`}
          aria-disabled={bribed ? "true" : "false"}
          title={bribed ? "Already bribed in this phase" : undefined}
        >
          {bribed && <BribedTag />}

          <UserDetailCard
            image={imgOf(nft)}
            bgColor={"bg-[#083837]"}
            imageBgColor={"bg-white"}
            gradientRounded={` !rounded-[6px] sm:!rounded-[10px] lg:!rounded-[10px] ${
              scale <= 100
                ? "xl:!rounded-[15px]"
                : scale <= 125
                ? "xl:!rounded-[15px]"
                : "xl:!rounded-[10px]"
            }`}
            imageSize={
              windowSize?.width < 640
                ? "30px 30px"
                : windowSize?.width < 1024
                ? "40px 40px"
                : windowSize?.width < 1280
                ? "60px 60px"
                : `${
                    scale <= 100
                      ? "110px 110px"
                      : scale <= 125
                      ? "75px 75px"
                      : "62px 62px"
                  }`
            }
            height={` h-[40px] sm:h-[6.5vw]  ${
              scale <= 100 ? "xl:h-28" : scale <= 125 ? "xl:h-22" : "xl:h-16"
            }`}
            width={` w-[40px] sm:w-[6.5vw]  ${
              scale <= 100 ? "xl:w-28" : scale <= 125 ? "xl:w-22" : "xl:w-16"
            }`}
            textColor={` !text-[7px] sm:!text-[6px] lg:!text-[10px]  text-white ${
              scale <= 100
                ? " xl:!text-[11px] xl:pt-2"
                : scale <= 125
                ? "xl:!text-[8px] xl:pt-2"
                : "xl:!text-[6px] xl:pt-1"
            }`}
            rounded={` !rounded-[10px] sm:!rounded-[12px] lg:!rounded-[15px] ${
              scale <= 100
                ? "xl:!rounded-[20px]"
                : scale <= 125
                ? "xl:!rounded-[20px]"
                : "xl:!rounded-[15px]"
            }`}
            gradientWidth={"w-fit"}
            title={nft.name || "BAKA BEARS #00000"}
            gradientBorder={`p-[2px] lg:p-[4px] ${
              scale <= 100 ? "xl:p-[4px]" : scale <= 125 ? "xl:p-[4px]" : "xl:p-[3px]"
            }`}
            noWidth
            extraclasses={`flex flex-col justify-center items-center p-[4px] px-4 lg:py-1.5  xl:pl-4 ${
              scale <= 100
                ? "xl:py-2.5"
                : scale <= 125
                ? "xl:py-2.5"
                : "xl:py-2"
            } `}
            description={
              <div className="flex items-center gap-1">
                <Token
                  image={eth}
                  bgPosition={"center"}
                  height={` h-2 sm:h-2 lg:h-4 ${
                    scale <= 100 ? "xl:h-6" : scale <= 125 ? "xl:h-4" : "xl:h-2"
                  }`}
                  width={`w-2 sm:w-2 lg:w-4  ${
                    scale <= 100 ? "xl:w-6" : scale <= 125 ? "xl:w-4" : "xl:w-2"
                  }`}
                  bgSize={` ${
                    windowSize < 640
                      ? "17px 17px"
                      : windowSize?.width < 1024
                      ? "17px 17px"
                      : windowSize?.width < 1280
                      ? "25px 25px"
                      : `${
                          scale <= 100
                            ? "35px 35px"
                            : scale <= 125
                            ? "28px 28px"
                            : "15px 15px"
                        }`
                  }`}
                  border="p-[2px]"
                />{" "}
                <div
                  className={`font-light text-[6px] sm:text-[8px] lg:text-[10px]  ${
                    scale <= 100
                      ? "xl:text-[10px]"
                      : scale <= 125
                      ? "xl:text-[8px]"
                      : "xl:text-[6px]"
                  }`}
                >
                  {priceOf(nft)}
                </div>{" "}
              </div>
            }
          />
        </div>
      );
    })}
  </div>
)}

          </div>

          {/* SWEEP slider (synced with Honey) */}
          <div className="mt-4 px-6 sm:px-10 xl:px-20 absolute -bottom-4 w-full">
            <div className="flex items-center justify-between gap-6">
              <div
                className="flex items-center gap-4 xl:gap-10  px-6 py-1 rounded-full flex-1 shadow-2xl"
                style={{
                  background: `
                    linear-gradient(to bottom, rgba(255,255,255,0.1), rgba(0,0,0,0.6)),
                    linear-gradient(to right, #3b82f6, #3b82f6)
                  `,
                  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.4)",
                }}
              >
                <div
                  className={`text-[6px] sm:text-[6px] lg:text-[10px]  font-bold ${
                    scale <= 100 ? "xl:text-[12px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                  }`}
                >
                  SWEEP
                </div>
                <input
                  type="range"
                  className="custom-slider-mobile xl:custom-slider w-full"
                  min={1}
                  max={100}
                  value={value}
                  onChange={(e) => setValue(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                />
                <div
                  className={`text-[6px] sm:text-[6px] lg:text-[10px] ${
                    scale <= 100 ? "xl:text-[12px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                  }`}
                >
                  {value}
                </div>
              </div>
              <HeadingCard
                rounded={`${scale <= 100 ? "!rounded-xl " : scale <= 125 ? "!rounded-[6px] " : "!rounded-[4px] "}`}
                noPadding
                heading={
                  <div
                    className={`text-[6px] py-[2px] px-6  font-bold sm:text-[6px] lg:text-[10px] ${
                      scale <= 100 ? "xl:text-[12px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                    }`}
                  >
                    Sweep <span className="px-2">|</span> 20 BAKA NFT
                  </div>
                }
                width={"w-fit"}
                bgColor={"bg-blue-800"}
                border={`${scale <= 100 ? "p-[2px]" : scale <= 125 ? "p-[2px]" : "p-[2px]"}`}
              />
            </div>
          </div>
        </div>
      ) : (
        // ---------------- DIRECTIONAL BRIBE ----------------
        <div>
          <div className="gradient-bg pb-2 rounded-t-xl">
  {/* NFT grid / empty state */}
  {nftList.length === 0 ? (
    <div className="flex items-center justify-center max-h-[50px] sm:max-h-[174px] lg:max-h-[210px] p-3 pt-2 pb-3 xl:pb-6">
      <div
        className="
          inline-flex items-center gap-2
          px-4 py-2
          rounded-xl
          border border-white/20
          bg-black/40
          shadow-[0_0_12px_rgba(0,0,0,0.5)]
          backdrop-blur-sm
        "
      >
        {/* small glowing dot */}
        <span className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-300 to-blue-400" />

        <span className="text-[10px] sm:text-xs lg:text-sm text-white/80 font-medium tracking-wide">
          No NFT holds
        </span>
      </div>
    </div>
  ) : (
    <div
      className={`
        grid grid-cols-6
        max-h-[50px] sm:max-h-[174px] lg:max-h-[210px]
        gap-2 overflow-y-auto
        p-3 pt-2 pb-2 xl:pb-6
        custom-scrollbar2
        ${
          scale <= 100
            ? "xl:gap-6 xl:max-h-[173px] xl:pt-4"
            : scale <= 125
            ? "xl:gap-4 xl:max-h-[132.5px] xl:pt-4"
            : "xl:gap-3 xl:max-h-[122px] xl:pt-4"
        }
      `}
    >
      {nftList.map((nft, i) => {
        const rawTid = idOf(nft);
        const tid = String(
          typeof rawTid === "string" && rawTid.startsWith("0x")
            ? BigInt(rawTid).toString()
            : rawTid
        );
        const bribed = isBribed(tid);

        return (
          <div
            key={`${tid}-${i}`}
            onClick={() => (!bribed ? toggleSelect(tid) : null)}
            style={!bribed ? selectedStyle(tid) : undefined}
            className={`relative cursor-pointer ${
              bribed ? "opacity-50 pointer-events-none" : "opacity-100"
            }`}
            aria-disabled={bribed ? "true" : "false"}
            title={bribed ? "Already bribed in this phase" : undefined}
          >
            {bribed && <BribedTag />}

            <UserDetailCard
              image={imgOf(nft)}
              bgColor={"bg-[#083837]"}
              imageBgColor={"bg-white"}
              gradientRounded={` !rounded-[6px] sm:!rounded-[10px] lg:!rounded-[10px] ${
                scale <= 100
                  ? "xl:!rounded-[15px]"
                  : scale <= 125
                  ? "xl:!rounded-[15px]"
                  : "xl:!rounded-[10px]"
              }`}
              imageSize={
                windowSize?.width < 640
                  ? "30px 30px"
                  : windowSize?.width < 1024
                  ? "40px 40px"
                  : windowSize?.width < 1280
                  ? "60px 60px"
                  : `${
                      scale <= 100
                        ? "110px 110px"
                        : scale <= 125
                        ? "75px 75px"
                        : "62px 62px"
                    }`
              }
              height={` h-[40px] sm:h-[6.5vw]  ${
                scale <= 100 ? "xl:h-28" : scale <= 125 ? "xl:h-22" : "xl:h-16"
              }`}
              width={` w-[40px] sm:w-[6.5vw]  ${
                scale <= 100 ? "xl:w-28" : scale <= 125 ? "xl:w-22" : "xl:w-16"
              }`}
              textColor={` !text-[7px] sm:!text-[6px] lg:!text-[10px]  text-white ${
                scale <= 100
                  ? " xl:!text-[11px] xl:pt-2"
                  : scale <= 125
                  ? "xl:!text-[8px] xl:pt-2"
                  : "xl:!text-[6px] xl:pt-1"
              }`}
              rounded={` !rounded-[10px] sm:!rounded-[12px] lg:!rounded-[15px] ${
                scale <= 100
                  ? "xl:!rounded-[20px]"
                  : scale <= 125
                  ? "xl:!rounded-[20px]"
                  : "xl:!rounded-[15px]"
              }`}
              gradientWidth={"w-fit"}
              title={nft.name || "BAKA BEARS #00000"}
              gradientBorder={`p-[2px] lg:p-[4px] ${
                scale <= 100 ? "xl:p-[4px]" : scale <= 125 ? "xl:p-[4px]" : "xl:p-[3px]"
              }`}
              noWidth
              extraclasses={`flex flex-col justify-center items-center p-[4px] px-4 lg:py-1.5  xl:pl-4 ${
                scale <= 100
                  ? "xl:py-2.5"
                  : scale <= 125
                  ? "xl:py-2.5"
                  : "xl:py-2"
              } `}
              description={
                <div className="flex items-center gap-1">
                  <Token
                    image={eth}
                    bgPosition={"center"}
                    height={` h-2 sm:h-2 lg:h-4 ${
                      scale <= 100 ? "xl:h-6" : scale <= 125 ? "xl:h-4" : "xl:h-2"
                    }`}
                    width={`w-2 sm:w-2 lg:w-4  ${
                      scale <= 100 ? "xl:w-6" : scale <= 125 ? "xl:w-4" : "xl:w-2"
                    }`}
                    bgSize={` ${
                      windowSize < 640
                        ? "17px 17px"
                        : windowSize?.width < 1024
                        ? "17px 17px"
                        : windowSize?.width < 1280
                        ? "25px 25px"
                        : `${
                            scale <= 100
                              ? "35px 35px"
                              : scale <= 125
                              ? "28px 28px"
                              : "15px 15px"
                          }`
                    }`}
                    border="p-[2px]"
                  />
                  <div
                    className={`font-light text-[6px] sm:text-[8px] lg:text-[10px]  ${
                      scale <= 100
                        ? "xl:text-[10px]"
                        : scale <= 125
                        ? "xl:text-[8px]"
                        : "xl:text-[6px]"
                    }`}
                  >
                    {priceOf(nft)}
                  </div>
                </div>
              }
            />
          </div>
        );
      })}
    </div>
  )}
</div>

          {/* Options row (after NFT grid) */}
          <div className="flex justify-center gap-6 pt-1 xl:pt-2">
            {(liveOptions || [{ idx: 0 }, { idx: 1 }, { idx: 2 }, { idx: 3 }]).map((opt) => (
              <OptionCard key={opt.idx} opt={opt} />
            ))}
          </div>
        </div>
      )}

      {/* HONEY summary + slider (synced with SWEEP) */}
      <div
        className={` px-14 lg:px-24  ${
          activeTab === "tab" ? "pt-1 sm:pt-8 xl:pt-6" : "pt-2 sm:pt-0"
        } ${scale <= 100 ? "xl:px-64" : scale <= 125 ? "xl:px-48" : "sm:pt-4 xl:pt-2 xl:px-30"}`}
      >
        <div
          className={`p-[1.5px] bg-gradient-to-r !rounded-[6px] sm:!rounded-[6px] lg:!rounded-[10px] ${
            scale <= 100 ? "xl:!rounded-[10px]" : scale <= 125 ? "xl:!rounded-[8px]" : "xl:!rounded-[6px]"
          }  ${
            scale <= 100 && activeTab === "tab"
              ? " sm:mt-6"
              : scale <= 125 && activeTab === "tab"
              ? " sm:mt-2"
              : `${scale <= 100 ? "sm:mt-6" : scale <= 125 ? "  sm:mt-4" : " sm:mt-0"}`
          } ${activeTab === "tab" ? " mt-[27px]" : ""}    text-black flex items-center justify-between text-sm shadow-inner gradient-border`}
        >
          <div
            className={`bg-white h-5 sm:h-8  w-full rounded-[6px] sm:rounded-[6px] lg:rounded-[10px]  flex justify-between gap-6 ${
              scale <= 100 ? "xl:h-full xl:rounded-[10px]" : scale <= 125 ? "xl:h-full xl:rounded-[8px]" : "xl:h-full xl:rounded-[6px]"
            }`}
            style={{
              background: "linear-gradient(to right, #e0e0e0, #ffffff, #e0e0e0)",
              boxShadow:
                "inset 0 1px 3px rgba(0,0,0,0.1), inset 0 -1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <div
              className={`flex items-center gap-2 w-full  ${
                scale <= 100 ? "ml-10" : scale <= 125 ? "ml-4" : "ml-2"
              } `}
            >
              <img
                src={honey}
                alt="coin"
                className={`w-[23px] h-[23px] sm:w-[20px] sm:h-[20px] lg:w-[30px] lg:h-[30px]  ${
                  scale <= 100 ? "xl:w-[32px] xl:h-[32px]" : scale <= 125 ? "xl:w-[25px] xl:h-[25px]" : "xl:w-[20px] xl:h-[20px]"
                } `}
              />
              <div
                className={`font-semibold text-[8px] sm:text-[6px] lg:text-[10px] ${
                  scale <= 100 ? "xl:text-[14px]" : scale <= 125 ? "xl:text-[10px]" : "xl:text-[6px]"
                }`}
              >
                Honey-Coin
              </div>
            </div>
            <div className={`${scale <= 100 ? "h-5 w-[3px]" : scale <= 125 ? "h-6 w-[3px]" : "h-5 w-[3px]"} bg-gray-300`} />
            <div
              className={`flex justify-between items-center w-full mr-6 text-[8px] sm:text-[6px] lg:text-[10px] ${
                scale <= 100 ? "xl:text-[14px]" : scale <= 125 ? "xl:text-[10px]" : "xl:text-[6px]"
              }`}
            >
              <div className="font-bold">{renderHoney(honeyAmount)}</div>
              <div className="text-gray-500 ">{renderHoney(honeyBalance)}</div>
            </div>
          </div>
        </div>

        {/* Honey slider (synced with Sweep) */}
        <div className="w-full mb-1  xl:mb-4 ">
          <input
            type="range"
            className="custom-slider-mobile xl:custom-slider w-full"
            min={1}
            max={100}
            value={value}
            onChange={(e) => handleSlider(e.target.value)}
          />
          <div
            className={`flex justify-between text-[6px] sm:text-[6px] lg:text-[10px] text-white/70 mt-1 ${
              scale <= 100 ? "xl:text-[10px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[5px]"
            } `}
          >
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      <div className={` flex justify-center  ${activeTab === "tab" ? "sm:py-4 xl:py-0" : "sm:py-4 xl:py-0"}`}>
        <CancelButton
          color={"bg-green-600"}
          extraClasess={"px-4 py-[1px] sm:py-1 xl:px-10"}
          rounded={` rounded-[10px] sm:rounded-[10px] lg:rounded-[10px] ${
            scale <= 100 ? "xl:rounded-[10px]" : scale <= 125 ? "xl:rounded-[8px]" : "xl:rounded-[8px]"
          }`}
          onClick={onAction}
          label={
            <span
              className={`relative z-10 font-bold text-[6px] sm:text-[8px] lg:text-[12px]  ${
                scale <= 100 ? "xl:text-[14px]" : scale <= 125 ? "xl:text-[10px]" : "xl:text-[8px]"
              }`}
              style={{
                color: "white",
                WebkitTextStroke: ".1px black",
                textShadow: `
      -.4px -.4px 0 black,
       .4px -.4px 0 black,
      -.4px  .4px 0 black,
       .4px  .4px 0 black
    `,
              }}
            >
              ACTION
            </span>
          }
        />
      </div>
    </div>
  );
};

export default BribeSweepPanel;
