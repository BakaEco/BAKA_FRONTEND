// src/pages/BribesPage.jsx
import BackGround2 from "../components/Background2";
import Carousel from "../components/Crousel";
import Button from "../components/Button";
import UserDetailCard from "../components/UserDetailsCard";
import Header from "../components/Header";
import grid from "../assets/images/grid.png";
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import Modal from "../components/Modal";
import NotificationModal from "../components/NotificationModal";
import Bribes from "../components/Bribes";
import AttentionPopOut from "../components/AttentionPopOut";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { toast } from "react-toastify";
import {
  useReadContract,
  useReadContracts,
  useWaitForTransactionReceipt,
  useWriteContract,
  usePublicClient,
  useAccount,
} from "wagmi";
import VOTING_ABI from "../ABI/votingContract.json";
import BRIBE_ABI from "../ABI/bribeContract.json";
import useDisplayScaling from "../hooks/useDisplayScale";
import userImg from "../assets/images/user2.png";
import { IoMdInformation } from "react-icons/io";
import TimerDisplay from "../components/TimerDisplay";
import nftImage from "../assets/images/video.png";
import videoSample from "../assets/sample.mp4";
import VoteModal from "../components/VoteModal";

// Addresses
const NFT_ADDRESS = import.meta.env.VITE_BAKE_NFT;
const BRIBE_ADDRESS = BRIBE_ABI.address || import.meta.env.VITE_BAKE_BTRIBE;
const BAKE_NFT_STAKE = import.meta.env.VITE_BAKE_NFT_STAKE;

const VOTING_ADDRESS = VOTING_ABI.address;
const VOTING = VOTING_ABI.abi;

export default function BribesPage() {
  const [infoModal, setInfoModal] = useState(false);
  const [bribeModal, setBribeModal] = useState(false);
  const [attentionModal, setAttentionModal] = useState(false);

  const [activeTab, setActiveTab] = useState("MY BRIBES");
  const publicClient = usePublicClient();

  const [myBribes, setMyBribes] = useState([]);
  const [incomingBribes, setIncomingBribes] = useState([]);
  const [loadingBribes, setLoadingBribes] = useState(false);

  const [livePhase, setLivePhase] = useState(null);
  const { address } = useAccount();
  const [selectedOption, setSelectedOption] = useState(null);
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });
  const [carouselActiveIndex, setCarouselActiveIndex] = useState(1);
  const [voteModalOpen, setVoteModalOpen] = useState(false);

  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);
  useEffect(() => setScale(displayScale * 100), [displayScale]);

  // Chain: current phase
  let { data: currentPhase } = useReadContract({
    abi: VOTING,
    address: VOTING_ADDRESS,
    functionName: "currentPhase",
    query: { refetchInterval: 10000 },
  });

  const pidFromChain = useMemo(() => {
    const cp = Number(currentPhase || 0);
    return cp > 0 ? cp - 1 : 0;
  }, [currentPhase]);

  // Example: proposal #4 shown in UI
  const { data: proposalRaw } = useReadContract({
    abi: VOTING,
    address: VOTING_ADDRESS,
    functionName: "proposals",
    args: [BigInt(pidFromChain)],
    query: { enabled: currentPhase !== undefined, refetchInterval: 10000 },
  });

  const { data, refetch } = useReadContracts({
    contracts: [
      { abi: VOTING, address: VOTING_ADDRESS, functionName: "votes", args: [BigInt(pidFromChain), 0] },
      { abi: VOTING, address: VOTING_ADDRESS, functionName: "votes", args: [BigInt(pidFromChain), 1] },
      { abi: VOTING, address: VOTING_ADDRESS, functionName: "votes", args: [BigInt(pidFromChain), 2] },
      { abi: VOTING, address: VOTING_ADDRESS, functionName: "votes", args: [BigInt(pidFromChain), 3] },
    ],
  });

  useEffect(() => {
    if (data?.some((v) => v === undefined)) refetch();
  }, [data, refetch]);

  const votingRaw0 = data?.[0]?.result;
  const votingRaw1 = data?.[1]?.result;
  const votingRaw2 = data?.[2]?.result;
  const votingRaw3 = data?.[3]?.result;

  const proposal = useMemo(() => {
    if (!proposalRaw) return null;
    const [desc, start, end, phase, tallied, cancelled, winning] = proposalRaw;
    return {
      desc,
      start: Number(start),
      end: Number(end),
      phase: Number(phase),
      tallied: Boolean(tallied),
      cancelled: Boolean(cancelled),
      winning: Number(winning),
    };
  }, [proposalRaw]);

  // write handles
  const {
    data: hash,
    writeContract,
    isError: isWriteError,
    error: writeError,
  } = useWriteContract();
  const {
    data: receipt,
    isSuccess: isConfirmed,
    isError: isConfirmError,
  } = useWaitForTransactionReceipt({ hash });

  // bribe write
  const {
    data: bribeTxHash,
    writeContract: writeBribe,
    isError: isBribeWriteError,
    error: bribeWriteError,
  } = useWriteContract();
  const {
    data: bribeReceipt,
    isSuccess: isBribeConfirmed,
    isError: isBribeConfirmError,
  } = useWaitForTransactionReceipt({ hash: bribeTxHash });

  // Carousel state
  const [nftsCarousel, setNftsCarousel] = useState([]);
  const [votesById, setVotesById] = useState({});
  const createdUrlsRef = useRef(new Set());
  const mediaCache = useRef(new Map());

  const loadSafeMedia = async (url, fallback) => {
    const key = url || fallback;
  
    if (!key) return null;
  
    // already cached?
    if (mediaCache.current.has(key)) {
      return mediaCache.current.get(key);
    }
  
    try {
      let src = key;
      if (!src.startsWith("blob:")) {
        const res = await fetch(src);
        const blob = await res.blob();
        src = URL.createObjectURL(blob);
        createdUrlsRef.current.add(src); // ✅ track for cleanup
      }
  
      mediaCache.current.set(key, src);
      return src;
    } catch {
      return key;
    }
  };
  

  const isSameOptions = (prev, next) => {
    if (prev.length !== next.length) return false;
    for (let i = 0; i < prev.length; i++) {
      if (prev[i].id !== next[i].id) return false;
      if ((prev[i].description || "") !== (next[i].description || "")) return false;
    }
    return true;
  };

  // Fetch live phase + votes
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        let options = [1, 2, 3, 4];
        const { data: phaseRes } = await api.get("/phase/live");
        let live = phaseRes?.phase;
        if (!live && (currentPhase === null || currentPhase === 'undefine' || currentPhase === '' || currentPhase === 0)) return;
        
        if(phaseRes?.lastPhase && !live) {
          live = data?.lastPhase;
          options = [1];
        } else if(!phaseRes?.lastPhase && !live) {
          return;
        }
        // Build carousel options
        const optionsRaw = options
          .map((i) => {
            const title = live[`option${i}`];
            const img = live[`option${i}Image`];
            const vid = live[`option${i}Video`];
            return title
              ? {
                  id: i,
                  description: title,
                  image: img || nftImage,
                  video: vid || videoSample,
                  amount: i === 1 ? votingRaw0 : i === 2 ? votingRaw1 : i === 3 ? votingRaw2 : i === 4 ? votingRaw3 : 0,
                }
              : null;
          })
          .filter(Boolean);

        const safeOptions = await Promise.all(
          optionsRaw.map(async (opt) => {
            const [safeImg, safeVid] = await Promise.all([
              loadSafeMedia(opt.image, nftImage),
              loadSafeMedia(opt.video, videoSample),
            ]);
            return { ...opt, image: safeImg, video: safeVid };
          })
        );

        if (!cancelled) {
          setNftsCarousel((prev) => (isSameOptions(prev, safeOptions) ? prev : safeOptions));
        }

        // My votes
        if (address && live.index !== undefined) {
          const { data: votesRes } = await api.get("/user/votes", {
            params: { pid: live.index, wallet: address },
          });
          const votes = Array.isArray(votesRes?.votes)
            ? votesRes.votes.reduce((acc, v) => {
                acc[v.optionId] = v.voteCount || 0;
                return acc;
              }, {})
            : {};
          if (!cancelled) setVotesById((old) => (JSON.stringify(old) === JSON.stringify(votes) ? old : votes));
        }

        if (!cancelled) {
          setLivePhase(live);
          sessionStorage.setItem("livePhase", JSON.stringify(live));
        }
      } catch (err) {
        console.error("Fetch phase/votes error:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [address, votingRaw0, votingRaw1, votingRaw2, votingRaw3]);

  // Revoke blobs
  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
      createdUrlsRef.current.clear();
    };
  }, []);

  // Users list for grid
  const [users, setUsers] = useState([]);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const { data } = await api.get("/user/getAllUsers");
        if (!off) setUsers(Array.isArray(data?.users) ? data.users : []);
      } catch (e) {
        console.error("users/all:", e);
      }
    })();
    return () => {
      off = true;
    };
  }, []);

  // window size
  useEffect(() => {
    function handleResize() {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ===== Helpers =====
  const normalizeBribe = (b) => {
    const statusStr = (b?.status || "").toString().toLowerCase();
    const status =
      statusStr ||
      (b?.active ? (b?.anyAccepted ? "accepted" : "open") : "closed");

    const active =
      typeof b?.active === "boolean"
        ? b.active
        : status === "open";

    const anyAccepted =
      typeof b?.anyAccepted === "boolean"
        ? b.anyAccepted
        : status === "accepted";

    return {
      ...b,
      // unify keys
      offerId: b?.offerId ?? b?.id ?? b?._id,
      onchainOfferId: b?.onchainOfferId ?? b?.offerId ?? b?.id,
      briber: b?.briber ?? b?.briberAddress ?? b?.creator,
      accepter: b?.accepter ?? b?.accepterAddress ?? b?.receiver,
      status,
      active,
      anyAccepted,
    };
  };

  // ===== Bribes (modal) =====
  const pid = pidFromChain ?? livePhase?.index;

  const loadBribes = useCallback(async () => {
    if (!address || pid === undefined || pid === null) return;
    try {
      setLoadingBribes(true);
      const [mineRes, incomingRes] = await Promise.all([
        api.get("/bribe/mine", { params: { wallet: address, pid } }),
        api.get("/bribe/incoming", { params: { wallet: address, pid } }),
      ]);
      const myRaw = Array.isArray(mineRes?.data?.bribes) ? mineRes.data.bribes : [];
      const incRaw = Array.isArray(incomingRes?.data?.bribes) ? incomingRes.data.bribes : [];
      setMyBribes(myRaw.map(normalizeBribe));
      setIncomingBribes(incRaw.map(normalizeBribe));
    } catch (e) {
      console.error("bribes fetch:", e?.message || e);
    } finally {
      setLoadingBribes(false);
    }
  }, [address, pid]);

  useEffect(() => {
    let timer;
    if (bribeModal) {
      loadBribes();
      timer = setInterval(loadBribes, 30000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [bribeModal, loadBribes]);

  // OfferId helper
  const toOfferId = (obj) => {
    const raw = obj?.onchainOfferId ?? obj?.offerId ?? obj?.id ?? 0;
    try {
      return BigInt(raw);
    } catch {
      console.error("❌ Invalid offerId:", raw, obj);
      return null;
    }
  };

  // Read current approval
  const { data: approvedRead } = useReadContract({
    abi: [
      "function isApprovedForAll(address owner, address operator) view returns (bool)"
    ],
    address: NFT_ADDRESS,
    functionName: "isApprovedForAll",
    args: [
      address ?? "0x0000000000000000000000000000000000000000",
      BAKE_NFT_STAKE,
    ],
    query: { enabled: Boolean(address && NFT_ADDRESS), refetchInterval: 5000 },
  });

  // accept / cancel
  const handleAccept = useCallback(
    async (item) => {
      const offerId = toOfferId(item);
      if (offerId === null) return toast.warn("Invalid offer id");
      if (!BRIBE_ADDRESS) return toast.warn("Bribe contract address not set");
      if (!NFT_ADDRESS) return toast.warn("NFT address missing");
      if (!BAKE_NFT_STAKE) return toast.warn("Stake contract address missing");
  
      try {
        // 1. Check current approval
        const isApproved = await publicClient.readContract({
          abi: [
            {
              name: "isApprovedForAll",
              type: "function",
              stateMutability: "view",
              inputs: [
                { name: "owner", type: "address" },
                { name: "operator", type: "address" },
              ],
              outputs: [{ name: "", type: "bool" }],
            },
          ],
          address: NFT_ADDRESS,
          functionName: "isApprovedForAll",
          args: [address, BAKE_NFT_STAKE],
        });
  
        // 2. If not approved → approve first
        if (!isApproved) {
          toast.info("Approving NFTs for staking…");
  
          const approvalTx = await writeBribe({
            abi: [
              {
                name: "setApprovalForAll",
                type: "function",
                stateMutability: "nonpayable",
                inputs: [
                  { name: "operator", type: "address" },
                  { name: "approved", type: "bool" },
                ],
                outputs: [],
              },
            ],
            address: NFT_ADDRESS,
            functionName: "setApprovalForAll",
            args: [BAKE_NFT_STAKE, true],
          });
  
          // wait for confirmation
          const approvalReceipt = await publicClient.waitForTransactionReceipt({
            hash: approvalTx,
          });
  
          if (!approvalReceipt?.status) {
            return toast.error("Approval failed. Cannot accept bribe.");
          }
  
          toast.success("Approval successful!");
        }
  
        // 3. Now call acceptOffer
        writeBribe({
          abi: BRIBE_ABI,
          address: BRIBE_ADDRESS,
          functionName: "acceptOffer",
          args: [offerId],
        });
  
      } catch (err) {
        console.error("❌ handleAccept error:", err);
        toast.error("Unable to start transaction");
      }
    },
    [writeBribe, address, publicClient]
  );
  
  

  const handleDecline = useCallback(
    (item) => {
      const offerId = toOfferId(item);
      if (offerId === null) return toast.warn("Invalid offer id");
      if (!BRIBE_ADDRESS) return toast.warn("Bribe contract address not set");
      console.log("▶️ cancelOffer", { offerId: offerId.toString(), BRIBE_ADDRESS });
      writeBribe({
        abi: BRIBE_ABI,
        address: BRIBE_ADDRESS,
        functionName: "cancelOffer",
        args: [offerId],
      });
    },
    [writeBribe]
  );

  // refresh after bribe tx confirms
  useEffect(() => {
    if (isBribeConfirmed && bribeReceipt) {
      loadBribes();
    }
  }, [isBribeConfirmed, bribeReceipt, loadBribes]);

  // surface errors
  useEffect(() => {
    if (isBribeWriteError) {
      console.error("❌ bribe write error:", bribeWriteError);
      toast.warn(`Bribe tx failed: ${bribeWriteError?.shortMessage || bribeWriteError?.message || "Unknown error"}`);
    }
  }, [isBribeWriteError, bribeWriteError]);

  useEffect(() => {
    if (isBribeConfirmError) {
      console.error("❌ bribe confirm error:", bribeReceipt);
      toast.warn("Transaction failed on-chain. Check the block explorer.");
    }
  }, [isBribeConfirmError, bribeReceipt]);

  // Vote flow (unchanged)
  const handleVoteConfirm = useCallback(() => {
    writeContract({
      abi: VOTING_ABI.abi,
      address: VOTING_ABI.address,
      functionName: "vote",
      args: [BigInt(0), BigInt(1), BigInt(1)],
    });
  }, [writeContract]);

  useEffect(() => {
    if (isWriteError || isConfirmError) {
      console.log("-------writeError----------", writeError);
      toast.warn("Error while creating proposal");
    }
  }, [isWriteError, isConfirmError, writeError]);

  useEffect(() => {
    if (!isConfirmed || !receipt) return;
    setAttentionModal(false);
    toast.info("Voted successfully");
  }, [isConfirmed, receipt]);

  // UI components (unchanged visuals)
  const VoteButton = ({ size = "bigDesktop" }) => {
    const sizes = {
      mobile: { classes: "!py-[2px] !px-2 !border-1", text: "text-[8px] xl:text-[20px]" },
      tablet: { classes: "!py-1 !px-12", text: "text-[12px]" },
      desktop: { classes: "!py-1 !px-8", text: "text-[14px]" },
      bigDesktop: {
        classes: scale <= 100 ? "!py-1 !px-12" : scale <= 125 ? "!py-1 !px-12" : "!py-1 !px-6",
        text: scale <= 100 ? "text-[16px]" : scale <= 125 ? "text-[12px]" : "text-[10px]",
      },
    };
    const { classes, text } = sizes[size];
    return (
      <Button
        onClick={() => {
          const choice = nftsCarousel?.[carouselActiveIndex]?.id;
          if (choice) setSelectedOption(choice);
          setVoteModalOpen(true);
        }}
        extraClasess={classes}
        rounded="rounded-[10px]"
        disabled={proposal?.end < Math.floor(Date.now() / 1000)}
        label={
          <span
            className={`relative z-10 ${text} flex justify-center items-center pt-[2px] xl:pt-0`}
            style={{
              color: "white",
              WebkitTextStroke: ".1px black",
              textShadow: `-.4px -.4px 0 black,.4px -.4px 0 black,-.4px .4px 0 black,.4px .4px 0 black`,
            }}
          >
            VOTE
          </span>
        }
      />
    );
  };

  const ManageBribesButton = ({ size = "bigDesktop" }) => {
    const sizes = {
      mobile: { classes: "!py-[2px] xl:!py-1 !px-2 xl:!px-12 !border-1 xl:!border-2", text: "text-[7px] xl:text-[20px]" },
      tablet: { classes: "!py-1 !px-12", text: "text-[10px]" },
      desktop: { classes: "!py-1 !px-6", text: "text-[14px]" },
      bigDesktop: { classes: "!py-1 !px-6", text: scale <= 100 ? "text-[16px]" : scale <= 125 ? "text-[12px]" : "text-[10px]" },
    };
    const { classes, text } = sizes[size];
    return (
      <Button
        onClick={() => setBribeModal(true)}
        extraClasess={classes}
        disabled={proposal?.end < Math.floor(Date.now() / 1000)}
        rounded="rounded-[10px]"
        label={
          <span
            className={`relative z-10 ${text} flex justify-center items-center pt-[2px]`}
            style={{
              color: "white",
              WebkitTextStroke: ".1px black",
              textShadow: `-.4px -.4px 0 black,.4px -.4px 0 black,-.4px .4px 0 black,.4px .4px 0 black`,
            }}
          >
            MANAGE BRIBES
          </span>
        }
      />
    );
  };

  const UserGrid = ({ size = "bigDesktop" }) => {
    const navigate = useNavigate();
    const sizes = {
      mobile: {
        grid: "grid-cols-3 gap-2",
        maxHeight: "max-h-[48vw]",
        padding: "py-3 xl:py-6 pr-1 mt-0 xl:mt-4 px-6",
        text: "!text-[6px] xl:!text-[12px] px-[2px] xl:px-0",
        imageSize: windowSize?.width < 620 ? "37px 37px" : "70px 70px",
        cardSize: { height: "h-[12vw] sm:h-20", width: "w-[12vw] sm:w-20" },
      },
      tablet: { grid: "grid-cols-4 xl:grid-cols-4 gap-2", maxHeight: "max-h-[50vw]", padding: "pr-1  py-6 px-6", text: "!text-[8px]", imageSize: "40px 40px", cardSize: { height: "h-13", width: "w-13" } },
      desktop: { grid: "grid-cols-4 gap-4", maxHeight: "max-h-[48vw]", padding: "pr-1 mt-0 p-4", text: "!text-[12px]", imageSize: "50px 50px", cardSize: { height: "h-18", width: "w-18" } },
      bigDesktop: {
        grid: scale <= 100 ? "grid-cols-3 xl:grid-cols-4 gap-4" : "grid-cols-3 xl:grid-cols-4 gap-2",
        maxHeight: scale <= 100 ? "max-h-96" : scale <= 125 ? "max-h-[45vh]" : "max-h-[40vh]",
        padding: scale <= 100 ? "pr-1 mt-0 py-6 px-6" : scale <= 125 ? "pr-1  py-4 px-4" : "pr-1 py-2 px-2",
        text: scale <= 100 ? "!text-[12px]" : scale <= 125 ? "!text-[8px]" : "!text-[6px]",
        imageSize: scale <= 100 ? "50px 50px" : scale <= 125 ? "40px 40px" : "30px 30px",
        cardSize: scale <= 100 ? { height: "h-16", width: "w-16" } : scale <= 125 ? { height: "h-12", width: "w-12" } : { height: "h-10", width: "w-10" },
      },
    };

    const { grid: gridClass, maxHeight, padding, text, imageSize, cardSize } = sizes[size];

    return (
      <div
        className={`grid ${gridClass} overflow-y-auto custom-scrollbar2 overflow-x-hidden ${maxHeight} ${padding}`}
        style={{ boxShadow: "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.7), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.7)" }}
      >

        {users.map((user, idx) => (
          <div
            key={idx}
            onClick={() => {
              const nowSec = Math.floor(Date.now() / 1000);
              const ended = Number(proposal?.end || 0) > nowSec;
            
              if (ended && (user.address.toLowerCase()) !== address.toLowerCase()) {
                // store exactly what you asked for
                localStorage.setItem("selectedBribeUser", JSON.stringify(user.address));
                navigate("/manage-bribes");
              } else {
                navigate("/bribes");
              }
            }}
            className="cursor-pointer hover:scale-[1.05] transition-transform duration-200"
          >
            <UserDetailCard
              title={user?.name || (user?.address ? `${user.address.slice(0, 6)}…${user.address.slice(-4)}` : "Name")}
              description={user?.status}
              rounded="!rounded-[10px]"
              gradientWidth="w-fit"
              bgColor="bg-[#F2F2C7]"
              noWidth
              imageBgColor="bg-[#3D94F4]"
              gradientBorder="p-[2px]"
              textColor={`${text} text-[#5841D8]`}
              extraclasses="flex flex-col justify-center items-center py-1 xl:py-2 !px-2 xl:!px-6"
              height={cardSize.height}
              width={cardSize.width}
              imageSize={imageSize}
              bgImage={grid}
              image={user?.avatar?.imageUrl || userImg}
            />
          </div>
        ))}
      </div>
    );
  };

  const MainContent = ({ size = "bigDesktop" }) => {
    const sizes = {
      mobile: { container: "pl-30 pt-1 relative gap-20 px-10", card: "min-h-[60vw] rounded-[20px] ", header: "h-12 rounded-t-[20px] text-[10px] px-4", info: "" },
      tablet: { container: "pl-30 gap-20 pt-4 relative", card: "min-h-[50vw] rounded-[50px]", header: "h-20 rounded-t-[50px] text-[24px]", info: "p-[3px] " },
      desktop: { container: "pl-45 pt-16 relative", card: "min-h-[50vh] rounded-[50px]", header: ` rounded-t-[50px]  text-[16px] h-22`, info: "p-[2px]" },
      bigDesktop: {
        container: "pl-60 pt-10 relative",
        card: `min-h-[50vh] rounded-[50px] ${scale <= 100 ? "" : scale <= 125 ? "" : "xl:rounded-[35px]"}`,
        header: ` rounded-t-[50px]  ${scale <= 100 ? "xl:text-[18px] xl:h-24" : scale <= 125 ? "xl:text-[18px] xl:h-20" : "xl:text-[20px] xl:h-14 xl:rounded-[35px]"}`,
        info: "p-[0px]",
      },
    };

    const { container, card, header, info } = sizes[size];

    return (
      <div className={`w-full grid grid-cols-2 absolute left-1/2 -translate-x-1/2 top-20 sm:top-44 ${container} ${scale <= 100 ? "xl:absolute xl:top-55 " : scale <= 125 ? "xl:absolute xl:top-34 " : "xl:absolute xl:top-25 "}`}>
        <div className={`flex flex-col justify-center col-span-1 `}>
          <Carousel nfts={nftsCarousel} activeIndex={carouselActiveIndex} onIndexChange={setCarouselActiveIndex} scale={scale} windowSize={windowSize} votesById={votesById} />
          <div className="flex justify-center">
            <VoteButton size={size} />
          </div>
        </div>

        <TimerDisplay end={proposal?.end} label={`Phase ${(proposal?.phase ?? livePhase?.index ?? 1)} remaining time`} scale={scale} />

        <div className="col-span-1 w-full">
          <div
            className={`relative z-10 w-full max-w-[250px] sm:max-w-[340px] lg:max-w-[420px] ${scale <= 100 ? "xl:max-w-[420px]" : scale <= 125 ? "xl:max-w-[350px]" : "xl:max-w-[280px] xl:!rounded-[35px]"} p-[6px] !rounded-[20px] sm:!rounded-[50px] gradient-border`}
          >
            <div
              className={`w-full bg-black h-[68vw] sm:h-[70vw] lg:h-[54vw] ${scale <= 100 ? "xl:h-[65vh]" : scale <= 125 ? "xl:h-[70vh]" : "xl:h-[66vh]"} relative ${card} overflow-hidden pb-2 xl:pb-6`}
              style={{ boxShadow: "4px 4px 10px rgba(0, 0, 0, .5)" }}
            >
              <div className="absolute inset-0 z-0" style={{ background: "radial-gradient(ellipse 100% 95% at top center, #bee5ff, #9CA3AF, #111827)" }} />

              <div className={`relative z-10 w-full h-full`}>
                <div
                  className={`w-full ${header} bg-center bg-cover flex justify-center items-center bg-[#3D94F4] relative`}
                  style={{
                    backgroundImage: `url(${grid})`,
                    backgroundSize: "250% 400%",
                    boxShadow: "inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5), inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset -4px 0px 4px -2px rgba(0, 0, 0, 0.5)",
                  }}
                >
                  <h3
                    className={`relative z-10 font-bold text-[11px] sm:text-[13px] lg:text-[18px] ${scale <= 100 ? "xl:text-[20px]" : scale <= 125 ? "xl:text-[16px]" : "xl:text-[12px]"} `}
                    style={{ color: "white", WebkitTextStroke: ".4px black", textShadow: `-.4px -.4px 0 black,.4px -.4px 0 black,-.4px .4px 0 black,.4px .4px 0 black` }}
                  >
                    CHOOSE PLAYER FOR BRIBING
                  </h3>
                  <span
                    className={`${info} rounded-full xl:ml-3 xl:mr-0 bg-red-500 text-white font-bold cursor-pointer absolute right-5 sm:right-10 top-4 ${scale <= 100 ? "xl:right-9" : scale <= 125 ? "xl:right-8" : "xl:right-7"}`}
                    onClick={() => setInfoModal(true)}
                  >
                    <IoMdInformation
                      size={scale <= 100 ? 22 : scale <= 125 ? 20 : 14}
                      className={`text-white font-extrabold lg:w-6 lg:h-6 ${scale <= 100 ? "xl:w-6 xl:h-6" : scale <= 125 ? "xl:w-6 xl:h-6" : "xl:w-4 xl:h-4"}`}
                    />
                  </span>
                </div>

                <UserGrid size={size} />

                <div className="flex justify-center mt-3 lg:mt-6 xl:mt-6">
                  <ManageBribesButton size={size} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getContent = () => {
    if (windowSize?.width < 640) return <MainContent size="mobile" />;
    if (windowSize?.width < 1024) return <MainContent size="tablet" />;
    if (windowSize?.width < 1280) return <MainContent size="desktop" />;
    return <MainContent size="bigDesktop" />;
  };

  return (
    <BackGround2>
      <div className="bg-black/50 min-h-[100vw] xl:min-h-screen ">
        <div className={`absolute ${scale <= 125 ? "xl:-top-12" : "top-0 xl:-top-12"} left-0 w-full`}>
          <Header />
        </div>

        {getContent()}

        <Modal
          onClose={() => setInfoModal(false)}
          isOpen={infoModal}
          children={
            <div className="relative z-10 w-full h-full bg-blue-100 rounded-[30px] sm:rounded-[50px]">
              <div
                className={`w-full h-10 sm:h-14 lg:h-20 ${scale <= 100 ? "xl:h-20" : scale <= 125 ? "xl:h-20" : "xl:h-16"} bg-center bg-cover flex justify-center items-center rounded-t-[25px] lg:!rounded-t-[40px] xl:!rounded-t-[50px] bg-[#3D94F4] `}
                style={{ backgroundImage: `url(${grid})`, boxShadow: "inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5), inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset -4px 0px 4px -2px rgba(0, 0, 0, 0.5)" }}
              >
                <span className={` z-10 rounded-full mr-3 xl:ml-3 xl:mr-0 bg-red-500 text-white font-bold cursor-pointer `}>
                  <IoMdInformation
                    size={scale <= 100 ? 22 : scale <= 125 ? 24 : 14}
                    className={` cursor-pointer text-white font-extrabold lg:w-6 lg:h-6  ${scale <= 100 ? "xl:w-6 xl:h-6" : scale <= 125 ? "xl:w-6 xl:h-6" : "xl:w-4 xl:h-4"}`}
                  />
                </span>
                <h3
                  className={`"relative z-10 px-2 font-bold text-[10px] sm:text-[18px] relative ${scale <= 100 ? "xl:text-[19px]" : scale <= 125 ? "xl:text-[16px]" : "xl:text-[11px]"} `}
                  style={{ color: "white", WebkitTextStroke: ".4px black", textShadow: `-.4px -.4px 0 black,.4px -.4px 0 black,-.4px .4px 0 black,.4px .4px 0 black` }}
                >
                  WHAT IS BRIBING ?
                </h3>
              </div>

              <div
                className={`px-6 py-4 text-[6px] sm:text-[12px] lg:text-[13px] text-gray-800 leading-relaxed w-full h-full ${scale <= 100 ? "xl:text-[12px] " : scale <= 125 ? "xl:text-[10px] " : "xl:text-[8px] "} `}
                style={{ boxShadow: "inset 0px 0px 0px 0px rgba(0, 0, 0, 0.7), inset 0px 6px 6px -2px rgba(0, 0, 0, 0.7)" }}
              >
                <p className="mb-4">
                  <strong>Bribing</strong> is when one player pays another player to influence their in-game decisions.
                  There are two types of bribes:
                </p>
                <p className="font-semibold">1. Corruption Bribe</p>
                <p className="ml-4 mb-2">
                  – "I pay you, I own your NFTs (for now)."
                  <br />• Player A gives money to Player B.
                  <br />• In return, Player A gets to fully control some of Player B's NFTs for the rest of Phase 1 and all of Phase 2.
                  <br />• Player B loses all control over those NFTs during that time.
                </p>
                <p className="font-semibold">2. Voting-Direction Bribe</p>
                <p className="ml-4 mb-4">
                  – "I pay you, you vote how I say."
                  <br />• Player A gives money to Player B.
                  <br />• In return, Player B must lock a specific number of their NFTs into the voting choices Player A decides.
                  <br />• Player A does not gain control of the NFTs beyond that vote—just influence over how they are used in Phase 1.
                </p>
                <p>
                  <strong>Simply put:</strong> Corruption Bribes give control, Voting-Direction Bribes only influence voting.
                </p>
              </div>
            </div>
          }
        />

        <NotificationModal
          tab="MY BRIBES"
          tab2="INCOMING BRIBES"
          setActiveTab={setActiveTab}
          open={bribeModal}
          setModal={setBribeModal}
          activeTab={activeTab}
          notifications={
            <>
              {loadingBribes && <div className="text-white/70 text-xs px-2 pb-2">Loading bribes…</div>}

              {(activeTab === "MY BRIBES" ? myBribes : incomingBribes).map((offer, idx) => (
                <Bribes
                  key={`${offer?.offerId ?? idx}-${idx}`}
                  index={idx}
                  windowSize={windowSize}
                  scale={scale}
                  item={offer}
                  wallet={address}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                />
              ))}

              {!loadingBribes && (activeTab === "MY BRIBES" ? myBribes : incomingBribes).length === 0 && (
                <div className="text-white/60 text-xs px-2 pb-2">No bribes in the current phase.</div>
              )}
            </>
          }
        />

        <AttentionPopOut
          isOpen={attentionModal}
          onClose={() => setAttentionModal(false)}
          options={[
            livePhase?.option1 ? { id: 1, title: livePhase.option1, image: livePhase?.option1Image } : null,
            livePhase?.option2 ? { id: 2, title: livePhase.option2, image: livePhase?.option2Image } : null,
            livePhase?.option3 ? { id: 3, title: livePhase.option3, image: livePhase?.option3Image } : null,
            livePhase?.option4 ? { id: 4, title: livePhase.option4, image: livePhase?.option4Image } : null,
          ].filter(Boolean)}
          selectedOption={selectedOption}
          onSelectOption={(optId) => setSelectedOption(optId)}
          onConfirm={() =>
            writeContract({
              abi: VOTING_ABI.abi,
              address: VOTING_ABI.address,
              functionName: "vote",
              args: [BigInt(0), BigInt(1), BigInt(1)],
            })
          }
        />

        <VoteModal
          open={voteModalOpen}
          onClose={() => setVoteModalOpen(false)}
          pid={pidFromChain ?? livePhase?.index}
          choiceId={selectedOption ?? nftsCarousel?.[carouselActiveIndex]?.id ?? 1}
          nftAddress={NFT_ADDRESS}
        />
      </div>
    </BackGround2>
  );
}
