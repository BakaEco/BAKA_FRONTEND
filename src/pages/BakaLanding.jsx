import Header from "../components/Header";
import BackGround2 from "../components/Background2";
import StatusCard from "../components/StatusCard";
import episode1 from "../assets/images/episode1.png";
import episode2 from "../assets/images/episode2.png";
import circle from "../assets/images/circleImage.png";
import EpisodeCard from "../components/EpisodeCard";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import PhaseComponent from "../components/PhaseComponent";
import api from "../lib/api";
import useDisplayScaling from "../hooks/useDisplayScale";
import { useReadContract } from "wagmi";
import VOTING_ABI from "../ABI/votingContract.json";
import { getProfile } from "../lib/profile";
import { useNavigate } from "react-router-dom";

const VOTING_ADDRESS = VOTING_ABI.address;
const VOTING = VOTING_ABI.abi;

const Marquee = ({ className = "", phase }) => (
  <div
    className={`marquee bg-blue-950/20 text-white border-t-1 border-b-1 border-t-white border-b-yellow-400 font-pixy font-medium tracking-widest ${className}`}
  >
    <div className="marquee-content">
      {Array(6)
        .fill(0)
        .map((_, i) => (
          <span key={i} className="px-1">
            ⭐⭐⭐ PHASE {phase} IS LIVE !!! GO VOTE AND PARTICIPATE !!! BAKA BAKA
            BAKA !!!
          </span>
        ))}
    </div>
  </div>
);

const CircleImage = ({ size, className = "", onClick }) => {
  const sizeMap = {
    "h-[30vw] w-[30vw]": "h-[7.3125rem] w-[7.3125rem]",
    "h-[31vw] w-[31vw]": "h-[13.125rem] w-[13.125rem]",
    "h-[300px] w-[300px]": "h-[18.75rem] w-[18.75rem]",
  };

  const convertedSize = sizeMap[size] || size;

  return (
    <button
      onClick={onClick}
      className={`p-[0.1875rem] !rounded-full gradient-border active:scale-95 transition-transform ${className}`}
      style={{ cursor: "pointer" }}
    >
      <div
        className={`${convertedSize} rounded-full bg-center bg-no-repeat bg-contain`}
        style={{
          backgroundImage: `url(${circle})`,
          backgroundSize: "100% 100%",
        }}
      />
    </button>
  );
};


function LayoutContent({ scale }) {
  const [livePhase, setLivePhase] = useState(null);
  const [loading, setLoading] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });
  const navigate = useNavigate();

  const [statusCardsData, setStatusCardsData] = useState([]);

  let { data: currentPhase } = useReadContract({
    abi: VOTING,
    address: VOTING_ADDRESS,
    functionName: "currentPhase",
    query: { refetchInterval: 10000 },
  });

  // ========= Same technique as BribesPage =========
  const createdUrlsRef = useRef(new Set());
  const mediaCache = useRef(new Map());

  const loadSafeMedia = useCallback(async (url, fallback) => {
    const key = url || fallback;
    if (!key) return null;

    // already cached?
    if (mediaCache.current.has(key)) return mediaCache.current.get(key);

    try {
      let src = key;

      // If it's already a blob, just use it
      if (!src.startsWith("blob:")) {
        // fetch the file and convert to local blob URL (prevents CORP NotSameOrigin)
        const res = await fetch(src, { credentials: "omit" });
        const blob = await res.blob();
        src = URL.createObjectURL(blob);
        createdUrlsRef.current.add(src);
      }

      mediaCache.current.set(key, src);
      return src;
    } catch (e) {
      // fallback to original
      return key;
    }
  }, []);

  // cleanup blob urls on unmount
  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
      createdUrlsRef.current.clear();
      mediaCache.current.clear();
    };
  }, []);

  // live phase
  useEffect(() => {
    let isMounted = true;

    const fetchLivePhase = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/phase/live");
        if (!isMounted) return;

        const phase = data?.phase || null;
        setLivePhase(phase);
        sessionStorage.setItem("livePhase", JSON.stringify(phase || null));
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLivePhase();

    return () => {
      isMounted = false;
    };
  }, []);

  // status cards (FIXED: safe image)
  useEffect(() => {
    let dead = false;

    (async () => {
      try {
        const { data } = await api.get("/submissions/status/cards", {
          params: { phase: 1, limit: 3 },
        });
        const items = data?.items || [];

        // build in parallel
        const mapped = await Promise.all(
          items.map(async (s, i) => {
            const prof = await getProfile(s?.createdByAddress);

            const fallbackImg = i % 2 === 0 ? episode1 : episode2;
            const safeImg = await loadSafeMedia(s?.imageUrl, fallbackImg);

            return {
              image: safeImg || fallbackImg,
              name: prof?.name || "User Nickname",
              status: prof?.status || "Status quo",
              storyHeading: "Story Fragment",
              description: s?.text || "",
            };
          })
        );

        if (!dead) setStatusCardsData(mapped);
      } catch (e) {
        console.error(e);
        if (!dead) setStatusCardsData([]);
      }
    })();

    return () => {
      dead = true;
    };
  }, [loadSafeMedia]);

  // resize
  useEffect(() => {
    let timeoutId = null;

    function handleResize() {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWindowSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      }, 100);
    }

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  const renderStatusCards = useCallback(
    () =>
      (statusCardsData || []).map((card, index) => (
        <StatusCard
          key={index}
          image={card.image}
          name={card.name}
          status={card.status}
          storyHeading={card.storyHeading}
          description={card.description}
        />
      )),
    [statusCardsData]
  );

  const responsiveValues = useMemo(() => {
    const width = windowSize.width;

    if (width < 640) {
      return {
        containerMargin: "ml-42 md:ml-32",
        gap: "gap-4",
        circleSize: "h-[33vw] w-[33vw]",
        circlePosition: "-top-1 -right-12",
        marqueeClass: "mt-6 py-2 text-xs",
        phaseMargin: "ml-10",
        cardGap: "gap-3",
      };
    } else if (width < 768) {
      return {
        containerMargin: "ml-24",
        gap: "gap-4",
        circleSize: "h-[33vw] w-[33vw]",
        circlePosition: "-top-2 -right-10",
        marqueeClass: "mt-8 py-2 text-sm",
        phaseMargin: "ml-8",
        cardGap: "gap-2",
      };
    } else if (width < 1280) {
      return {
        containerMargin: "ml-20",
        gap: "gap-8",
        circleSize: "h-[33vw] w-[33vw]",
        circlePosition: "-top-1 -right-23",
        marqueeClass: "mt-23 py-2 text-[18px]",
        phaseMargin: "ml-10",
        cardGap: "gap-5",
      };
    } else {
      return {
        containerMargin: scale <= 100 ? "ml-[16vw]" : scale <= 125 ? "ml-60" : "ml-48",
        gap: scale <= 100 ? "gap-12" : scale <= 125 ? "gap-8" : "gap-6",
        circleSize:
          scale <= 100 ? "h-[29vh] w-[29vh]" : scale <= 125 ? "h-[29vh] w-[29vh]" : "h-[32vh] w-[32vh]",
        circlePosition:
          scale <= 100 ? "-top-2 -right-23" : scale <= 125 ? "-top-2 -right-14" : "-top-2 -right-14",
        marqueeClass:
          scale <= 100 ? "mt-16 py-2 text-[14px]" : scale <= 125 ? "mt-10 py-2 text-[12px]" : "mt-12 py-1 text-[8px]",
        phaseMargin: "ml-20",
        cardGap: scale <= 100 ? "gap-4" : scale <= 125 ? "gap-3" : "gap-3",
      };
    }
  }, [windowSize.width, scale]);

  return (
    <>
      <div className={`flex justify-start pt-8 md:pt-12 xl:pt-16 ${responsiveValues.containerMargin}`}>
        <PhaseComponent phase={livePhase} loading={loading} scale={scale} />
        <div className={`flex flex-col ${responsiveValues.gap} ${responsiveValues.phaseMargin}`}>
          <EpisodeCard />
          <div className={`relative flex flex-col ${responsiveValues.cardGap}`}>
            {renderStatusCards()}
            <CircleImage size={responsiveValues.circleSize} className={`absolute ${responsiveValues.circlePosition}` } onClick={() => navigate("/submission")} />
          </div>
        </div>
      </div>

      <Marquee className={responsiveValues.marqueeClass} phase={currentPhase} />
    </>
  );
}

export default function BakaLanding() {
  const scale = useDisplayScaling() * 100;

  return (
    <BackGround2>
      <div className="w-full h-full relative">
        <div className="absolute inset-0">
          <div className={`absolute ${scale <= 125 ? "xl:top-0" : "top-0 xl:-top-12"} left-0 w-full`}>
            <Header />
          </div>

          <div
            className={`pt-[4rem] ${
              scale <= 100 ? "sm:pt-[13rem]" : scale <= 125 ? "sm:pt-[8rem]" : "pt-0 sm:pt-[9rem] xl:pt-[5rem]"
            }`}
          >
            <LayoutContent scale={scale} />
          </div>
        </div>
      </div>
    </BackGround2>
  );
}
