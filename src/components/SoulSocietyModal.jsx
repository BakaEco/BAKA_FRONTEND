import React, { useEffect, useMemo, useState } from "react";
import pattern from "../assets/images/patern.png";
import HeadingCard from "./HeadingCard";
import Token from "./Token";
import UserDetailCard from "./UserDetailsCard";
import eth from "../assets/images/eth.png";
import CountDiv from "./CountDiv";
import coin1 from "../assets/images/coin1.png";
import honey from "../assets/images/honey.png";
import soulHead from "../assets/images/soulHead.png";
import grid from "../assets/images/grid.png";
import GlowingStar3 from "./GlowingStar3";
import { FaTimes } from "react-icons/fa";

import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import api from "../lib/api";
import ERC721_ABI from "../ABI/NFT.json";
import SOUL_ABI from "../ABI/soul.json";

// -----------------------------
// Env / ABIs (minimal)
// -----------------------------
const SOUL_SOCIETY_ADDRESS = import.meta.env.VITE_SOUL_SOCIETY;
const BAKA_NFT_ADDRESS = import.meta.env.VITE_BAKE_NFT;

// -----------------------------
// Helpers
// -----------------------------
const toLower = (a) => (a || "").toLowerCase();

const fmt18 = (weiLike, dp = 4) => {
  try {
    const v = BigInt(weiLike || 0);
    const base = 10n ** 18n;
    const whole = v / base;
    const frac = v % base;
    if (dp <= 0) return whole.toString();
    const fracStr = (frac + base).toString().slice(1); // pad 18
    return `${whole.toString()}.${fracStr.slice(0, dp)}`;
  } catch {
    return "0.0000";
  }
};

const uniqStr = (arr) => [...new Set((arr || []).map(String))];

const MAX_BATCH = 50;
const badgeBase =
  "absolute z-20 top-1 left-1 px-1.5 py-[1px] rounded text-[7px] sm:text-[8px] lg:text-[10px] font-bold text-white bg-green-600 shadow";

const badgeRight =
  "absolute z-20 top-1 right-1 px-1.5 py-[1px] rounded text-[7px] sm:text-[8px] lg:text-[10px] font-bold text-white bg-green-600 shadow";

const badgeSelected =
  "absolute z-20 bottom-1 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded text-[7px] sm:text-[8px] lg:text-[10px] font-bold text-black bg-yellow-300 shadow";

const SoulSocietyModal = ({
  tab,
  notifications,
  setActiveTab,
  activeTab,
  open,
  setModal,
  windowSize,
  scale,
  phase,
}) => {
  if (!open) return null;

  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [value, setValue] = useState(1);

  // API data
  const [profileNfts, setProfileNfts] = useState([]); // from /user/profile
  const [inUseTokenIds, setInUseTokenIds] = useState([]); // from /users/votes

  // selections
  const [stakeSelected, setStakeSelected] = useState(new Set());     // tokenIds as string
  const [unstakeSelected, setUnstakeSelected] = useState(new Set()); // tokenIds as string

  const [busy, setBusy] = useState(false);

  // -----------------------------
  // Reads: depositsOf always safe
  // -----------------------------
  const { data: stakedIdsRaw, refetch: refetchStaked } = useReadContract({
    address: SOUL_SOCIETY_ADDRESS,
    abi: SOUL_ABI,
    functionName: "depositsOf",
    args: [address || "0x0000000000000000000000000000000000000000"],
    query: { enabled: Boolean(open && address && SOUL_SOCIETY_ADDRESS) },
  });
  console.log("userInfoRawuserInfoRaw", SOUL_SOCIETY_ADDRESS)


  const stakedTokenIds = useMemo(() => {
    const list = Array.isArray(stakedIdsRaw) ? stakedIdsRaw : [];
    return list.map((x) => x?.toString?.() ? x.toString() : String(x));
  }, [stakedIdsRaw]);

  const stakedSet = useMemo(() => new Set(stakedTokenIds), [stakedTokenIds]);
  const inUseSet = useMemo(() => new Set(inUseTokenIds.map(String)), [inUseTokenIds]);

  const hasAnyStake = stakedTokenIds.length > 0;

  // userInfo/pendingReward may revert if phaseInfo not initialized => only enable when user has stake
  const { data: userInfoRaw, refetch: refetchUserInfo } = useReadContract({
    address: SOUL_SOCIETY_ADDRESS,
    abi: SOUL_ABI,
    functionName: "userInfo",
    args: [BigInt(phase || 0), address],
    query: { enabled: Boolean(open && address && SOUL_SOCIETY_ADDRESS && hasAnyStake) },
  });

  const { data: pendingRaw, refetch: refetchPending } = useReadContract({
    address: SOUL_SOCIETY_ADDRESS,
    abi: SOUL_ABI,
    functionName: "pendingReward",
    args: [BigInt(phase || 0), address],
    query: { enabled: Boolean(open && address && SOUL_SOCIETY_ADDRESS && hasAnyStake) },
  });
  const totalStakedFromUserInfo = useMemo(() => {
    try {
      // wagmi can return tuple; handle both
      if (!userInfoRaw) return stakedTokenIds.length;
      const amount = Array.isArray(userInfoRaw) ? userInfoRaw[0] : userInfoRaw?.amount;
      if (amount == null) return stakedTokenIds.length;
      return Number(amount);
    } catch {
      return stakedTokenIds.length;
    }
  }, [userInfoRaw, stakedTokenIds.length]);

  // Approval check
  const { data: approvedForAll, refetch: refetchApproval } = useReadContract({
    address: BAKA_NFT_ADDRESS,
    abi: ERC721_ABI,
    functionName: "isApprovedForAll",
    args: [address || "0x0000000000000000000000000000000000000000", SOUL_SOCIETY_ADDRESS],
    query: { enabled: Boolean(open && address && BAKA_NFT_ADDRESS && SOUL_SOCIETY_ADDRESS) },
  });

  // -----------------------------
  // Fetch NFTs + votes when open
  // -----------------------------
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!open || !address) return;

      // reset selections when modal opens
      setStakeSelected(new Set());
      setUnstakeSelected(new Set());

      // 1) profile NFTs
      const p = await api
        .get("/user/profile", { params: { address: toLower(address) } })
        .then((r) => r.data)
        .catch(() => null);

      const nfts = Array.isArray(p?.nfts) ? p.nfts : [];
      // normalize
      const normalized = nfts.map((n) => ({
        name: n?.name || `Baka Bears #${n?.tokenId || ""}`,
        uri: n?.uri || "",
        tokenId: String(n?.tokenId ?? ""),
        floorAskPrice: n?.floorAskPrice ?? "",
      }));

      // 2) votes used tokenIds (in use)
      const v = await api
        .get("/user/votes", { params: { wallet: toLower(address), pid: phase } })
        .then((r) => r.data)
        .catch(() => null);

      const votes = Array.isArray(v?.votes) ? v.votes : [];
      const usedIds = uniqStr(votes.map((x) => x?.tokenId).filter(Boolean));

      if (!cancelled) {
        setProfileNfts(normalized);
        setInUseTokenIds(usedIds);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [open, address, phase]);

  // -----------------------------
  // Auto-select "SWEEP" amount for stake (available-only)
  // -----------------------------
  useEffect(() => {
    if (!open) return;
    const available = profileNfts
      .filter((n) => n?.tokenId && !stakedSet.has(n.tokenId) && !inUseSet.has(n.tokenId))
      .map((n) => n.tokenId);

    const next = new Set();
    for (let i = 0; i < Math.min(Number(value || 1), available.length, MAX_BATCH); i++) {
      next.add(available[i]);
    }
    setStakeSelected(next);
    // do not touch unstake selection
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, open, profileNfts, stakedSet, inUseSet]);

  // -----------------------------
  // NFT click toggle behavior (no UI change)
  // - If NFT already staked => toggles UNSTAKE selection (unless inUse)
  // - If NFT not staked => toggles STAKE selection (unless inUse)
  // -----------------------------
  const onToggleNft = (tokenId) => {
    const id = String(tokenId || "");
    if (!id) return;

    if (inUseSet.has(id)) return; // hard-block

    if (stakedSet.has(id)) {
      setUnstakeSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else {
          if (next.size >= MAX_BATCH) return next;
          next.add(id);
        }
        return next;
      });
      return;
    }

    setStakeSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else {
        if (next.size >= MAX_BATCH) return next;
        next.add(id);
      }
      return next;
    });
  };

  // -----------------------------
  // Actions (Claim / Stake / Unstake)
  // -----------------------------
  const refreshAll = async () => {
    await Promise.allSettled([
      refetchStaked?.(),
      refetchUserInfo?.(),
      refetchPending?.(),
      refetchApproval?.(),
    ]);
  };

  const ensureApprovedThenDeposit = async (tokenIds) => {
    // approve first if not approved; only deposit after approval tx SUCCESS
    const isApproved = Boolean(approvedForAll);
    if (!isApproved) {
      const hash = await writeContractAsync({
        address: BAKA_NFT_ADDRESS,
        abi: ERC721_ABI,
        functionName: "setApprovalForAll",
        args: [SOUL_SOCIETY_ADDRESS, true],
      });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (!receipt || receipt.status !== "success") {
        throw new Error("Approval failed");
      }
    }

    const hash2 = await writeContractAsync({
      address: SOUL_SOCIETY_ADDRESS,
      abi: SOUL_ABI,
      functionName: "deposit",
      args: [BigInt(phase || 0), address, tokenIds.map((x) => BigInt(x))],
    });

    const receipt2 = await publicClient.waitForTransactionReceipt({ hash: hash2 });
    if (!receipt2 || receipt2.status !== "success") {
      throw new Error("Deposit failed");
    }
  };

  const onStake = async () => {
    if (!address || !SOUL_SOCIETY_ADDRESS || !BAKA_NFT_ADDRESS) return;

    const ids = [...stakeSelected].filter((id) => id && !stakedSet.has(id) && !inUseSet.has(id));
    const finalIds = ids.slice(0, MAX_BATCH);
    if (!finalIds.length) return;

    setBusy(true);
    try {
      await ensureApprovedThenDeposit(finalIds);
      setStakeSelected(new Set());
      await refreshAll();
    } catch (e) {
      // keep silent (no UI change). If you already have toast, you can add it here.
      // console.error(e);
    } finally {
      setBusy(false);
    }
  };

  const onUnstake = async () => {
    if (!address || !SOUL_SOCIETY_ADDRESS) return;

    const ids = [...unstakeSelected].filter((id) => id && stakedSet.has(id) && !inUseSet.has(id));
    const finalIds = ids.slice(0, MAX_BATCH);
    if (!finalIds.length) return;

    setBusy(true);
    try {
      const hash = await writeContractAsync({
        address: SOUL_SOCIETY_ADDRESS,
        abi: SOUL_ABI,
        functionName: "withdraw",
        args: [BigInt(phase || 0), address, finalIds.map((x) => BigInt(x))],
      });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (!receipt || receipt.status !== "success") throw new Error("Withdraw failed");

      setUnstakeSelected(new Set());
      await refreshAll();
    } catch (e) {
      // console.error(e);
    } finally {
      setBusy(false);
    }
  };

  const onClaim = async () => {
    if (!address || !SOUL_SOCIETY_ADDRESS || !hasAnyStake) return;

    setBusy(true);
    try {
      const hash = await writeContractAsync({
        address: SOUL_SOCIETY_ADDRESS,
        abi: SOUL_ABI,
        functionName: "claim",
        args: [BigInt(phase || 0)],
      });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (!receipt || receipt.status !== "success") throw new Error("Claim failed");

      await refreshAll();
    } catch (e) {
      // console.error(e);
    } finally {
      setBusy(false);
    }
  };

  // -----------------------------
  // Derived UI values
  // -----------------------------
  const aprText = "5%";
  const rewardResetText = "Reward Reset on Battle Finalize";

  const pendingText = hasAnyStake ? fmt18(pendingRaw, 4) : "0.0000";
  const totalYourStakedText = String(stakedTokenIds.length);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div
        className={`relative w-[450px] h-[300px]  sm:w-[550px] sm:h-[370px] lg:w-[810px] lg:h-[620px]  z-10   overflow-y-visible shadow-lg p-6 border-[4px] bg-[#23313a] border-yellow-50 mt-8 xl:mt-0  rounded-none ${
          scale <= 100
            ? "xl:w-[900px] xl:max-h-[68vh]"
            : scale <= 125
            ? "xl:w-[47vw] xl:max-h-[70vh]"
            : "xl:w-[50vw] xl:max-h-[70vh]"
        }`}
        style={{
          boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          backgroundImage: `url(${pattern})`,
          backgroundRepeat: "no-repeat, no-repeat",
          backgroundPosition: "top left, bottom right",
          backgroundSize: "cover",
          backgroundBlendMode: "multiply",
        }}
      >
        <button
          onClick={() => {
            setModal(false);
          }}
          className={`absolute -top-7 sm:-top-7  lg:-top-9 right-0 text-white bg-red-600 rounded-full  cursor-pointer p-1  flex items-center justify-center  ${
            scale <= 100
              ? "xl:-top-9 "
              : scale <= 125
              ? "xl:-top-9"
              : "xl:-top-7"
          }`}
          style={{
            boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          }}
        >
          <FaTimes
            className={` w-2 h-2  ${
              scale <= 100
                ? "xl:h-4 xl:w-4"
                : scale <= 125
                ? "xl:h-3 xl:w-3"
                : "xl:h-2 xl:w-2"
            } `}
          />
        </button>

        <div
          className={`flex justify-start absolute -left-1 sm:-top-7.5 lg:-top-11.5  -top-5 ${
            scale <= 100
              ? "xl:-top-10"
              : scale <= 125
              ? "xl:-top-9"
              : "xl:-top-7.5"
          }`}
        >
          <div
            className={`relative  sm:w-[140px] sm:h-[30px] lg:w-[185px] lg:h-[45px] w-[80px] h-[20px]  cursor-pointer ${
              scale <= 100
                ? "xl:w-[220px] xl:h-[40px]"
                : scale <= 125
                ? "xl:w-[190px] xl:h-[35px]"
                : "xl:w-[150px] xl:h-[30px]"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            <div className={`absolute inset-0 z-0  bg-yellow-50 tab1-border tab1`}></div>
            <div
              className={`absolute z-10 top-[3px] right-[4px] -bottom-[1px] left-[4px] tab1 bg-[#23313a] text-white flex items-center justify-start px-5`}
              style={{
                boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
                backgroundImage: `url(${pattern})`,
                backgroundRepeat: "no-repeat, no-repeat",
                backgroundPosition: "top left, bottom right",
                backgroundSize: "400%, 200%",
                backgroundBlendMode: "multiply",
              }}
            >
              {tab}
            </div>
          </div>
        </div>

        <div
          className={`absolute lg:top-4  top-2 right-6 bg-[linear-gradient(to_right,_#245dbab6_15%,_#05daff59_45%,_#20d2c938_60%,_#20d2c900_100%)] text-left text-white  text-[6px] sm:text-[10px] lg:text-[0.7rem]  rounded-[5px] flex justify-center items-center py-1 px-2  ${
            scale <= 100
              ? "xl:text-sm xl:top-6"
              : scale <= 125
              ? "xl:text-[8px] xl:top-3"
              : "xl:text-[8px] xl:top-2"
          }`}
        >
          {rewardResetText}
        </div>

        <div
          className={`absolute z-30 sm:-top-28 -top-18  sm:-left-6 -left-6  lg:-top-34 lg:-left-6  ${
            scale <= 100
              ? "xl:-top-36 xl:-left-4"
              : scale <= 125
              ? "xl:-top-30 xl:-left-2"
              : "xl:-top-25 xl:-left-2"
          }`}
        >
          <img
            src={soulHead}
            className={` sm:w-[130px] sm:h-[130px] w-[90px] h-[90px] lg:w-[180px] lg:h-[180px] mt-1 ${
              scale <= 100
                ? " xl:h-[200px] xl:w-[200px]"
                : scale <= 125
                ? " xl:h-[160px] xl:w-[160px]"
                : " xl:h-[130px] xl:w-[130px]"
            }`}
            alt=""
          />
        </div>

        <div
          className={`absolute z-20 -top-6 -left-0 sm:-top-12 sm:-left-0 lg:-top-14 lg:-left-0 ${
            scale <= 100
              ? "xl:-top-14 xl:left-6"
              : scale <= 125
              ? "xl:-top-12 xl:left-6"
              : "xl:-top-10 xl:left-4"
          }`}
        >
          <GlowingStar3 scale={scale} />
        </div>

        <div
          className={` mt-0 flex flex-col gap-1 lg:px-6  lg:mt-10  ${
            scale <= 100
              ? "xl:mt-10 xl:gap-3"
              : scale <= 125
              ? "xl:mt-8 xl:gap-3"
              : "xl:mt-4 xl:gap-2"
          }`}
        >
          <div className="flex justify-between pb-4 relative ">
            <div className="flex flex-col lg:gap-1 xl:gap-0">
              <div
                className={`text-white font-medium  sm:text-[12px] lg:text-[0.9rem] text-[8px] mb-2 ${
                  scale <= 100
                    ? "xl:text-[16px]"
                    : scale <= 125
                    ? "xl:text-[10px]"
                    : "xl:text-[8px]"
                }`}
              >
                TOTAL NFT STACKED
              </div>
              
              <div
                className={` w-26 sm:w-30 lg:w-46 ${
                  scale <= 100
                    ? "xl:w-42"
                    : scale <= 125
                    ? "xl:w-34"
                    : "xl:w-26"
                }`}
              >
                <CountDiv
                  count={String(totalStakedFromUserInfo)}
                  noBg
                  noShadow
                  width={` sm:w-12 w-12 lg:w-18 ${
                    scale <= 100
                      ? "xl:w-16"
                      : scale <= 125
                      ? "xl:w-12"
                      : "xl:w-10"
                  }`}
                  gradientWidth={"!bg-gradient-to-r !from-[#ffffff83] !to-yellow-400"}
                  height={` sm:h-12 h-12 lg:h-18 ${
                    scale <= 100
                      ? "xl:h-16"
                      : scale <= 125
                      ? "xl:h-12"
                      : "xl:h-10"
                  }`}
                  extraClasses={`!min-w-2 lg:!min-w-20 !bg-[#001279]  ${
                    scale <= 100
                      ? "xl:!py-[4px] xl:!min-w-4"
                      : scale <= 125
                      ? "xl:!py-[4px] xl:!min-w-24"
                      : "xl:!py-[4px] xl:!min-w-4"
                  }`}
                  countClass={` sm:text-[10px] text-[10px] lg:text-[1.4rem] ${
                    scale <= 100
                      ? "xl:text-xl"
                      : scale <= 125
                      ? "xl:text-[14px]"
                      : "xl:text-[12px]"
                  }`}
                  image={coin1}
                  rounded={`rounded-[8px] sm:rounded-[8px] lg:rounded-[15px]  ${
                    scale <= 100
                      ? "xl:rounded-[8px]"
                      : scale <= 125
                      ? "xl:rounded-[8px]"
                      : "xl:rounded-[8px]"
                  }`}
                  bgImageSize={
                    windowSize.width < 640
                      ? "55px 55px"
                      : windowSize.width < 1024
                      ? "55px 55px"
                      : windowSize.width < 1280
                      ? "80px 80px"
                      : `${
                          scale <= 100
                            ? "68px 68px"
                            : scale <= 125
                            ? "54px 54px"
                            : "46px 46px"
                        }`
                  }
                  border={"p-[2px] lg:p-[3px] xl:p-[3px]"}
                  backgroundPosition={"-2.7px -2.2px"}
                  customPosition={`${
                    windowSize?.width < 640
                      ? "-left-4 -top-2.5 "
                      : windowSize?.width < 1024
                      ? "-left-4 -top-2.5 "
                      : windowSize?.width < 1280
                      ? "-left-4 -top-3 "
                      : `${
                          scale <= 100
                            ? "-left-4 -top-3.5 "
                            : scale <= 125
                            ? "-left-4 -top-2.5 "
                            : "-left-4 -top-2 "
                        }`
                  } `}
                />
              </div>

              <div
                className={`bg-[linear-gradient(to_right,_#245dbab6_15%,_#05daff59_45%,_#20d2c938_60%,_#20d2c900_100%)]  flex justify-start items-center text-white  sm:text-[10px] text-start text-[6px] lg:text-[0.9rem]  py-[2px] px-[6px]  lg:px-3 rounded-[4px] sm:rounded-[6px] lg:rounded-[8px] w-40 sm:w-44 lg:w-69 mb-1 mt-4 ${
                  scale <= 100
                    ? "xl:text-sm xl:py-1 xl:px-4 xl:w-80 xl:rounded-[6px]"
                    : scale <= 125
                    ? "xl:text-[9px] xl:py-1 xl:px-4 xl:w-70 xl:rounded-[6px]"
                    : "xl:text-[7px] xl:py-1 xl:px-4 xl:rounded-[4px]"
                }`}
              >
                APR <span className="px-8">{aprText}</span>
              </div>
            </div>

            <div
              className={`flex justify-end items-end  gap-4 ${
                scale <= 100 ? "xl:gap-8" : scale <= 125 ? "xl:gap-8" : "xl:gap-8"
              }`}
            >
              <div
                className={`flex flex-col gap-1 ${
                  scale <= 100 ? "xl:gap-2 " : scale <= 125 ? "xl:gap-2 " : "xl:gap-2 "
                }`}
              >
                <div
                  className={`text-white  sm:text-[8px] text-[6px] lg:text-[0.7rem] ${
                    scale <= 100
                      ? "xl:text-[10px]"
                      : scale <= 125
                      ? "xl:text-[8px]"
                      : "xl:text-[6px]"
                  }`}
                >
                  TOTAL HONEY COIN EARN
                </div>

                <div
                  className={`bg-[linear-gradient(to_right,_#245dbab6_15%,_#05daff59_45%,_#20d2c938_60%,_#20d2c900_100%)] text-left text-white font-bold  sm:text-[10px] text-[8px] lg:text-[1.1rem]  rounded-full flex justify-center items-center ${
                    scale <= 100
                      ? "xl:text-[20px]"
                      : scale <= 125
                      ? "xl:text-[14px]"
                      : "xl:text-[10px]"
                  }`}
                >
                  <img
                    src={honey}
                    className={` sm:w-6 sm:h-6 w-4 h-4 lg:w-10 lg:h-10 mt-[1px] ${
                      scale <= 100
                        ? "xl:w-8 xl:h-8"
                        : scale <= 125
                        ? "xl:w-6 xl:h-6"
                        : "xl:w-4 xl:h-4"
                    }`}
                    alt=""
                  />
                  <div
                    className={`px-4 sm:px-4 lg:px-6 ${
                      scale <= 100 ? "xl:px-8" : scale <= 125 ? "xl:px-8" : "xl:px-4"
                    }`}
                  >
                    {pendingText}
                  </div>
                </div>

                <div
                  className={` mt-1 flex justify-end ${
                    scale <= 100 ? "xl:mt-2" : scale <= 125 ? "xl:mt-2" : "xl:mt-2"
                  }`}
                >
                  <div onClick={!busy ? onClaim : undefined}>
                    <HeadingCard
                      heading={"CLAIM"}
                      id={"allSubmission"}
                      rounded={"!rounded-[8px]"}
                      border={"p-[2px]"}
                      bgColor={"bg-[#45C3A6]"}
                      image={grid}
                      textSize={` sm:!text-[8px] font-medium !text-[6px] lg:!text-[0.7rem] text-center  ${
                        scale <= 100
                          ? "xl:!text-[12px]"
                          : scale <= 125
                          ? "xl:!text-[8px]"
                          : "xl:!text-[6px]"
                      }`}
                      width={`w-13 sm:w-18 lg:w-26  ${
                        scale <= 100
                          ? "xl:w-26"
                          : scale <= 125
                          ? "xl:w-26"
                          : "xl:w-18"
                      }`}
                      backgroundSize={"100% 100%"}
                      scale={scale}
                      noPadding
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col xl:gap-2 gap-1 ">
                <div
                  className={`text-white text-[6px] sm:text-[8px] lg:text-[0.7rem] ${
                    scale <= 100
                      ? "xl:text-[10px] "
                      : scale <= 125
                      ? "xl:text-[8px] "
                      : "xl:text-[6px] "
                  }`}
                >
                  TOTAL YOUR STACK BAKA BEAR
                </div>

                <div
                  className={`bg-[linear-gradient(to_right,_#245dbab6_15%,_#05daff59_45%,_#20d2c938_60%,_#20d2c900_100%)] text-left text-white font-bold sm:text-[10px] text-[8px] lg:text-[1.1rem]   rounded-full flex justify-center items-center  ${
                    scale <= 100
                      ? "xl:text-[20px]"
                      : scale <= 125
                      ? "xl:text-[14px]"
                      : "xl:text-[10px]"
                  }`}
                >
                  <img
                    src={coin1}
                    className={` sm:w-6 sm:h-6 w-4 h-4 lg:w-10 lg:h-10 mt-[1px] ${
                      scale <= 100
                        ? "xl:w-8 xl:h-8"
                        : scale <= 125
                        ? "xl:w-6 xl:h-6"
                        : "xl:w-4 xl:h-4"
                    }`}
                    alt=""
                  />
                  <div
                    className={`px-4 sm:px-4 lg:px-6 ${
                      scale <= 100 ? "xl:px-8" : scale <= 125 ? "xl:px-8" : "xl:px-4"
                    }`}
                  >
                    {totalYourStakedText}
                  </div>
                </div>

                <div
                  className={`mt-1 flex justify-end ${
                    scale <= 100
                      ? "xl:mt-2"
                      : scale <= 125
                      ? "xl:mt-2.5"
                      : "xl:mt-2.5"
                  }`}
                >
                  <div onClick={!busy ? onUnstake : undefined}>
                    <HeadingCard
                      heading={"UNSTAKE"}
                      id={"allSubmission"}
                      rounded={"!rounded-[8px]"}
                      border={"p-[2px]"}
                      bgColor={"bg-[#45C3A6]"}
                      image={grid}
                      textSize={` sm:!text-[8px] font-medium !text-[6px] lg:!text-[0.7rem] text-center  ${
                        scale <= 100
                          ? "xl:!text-[12px]"
                          : scale <= 125
                          ? "xl:!text-[8px]"
                          : "xl:!text-[6px]"
                      }`}
                      width={`w-13 sm:w-18 lg:w-26  ${
                        scale <= 100
                          ? "xl:w-26"
                          : scale <= 125
                          ? "xl:w-26"
                          : "xl:w-18"
                      }`}
                      backgroundSize={"100% 100%"}
                      scale={scale}
                      noPadding
                    />
                  </div>
                </div>

                <div
                  className={` absolute bottom-0 right-0 text-white/50  sm:text-[6px] text-[4px] lg:text-[0.5rem] pr-2 ${
                    scale <= 100
                      ? "xl:text-[8px]"
                      : scale <= 125
                      ? "xl:text-[6px]"
                      : "xl:text-[5px]"
                  }`}
                >
                  LOCKED UNTIL THE END OF THE PHASE 2
                </div>
              </div>
            </div>
          </div>

          {/* NFT picker (dynamic) */}
          <div className="relative">
            <div
              className={`bg-[linear-gradient(to_top,_#245dbab6_5%,_#05daff59_25%,_#20d2c938_60%,_#20d2c96b_100%)]   !rounded-xl lg:pb-4 sm:pb-4 ${
                scale <= 100 ? "xl:pb-4 " : scale <= 125 ? "xl:pb-2 " : "xl:pb-0.5 "
              }`}
            >
              <div
                className={` pt-2 lg:pt-3 p-1 lg:gap-3   rounded-xl flex flex-col  ${
                  scale <= 100
                    ? " xl:p-3 xl:pt-6 xl:gap-0"
                    : scale <= 125
                    ? " xl:p-3 xl:pt-3 xl:gap-0"
                    : " xl:p-2 xl:pt-2 xl:gap-0"
                }`}
              >
                <div
                  className={` sm:text-[7px]  text-[5px] lg:text-[0.7rem] font-medium p-0.5 sm:p-2 text-white rounded-[10px] sm:rounded-[10px] lg:rounded-[10px] ${
                    scale <= 100
                      ? "xl:text-[10px] xl:rounded-[6px]"
                      : scale <= 125
                      ? "xl:text-[6px] xl:rounded-[6px]"
                      : "xl:text-[5px] xl:rounded-[10px]"
                  }`}
                  style={{
                    backgroundImage: "linear-gradient(to right, black, rgba(0,0,0,0))",
                  }}
                >
                  Choose your NFT Baka bear for stake
                </div>

                <div
                  className={`flex overflow-x-auto gap-2  py-1 ${
                    windowSize.width < 1280 ? "custom-scrollbar-mobile" : "custom-scrollbar"
                  } ${scale <= 100 ? "" : scale <= 125 ? "" : "xl:py-1.5"}`}
                >
                  {(profileNfts || []).map((nft, i) => {
  const tokenId = String(nft?.tokenId || "");
  const isInUse = inUseSet.has(tokenId);
  const isStaked = stakedSet.has(tokenId);

  // selected state (stake + unstake)
  const isSelectedStake = stakeSelected.has(tokenId);
  const isSelectedUnstake = unstakeSelected.has(tokenId);
  const isSelected = isSelectedStake || isSelectedUnstake;

  const clickable = !isInUse;

  const title =
    (nft?.name || "BAKA BEARS #00000")

  return (
    <div
      key={`${tokenId}-${i}`}
      onClick={clickable ? () => onToggleNft(tokenId) : undefined}
      className={`relative ${clickable ? "cursor-pointer" : "pointer-events-none opacity-60"}`}
    >
      {/* Top green corner badges */}
      {isInUse && <div className={badgeBase}>IN USE</div>}
      {isStaked && <div className={badgeRight}>STAKED</div>}

      {/* Selected badge */}
      {isSelected && <div className={badgeSelected}>SELECTED</div>}

      <UserDetailCard
        bgColor={"bg-[#083837]"}
        gradientRounded={` !rounded-[6px] sm:!rounded-[10px] lg:!rounded-[15px] ${
          scale <= 100
            ? "xl:!rounded-[15px]"
            : scale <= 125
            ? "xl:!rounded-[10px]"
            : "xl:!rounded-[10px]"
        }`}
        imageBgColor={"bg-white"}
        imageSize={
          windowSize?.width < 640
            ? "30px 30px"
            : windowSize?.width < 1024
            ? "40px 40px"
            : windowSize?.width < 1280
            ? "100px 100px"
            : `${
                scale <= 100
                  ? "110px 110px"
                  : scale <= 125
                  ? "75px 75px"
                  : "56px 56px"
              }`
        }
        height={` h-[40px] sm:h-[6.5vw] lg:h-[12vw]  ${
          scale <= 100 ? "xl:h-28" : scale <= 125 ? "xl:h-20" : "xl:h-15"
        }`}
        width={` w-[40px] sm:w-[6.5vw] lg:w-[12vw]  ${
          scale <= 100 ? "xl:w-28" : scale <= 125 ? "xl:w-20" : "xl:w-15"
        }`}
        textColor={` !text-[7px] sm:!text-[6px] lg:!text-[0.8rem] lg:pt-1  text-white ${
          scale <= 100
            ? " xl:!text-[8px] xl:pt-2"
            : scale <= 125
            ? "xl:!text-[6px] xl:pt-2"
            : "xl:!text-[6px] xl:pt-1"
        }`}
        rounded={` !rounded-[10px] sm:!rounded-[12px] lg:!rounded-[20px] ${
          scale <= 100
            ? "xl:!rounded-[20px]"
            : scale <= 125
            ? "xl:!rounded-[20px]"
            : "xl:!rounded-[15px]"
        }`}
        gradientWidth={"w-fit"}
        title={title}
        gradientBorder={`!p-[2px] sm:!p-[3px] lg:!p-[4px] ${
          scale <= 100 ? "xl:!p-[4px]" : scale <= 125 ? "xl:!p-[3px]" : "xl:!p-[2px]"
        }`}
        noWidth
        extraclasses={`flex flex-col justify-center items-center p-[4px] lg:p-3 ${
          scale <= 100
            ? "xl:py-2.5 xl:px-2.5"
            : scale <= 125
            ? "xl:py-3 xl:px-2"
            : "xl:py-2 xl:px-2"
        } `}
        image={nft?.uri || ""}
        description={
          <div className="flex items-center gap-1">
            <Token
              image={eth}
              bgPosition={"center"}
              height={` h-2 sm:h-2 lg:h-5 ${
                scale <= 100 ? "xl:h-4" : scale <= 125 ? "xl:h-3" : "xl:h-2"
              }`}
              width={`w-2 sm:w-2 lg:w-5  ${
                scale <= 100 ? "xl:w-4" : scale <= 125 ? "xl:w-3" : "xl:w-2"
              }`}
              bgSize={
                windowSize?.width < 640
                  ? "17px 17px"
                  : windowSize?.width < 1024
                  ? "17px 17px"
                  : windowSize?.width < 1280
                  ? "28px 28px"
                  : ` ${
                      scale <= 100
                        ? "35px 35px"
                        : scale <= 125
                        ? "24px 24px"
                        : "15px 15px"
                    }`
              }
              border="p-[2px]"
            />
            <div
              className={`font-light text-[6px] sm:text-[8px] lg:text-[0.9rem]  ${
                scale <= 100 ? "xl:text-[10px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
              }`}
            >
              {nft?.floorAskPrice || "0.00000"}
            </div>
          </div>
        }
      />
    </div>
  );
})}

                </div>

                {/* Sweep / Stake bar (same UI, now functional) */}
                <div
  className={`flex items-center justify-center  sm:px-1 lg:px-10 xl:px-10 gap-6 sm:mt-4 lg:mt-4 mt-2 ${
    scale <= 100 ? " xl:mt-6" : scale <= 125 ? " xl:mt-3" : " xl:mt-2"
  }`}
>
                  {/* <div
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
                      className={`text-[6px] sm:text-[6px] lg:text-[0.7rem] text-white  font-bold ${
                        scale <= 100
                          ? "xl:text-[12px]"
                          : scale <= 125
                          ? "xl:text-[8px]"
                          : "xl:text-[6px]"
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
                      onChange={(e) => setValue(Number(e.target.value))}
                    />

                    <div
                      className={`text-[6px] sm:text-[6px] lg:text-[0.7rem] text-white  font-bold ${
                        scale <= 100
                          ? "xl:text-[12px]"
                          : scale <= 125
                          ? "xl:text-[8px]"
                          : "xl:text-[6px]"
                      }`}
                    >
                      {value}
                    </div>
                  </div> */}

                  {/* <HeadingCard
                    rounded={` !rounded-[8px] sm:!rounded-[8px] lg:!rounded-[8px]  ${
                      scale <= 100
                        ? "xl:!rounded-[8px] "
                        : scale <= 125
                        ? "xl:!rounded-[8px] "
                        : "xl:!rounded-[6px] "
                    }`}
                    noPadding
                    heading={
                      <div
                        className={`text-[6px] sm:text-[6px] lg:text-[0.7rem] py-[2px] px-6   text-white  font-bold ${
                          scale <= 100
                            ? "xl:text-[12px]"
                            : scale <= 125
                            ? "xl:text-[8px]"
                            : "xl:text-[6px]"
                        }`}
                      >
                        Sweep <span className="px-2">|</span> {Math.min(value, 50)} BAKA NFT
                      </div>
                    }
                    width={"w-fit"}
                    bgColor={"bg-blue-800"}
                    border={`${scale <= 100 ? "p-[2px]" : scale <= 125 ? "p-[2px]" : "p-[2px]"}`}
                  /> */}

                  <div onClick={!busy ? onStake : undefined}>
                    <HeadingCard
                      rounded={` !rounded-[8px] sm:!rounded-[8px] lg:!rounded-[8px]  ${
                        scale <= 100
                          ? "xl:!rounded-[8px] "
                          : scale <= 125
                          ? "xl:!rounded-[8px] "
                          : "xl:!rounded-[6px] "
                      }`}
                      noPadding
                      heading={
                        <div
                          className={`text-[6px] sm:text-[6px] lg:text-[0.7rem] py-[2px] px-6  font-bold text-white  font-bold ${
                            scale <= 100
                              ? "xl:text-[12px]"
                              : scale <= 125
                              ? "xl:text-[8px]"
                              : "xl:text-[6px]"
                          }`}
                        >
                          Stake
                        </div>
                      }
                      width={"w-fit"}
                      border={`${scale <= 100 ? "p-[2px]" : scale <= 125 ? "p-[2px]" : "p-[2px]"}`}
                      bgColor={"bg-blue-900"}
                    />
                  </div>
                </div>
                {/* end controls */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Background frame (unchanged) */}
      <div
        className={`absolute w-[470px] h-[315px] sm:w-[575px] sm:h-[400px] lg:w-[840px] lg:h-[650px] top-1/2 -translate-y-[45%] lg:-translate-y-[48%] sm:-translate-y-[46%]  xl:top-38 rounded-b-lg z-0  shadow-lg  bg-[#000000]   ${
          scale <= 100
            ? "xl:w-[930px] xl:max-h-[69vh] xl:translate-y-[0%] "
            : scale <= 125
            ? "xl:w-[48.5vw] xl:max-h-[73vh] xl:-translate-y-[11%]"
            : "xl:w-[52vw] xl:max-h-[74vh] xl:-translate-y-[19%]"
        }`}
        style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
      >
        <div
          className={`absolute z-10 bg-[#000000]  modal-overlay  h-13 w-13 -top-6 right-0 rounded-t-[10px] rounded-tl-[15px]  ${
            scale <= 100
              ? "xl:h-18 xl:w-18 xl:-top-12 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : scale <= 125
              ? "xl:h-15 xl:w-16 xl:-top-8 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : "xl:h-13 xl:w-13 xl:-top-6 right-0 xl:rounded-t-[10px] xl:rounded-tl-[15px]"
          }`}
        ></div>
        <div
          className={`absolute -z-10 bg-[#000000]  h-8 w-8 -top-6 right-0 rounded-t-[10px] rounded-tl-[10px]  ${
            scale <= 100
              ? "xl:h-14 xl:w-14 xl:-top-12 right-0 xl:rounded-t-[10px]"
              : scale <= 125
              ? "xl:h-12 xl:w-12 xl:-top-8 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : "xl:h-8 xl:w-8 xl:-top-6 right-0 xl:rounded-t-[10px] xl:rounded-tl-[10px]"
          }`}
          style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
        ></div>
      </div>
    </div>
  );
};

export default SoulSocietyModal;
