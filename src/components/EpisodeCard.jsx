// src/components/EpisodeCard.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import episodePlay from "../assets/images/episodePlay.png";
import grid from "../assets/images/grid.png";
import useDisplayScaling from "../hooks/useDisplayScale";
import api from "../lib/api"; // ✅ use the shared axios instance (proxy/baseURL handles CORS)

const TinyToast = ({ message, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] px-3 py-2 rounded-md bg-black/80 text-white text-xs shadow-lg">
      {message}
    </div>
  );
};

const EpisodeCard = ({ assetUrl }) => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [resolvedAsset, setResolvedAsset] = useState(null);
  const [question, setQuestion] = useState("");
  const [fullQuestion, setFullQuestion] = useState(""); // ✅ full text for tooltip
  const [disabled, setDisabled] = useState(false);
  const [toast, setToast] = useState(null);

  const displayScale = useDisplayScaling();
  const scale = displayScale * 100;


  useEffect(() => {
    function handleResize() {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // helper: trim question to N words
  const truncateWords = (txt = "", n = 10) => {
    const words = String(txt || "").trim().split(/\s+/);
    if (words.length <= n) return words.join(" ");
    return words.slice(0, n).join(" ") + "…";
  };

  // Load phase/live (prefer live, else lastPhase); fall back to prop or sessionStorage
  useEffect(() => {
    let cancelled = false;

    async function getPhase() {
      // If explicit assetUrl is passed, just use that and try sessionStorage for question
      if (assetUrl) {
        if (!cancelled) {
          setResolvedAsset(assetUrl);
          try {
            const raw = sessionStorage.getItem("livePhase");
            const live = raw ? JSON.parse(raw) : null;
            const full = live?.question || "";
            const q = truncateWords(full);
            setFullQuestion(full);
            setQuestion(q);
          } catch {
            setFullQuestion("");
            setQuestion("");
          }
          setDisabled(false);
        }
        return;
      }

      // Otherwise fetch from API using shared axios instance to avoid CORS problems in dev
      try {
        const { data } = await api.get("/phase/live", {
          // If you truly must hit a different origin during dev, ensure your dev server proxy is set
          // and your backend enables CORS. The shared `api` instance should already proxy same-origin.
          withCredentials: false,
        });

        const live = null;
        const last = data?.lastPhase;

        // prefer live
        const chosen = live || last;

        if (!cancelled) {
          if (!chosen) {
            setDisabled(true);
            setResolvedAsset(null);
            setFullQuestion("");
            setQuestion("");
            setToast("No phase found");
            return;
          }

          // Persist minimal info for any other component that reads from sessionStorage
          try {
            sessionStorage.setItem(
              "livePhase",
              JSON.stringify({ asset: chosen.asset, question: chosen.question })
            );
          } catch {}

          setResolvedAsset(chosen.asset || null);
          const full = chosen.question || "";
          setFullQuestion(full);
          setQuestion(truncateWords(full));
          setDisabled(false);
        }
      } catch (err) {
        if (!cancelled) {
          setDisabled(true);
          setResolvedAsset(null);
          setFullQuestion("");
          setQuestion("");
          setToast("Unable to load phase");
          // Optional: fallback to whatever was in sessionStorage previously
          try {
            const raw = sessionStorage.getItem("livePhase");
            const prev = raw ? JSON.parse(raw) : null;
            if (prev?.asset) {
              setResolvedAsset(prev.asset);
              const full = prev.question || "";
              setFullQuestion(full);
              setQuestion(truncateWords(full));
              setDisabled(false);
            }
          } catch {}
        }
      }
    }

    getPhase();
    return () => {
      cancelled = true;
    };
  }, [assetUrl]);

  const { isVideo, isImage } = useMemo(() => {
    const src = (resolvedAsset || "").toLowerCase();
    const videoRegex = /\.(mp4|webm|ogg|mov|m3u8)(\?.*)?$/i;
    const imageRegex = /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i;
    return {
      isVideo:
        videoRegex.test(src) ||
        (!imageRegex.test(src) && src.startsWith("http")),
      isImage: imageRegex.test(src),
    };
  }, [resolvedAsset]);

  const PlayButton = ({ size = "md", disabled: isDisabled }) => (
    <div
      className={`rounded-full bg-black/60 flex items-center justify-center shadow-lg ${
        size === "sm" ? "w-6 h-6" : "w-10 h-10"
      } ${isDisabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
      onClick={() => {
        if (!isDisabled) setIsOpen(true);
      }}
      role="button"
      aria-label={isDisabled ? "No episode available" : "Play Episode"}
      aria-disabled={isDisabled}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size === "sm" ? "16" : "34"}
        height={size === "sm" ? "14" : "24"}
        viewBox="0 0 45 64"
        fill="none"
      >
        <g filter="url(#filter0_d_1149_34929)">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M11.9893 7.67829C11.9895 7.67838 11.9887 7.68059 11.9865 7.68463L11.9893 7.67829ZM11.9695 8.7224V46.7105L39.7492 27.8131C39.7543 27.7854 39.7576 27.7525 39.7576 27.7164C39.7576 27.6804 39.7543 27.6475 39.7492 27.6198L11.9695 8.7224ZM39.8765 27.7265L39.8754 27.7273L39.8765 27.7265ZM11.9893 47.7546C11.9892 47.7547 11.988 47.7526 11.9864 47.7481L11.9893 47.7546ZM7.40966 1.27231C9.59885 -0.194032 12.5896 -0.419805 15.1192 1.30098L44.36 21.1923C46.7303 22.8047 47.6971 25.4292 47.6971 27.7164C47.6971 30.0037 46.7303 32.6282 44.36 34.2406L15.1192 54.1319C12.5896 55.8527 9.59885 55.6269 7.40966 54.1606C5.29482 52.744 4.03003 50.2931 4.03003 47.6077V7.82516C4.03003 5.13982 5.29482 2.68884 7.40966 1.27231Z"
            fill="white"
          />
        </g>
        <defs>
          <filter
            id="filter0_d_1149_34929"
            x="0.0300293"
            y="0.090332"
            width="51.667"
            height="63.2524"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset dy="4" />
            <feGaussianBlur stdDeviation="2" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
            />
            <feBlend
              mode="normal"
              in2="BackgroundImageFix"
              result="effect1_dropShadow_1149_34929"
            />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="effect1_dropShadow_1149_34929"
              result="shape"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );

  const CardContent = useCallback(
    ({
      textSize,
      headingSize,
      containerWidth,
      imageWidth,
      imageHeight,
      playButtonSize,
      padding,
      questionWidth,
    }) => (
      <div
        className={`flex xl:max-w-[40vw] mx-auto h-[20vw] lg:h-[25vw] ${
          scale <= 100 ? "xl:h-[23vh]" : scale <= 125 ? "xl:h-[24vh]" : "xl:h-[23vh]"
        } rounded-[20px] shadow-xl relative ${
          disabled ? "opacity-60 pointer-events-none" : ""
        }`}
        style={{
          width: containerWidth,
          background: "linear-gradient(to bottom, white 10%, #8E8689 95%)",
        }}
      >
        <div className={`w-1/2 ${padding} flex flex-col justify-center rounded-l-[20px]`}>
          <h2
            className="text-transparent bg-clip-text font-extrabold leading-tight"
            style={{
              fontSize: headingSize,
              backgroundImage: "linear-gradient(to bottom, #4483FF 31%, #294F99 86%)",
            }}
          >
            Last <br /> Episode
          </h2>
          <div
            className="pt-3 relative group"
            style={{ fontSize: textSize, width: questionWidth }}
          >
            {/* Truncated/short text (already processed by truncateWords) */}
            <p className="block leading-tight break-words">
              {question || (disabled ? "No phase found" : "")}
            </p>

            {/* Tooltip with FULL message, on hover (for pointer devices) */}
            {fullQuestion && (
              <div
                className="hidden group-hover:block absolute bg-black text-white text-[10px] px-2 py-1 rounded-md shadow-lg z-50"
                style={{
                  top: "100%",
                  left: 0,
                  whiteSpace: "normal",
                  width: "max-content",
                  maxWidth: "250px",
                }}
              >
                {fullQuestion}
              </div>
            )}
          </div>
        </div>

        <div className="absolute right-0 -top-[2px]" style={{ width: imageWidth }}>
          <div
            className={`${
              windowSize?.width < 640
                ? "custom-border-mobile"
                : windowSize?.width < 1280
                ? "custom-border-tab"
                : ` custom-border ${
                    scale <= 100
                      ? "xl:!pl-4 xl:!pr-2 xl:!py-2"
                      : scale <= 125
                      ? "xl:!pl-4 xl:!pr-2 xl:!py-2"
                      : "xl:!pl-2.5 xl:!pr-1.5 xl:!py-1.5"
                  }`
            } rounded-r-[20px] custom-clip relative z-0`}
          >
            <div
              className="bg-[#3967e6] rounded-r-[17px] custom-clip relative z-10 overflow-hidden"
              style={{
                height: imageHeight,
                boxShadow: "inset 0 4px 12px rgba(0, 0, 0, 0.8)",
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none z-0"
                style={{
                  backgroundImage: `url(${grid})`,
                  backgroundPosition: "bottom",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "200% 200%",
                  opacity: 0.3,
                }}
              />
              <img
                src={episodePlay}
                alt="Episode"
                className="relative z-10 object-contain w-full"
                style={{ height: imageHeight }}
              />
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <PlayButton size={playButtonSize} disabled={disabled || !resolvedAsset} />
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    [scale, windowSize?.width, question, fullQuestion, disabled, resolvedAsset]
  );

  const getCardVariant = useCallback(() => {
    if (windowSize?.width < 640) {
      return (
        <CardContent
          textSize="6px"
          headingSize="10px"
          containerWidth="36vh"
          imageWidth="28vh"
          imageHeight="5.3rem"
          playButtonSize="sm"
          padding="p-2 px-4"
          questionWidth="8rem"
        />
      );
    } else if (windowSize?.width < 1024) {
      return (
        <CardContent
          textSize="12px"
          headingSize="24px"
          containerWidth="50vh"
          imageWidth="30vh"
          imageHeight="20vw"
          playButtonSize="md"
          padding="p-8"
          questionWidth="13rem"
        />
      );
    } else if (windowSize?.width < 1280) {
      return (
        <CardContent
          textSize="12px"
          headingSize="30px"
          containerWidth="50vh"
          imageWidth="41vh"
          imageHeight="25vw"
          playButtonSize="md"
          padding="p-8"
          questionWidth="13rem"
        />
      );
    } else {
      return (
        <CardContent
          textSize="14px"
          headingSize={scale < 150 ? "28px" : "20px"}
          containerWidth="45vw"
          imageWidth="31vw"
          imageHeight={scale <= 100 ? "22.5vh" : scale <= 125 ? "23vh" : "22vh"}
          playButtonSize="md"
          padding="p-8"
          questionWidth="13rem"
        />
      );
    }
  }, [windowSize?.width, scale, CardContent]);

  return (
    <>
      {getCardVariant()}
      {isOpen && resolvedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 bg-opacity-80">
          <div className="relative w-[80vw] max-w-5xl rounded-lg overflow-hidden">
            <button
              className="absolute top-3 right-3 text-white text-2xl z-50"
              onClick={() => setIsOpen(false)}
              aria-label="Close"
            >
              ✕
            </button>
            {isVideo ? (
              <video
                src={resolvedAsset}
                controls
                autoPlay
                playsInline
                muted
                preload="metadata"
                className="w-full h-auto"
                onEnded={() => setIsOpen(false)}
                crossOrigin="anonymous"
                onError={() => setToast("Media failed to load")}
              />
            ) : isImage ? (
              <img
                src={resolvedAsset}
                alt="Episode"
                className="w-full h-auto"
                onError={() => setToast("Image failed to load")}
              />
            ) : (
              <div className="bg-black text-white p-6">Unsupported media.</div>
            )}
          </div>
        </div>
      )}

      {toast && <TinyToast message={toast} onClose={() => setToast(null)} />}
    </>
  );
};

export default EpisodeCard;
