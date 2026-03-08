// src/components/Carousel.jsx
import { motion } from "framer-motion";
import {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
  memo,
} from "react";
import CountDiv from "./CountDiv";
import count from "../assets/images/count.png";
import useDisplayScaling from "../hooks/useDisplayScale";
import { FaTimes } from "react-icons/fa";

function Carousel({
  nfts,
  activeIndex: externalActiveIndex,
  onIndexChange,
  scale: scaleProp,
  windowSize: windowSizeProp,
  votesById = {},
}) {
  const activeIndexRef = useRef(
    externalActiveIndex !== undefined ? externalActiveIndex : 1
  );
  const [internalActiveIndex, setInternalActiveIndex] = useState(1);

  const activeIndex =
    externalActiveIndex !== undefined
      ? externalActiveIndex
      : internalActiveIndex;
  const setActiveIndex = onIndexChange || setInternalActiveIndex;

  const prevNftsRef = useRef(nfts);
  const [isDragging, setIsDragging] = useState(false);
  const carouselRef = useRef(null);

  // internal scaling / size; can be overridden by props
  const displayScale = useDisplayScaling();
  const [internalScale, setInternalScale] = useState(displayScale * 100);
  useEffect(() => setInternalScale(displayScale * 100), [displayScale]);
  const scale = scaleProp ?? internalScale;

  const [internalWindowSize, setInternalWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });
  const windowSize = windowSizeProp ?? internalWindowSize;

  useEffect(() => {
    if (windowSizeProp) return; // parent controls it
    function handleResize() {
      setInternalWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [windowSizeProp]);

  if (nfts !== prevNftsRef.current) {
    prevNftsRef.current = nfts;
  }

  // restore index
  useEffect(() => {
    const savedIndex = sessionStorage.getItem("carouselActiveIndex");
    if (savedIndex && externalActiveIndex === undefined) {
      const index = Math.min(Number(savedIndex), nfts.length - 1);
      activeIndexRef.current = index;
      setActiveIndex(index);
    }
  }, [nfts.length, externalActiveIndex, setActiveIndex]);

  // persist index
  useEffect(() => {
    if (externalActiveIndex === undefined) {
      sessionStorage.setItem("carouselActiveIndex", String(activeIndex));
    }
    activeIndexRef.current = activeIndex;
  }, [activeIndex, externalActiveIndex]);

  const total = nfts.length || 1;

  const handleSwipe = useCallback(
    (dir) => {
      if (!total) return;
      if (dir === "up") setActiveIndex((p) => (p + 1) % total);
      else if (dir === "down") setActiveIndex((p) => (p - 1 + total) % total);
    },
    [total, setActiveIndex]
  );

  const handleDragStart = useCallback(() => setIsDragging(true), []);
  const handleDragEnd = useCallback(
    (_, info) => {
      setIsDragging(false);
      const swipeThreshold = 80;
      const velocityThreshold = 300;
      if (
        Math.abs(info.offset.y) > swipeThreshold ||
        Math.abs(info.velocity.y) > velocityThreshold
      ) {
        if (
          info.offset.y < -swipeThreshold ||
          info.velocity.y < -velocityThreshold
        )
          handleSwipe("up");
        else if (
          info.offset.y > swipeThreshold ||
          info.velocity.y > velocityThreshold
        )
          handleSwipe("down");
      }
    },
    [handleSwipe]
  );

  // touch support
  const touchStartY = useRef(0);
  const touchCurrentY = useRef(0);
  const isSwiping = useRef(false);

  const handleTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
    touchCurrentY.current = e.touches[0].clientY;
    isSwiping.current = true;
  }, []);
  const handleTouchMove = useCallback((e) => {
    if (!isSwiping.current) return;
    touchCurrentY.current = e.touches[0].clientY;
    const swipeDistance = touchStartY.current - touchCurrentY.current;
    if (Math.abs(swipeDistance) > 10) e.preventDefault();
  }, []);
  const handleTouchEnd = useCallback(() => {
    if (!isSwiping.current) return;
    const swipeDistance = touchStartY.current - touchCurrentY.current;
    const minSwipeDistance = 50;
    if (Math.abs(swipeDistance) > minSwipeDistance) {
      if (swipeDistance > 0) handleSwipe("up");
      else handleSwipe("down");
    }
    isSwiping.current = false;
  }, [handleSwipe]);

  const getPosition = useCallback(
    (i) => {
      if (i === activeIndex) return "center";
      if ((i + 1) % total === activeIndex) return "top";
      if ((i - 1 + total) % total === activeIndex) return "bottom";
      return "hidden";
    },
    [activeIndex, total]
  );

  // ===== Video overlay state =====
  const [showVideo, setShowVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);
  const videoRef = useRef(null);

  const safePlay = (el) => {
    if (!el) return;
    const p = el.play();
    if (p && typeof p.then === "function") {
      p.catch((err) => {
        // Ignore AbortError / NotAllowedError to avoid noisy console
        if (
          err?.name !== "AbortError" &&
          err?.name !== "NotAllowedError" &&
          err?.name !== "NotSupportedError"
        ) {
          console.warn("Video play error:", err);
        }
      });
    }
  };

  const handleImageClick = (url) => {
    if (!url) return;
    setVideoUrl(url);
    setShowVideo(true);
  };

  // when overlay is shown + url set -> start playback
  useEffect(() => {
    if (!showVideo || !videoUrl) return;
    const el = videoRef.current;
    if (!el) return;

    const onLoaded = () => safePlay(el);
    el.addEventListener("loadeddata", onLoaded);

    // if already ready
    if (el.readyState >= 2) {
      safePlay(el);
    }

    return () => {
      el.removeEventListener("loadeddata", onLoaded);
    };
  }, [showVideo, videoUrl]);

  // prevent carousel drag while video open
  const interactionsBlocked = showVideo;

  const CarouselItem = useCallback(
    ({ nft, i, isSmall }) => {
      const position = getPosition(i);
      const isActive = position === "center";

      const cardStyles =
        {
          center: {
            y: 0,
            x: isSmall ? 10 : 20,
            scale: 1,
            opacity: 1,
            zIndex: 30,
          },
          top: {
            y: isSmall
              ? -50
              : windowSize.width < 1024
              ? -40
              : windowSize?.width < 1280
              ? -80
              : scale <= 100
              ? -90
              : scale <= 125
              ? -70
              : -40,
            x: isSmall ? -10 : -50,
            scale: 0.9,
            opacity: 0.5,
            zIndex: 10,
          },
          bottom: {
            y: isSmall ? 40 : 80,
            x: isSmall ? -10 : -50,
            scale: 0.9,
            opacity: 0.5,
            zIndex: 10,
          },
          hidden: { y: 1000, scale: 0.8, opacity: 0, zIndex: 0 },
        }[position] || { y: 0, scale: 1, opacity: 1, zIndex: 1 };

      const borderClass = isSmall
        ? "relative z-10 w-59 max-w-4xl p-[2px] !rounded-xl gradient-border"
        : ` relative z-10 w-full max-w-4xl sm:p-[3px] lg:p-[3px] sm:!rounded-xl lg:!rounded-2xl gradient-border ${
            scale <= 100
              ? "  xl:p-[6px] xl:!rounded-4xl "
              : scale <= 125
              ? " xl:p-[4px] xl:!rounded-4xl "
              : " xl:p-[3px] xl:!rounded-4xl "
          }`;

      const contentClass = isSmall
        ? "w-58 h-full rounded-xl bg-[#4483ff] p-1 relative overflow-hidden"
        : "w-full h-full rounded-xl lg:rounded-2xl xl:rounded-4xl bg-[#4483ff] p-3 relative overflow-hidden";

      const imageClass = isSmall
        ? "!w-[100px] h-16 bg-white rounded-xl bg-cover bg-center bg-no-repeat ml-1 cursor-pointer"
        : ` sm:w-[140px] sm:h-22 lg:w-[180px] lg:h-28 bg-white lg:rounded-2xl sm:rounded-xl bg-cover bg-center bg-no-repeat cursor-pointer ${
            scale <= 100
              ? "xl:w-[220px] xl:h-32 xl:rounded-3xl"
              : scale <= 125
              ? "xl:w-[200px] xl:h-28 bg-white xl:rounded-3xl "
              : "xl:w-[140px] xl:h-22 xl:bg-white xl:rounded-3xl "
          }`;

      const descriptionClass = isSmall
        ? "text-blue-100 text-[4px] mt-2"
        : `  mt-2 text-blue-100 sm:text-[6px] lg:text-[6px] ${
            scale <= 100 ? " xl:text-[10px]" : scale <= 125 ? " xl:text-[8px] " : "xl:text-[6px]"
          }`;

      const countDivProps = isSmall
        ? {
            width: " w-3 sm:w-4",
            height: " h-3 sm:h-4",
            extraClasses: "!py-0.5 !min-w-4 !text-[6px] !px-0.5",
            rounded: "rounded-[4px]",
            bgImageSize: windowSize.width < 620 ? "8px 8px" : "20px 20px",
            backgroundPosition: windowSize.width < 620 ? "2px 2px" : "6px 6px",
            image: count,
            countClass: "text-[4px] !w-4 flex justify-end pr-0.2",
            border: "p-[1px]",
            gradientWidth: "w-7",
          }
        : {
            width: ` sm:w-5 lg:w-5 ${scale <= 100 ? "xl:w-7" : scale <= 125 ? "xl:w-6" : "xl:w-5"}`,
            height: ` sm:h-5 lg:h-5 ${scale <= 100 ? "xl:h-7" : scale <= 125 ? "xl:h-6" : "xl:h-5"}`,
            extraClasses: ` sm:!py-[2px] sm:!min-w-10 sm:!text-[8px] lg:!py-[2px] lg:!min-w-10 lg:!text-[8px] ${
              scale <= 100
                ? "xl:!py-1 xl:!min-w-20 xl:!text-[10px]"
                : scale <= 125
                ? "xl:!py-1 xl:!min-w-10 xl:!text-[8px]"
                : "xl:!py-[2px] xl:!min-w-10 xl:!text-[8px]"
            }`,
            count: "9999",
            rounded: "rounded-[6px]",
            bgImageSize:
              windowSize.width < 620
                ? "8px 8px"
                : windowSize.width < 1024
                ? "14px 14px"
                : windowSize.width < 1280
                ? "14px 14px"
                : `${scale <= 100 ? "20px 20px" : scale <= 125 ? "17px 17px" : "15px 15px"}`,
            backgroundPosition:
              windowSize.width < 620
                ? "2px 2px"
                : windowSize.width < 1024
                ? "4px 4px"
                : windowSize.width < 1280
                ? "3px 3px"
                : `${scale <= 100 ? "5px 5px" : scale <= 125 ? "4px 4px" : "3px 3px"}`,
            image: count,
            border: ` p-[1.5px] sm:p-[1.5px] lg:p-[1.5px] ${
              scale <= 100 ? "" : scale <= 125 ? "xl:p-[2px]" : "xl:p-[1.5px]"
            }`,
          };

      const votesCount = votesById?.[nft.id] ?? nft?.amount ?? 0;

      return (
        <motion.div
          key={`carousel-item-${nft.id}-${i}`}
          drag={
            !interactionsBlocked && isActive && windowSize.width >= 640
              ? "y"
              : false
          }
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.2}
          dragTransition={{ power: 0.1, timeConstant: 200 }}
          onDragStart={
            !interactionsBlocked && isActive && windowSize.width >= 640
              ? handleDragStart
              : undefined
          }
          onDragEnd={
            !interactionsBlocked && isActive && windowSize.width >= 640
              ? handleDragEnd
              : undefined
          }
          animate={cardStyles}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={`${
            scale <= 100
              ? "w-[90%] max-w-[600px]"
              : scale <= 125
              ? "w-[90%] max-w-[450px]"
              : "w-[90%] max-w-[350px]"
          } absolute z-50 cursor-grab active:cursor-grabbing`}
          style={{ zIndex: cardStyles.zIndex, touchAction: "none" }}
        >
          <div className={borderClass}>
            <div
              className={contentClass}
              style={{
                boxShadow:
                  "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.7), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.7)",
              }}
            >
              {!isActive && (
                <div
                  className={`absolute inset-0 bg-black/70 z-10 ${
                    isSmall
                      ? "rounded-xl"
                      : " sm:rounded-xl lg:rounded-xl xl:rounded-4xl"
                  } pointer-events-none`}
                />
              )}

              <div className="flex gap-4 items-center relative z-20">
                {/* IMAGE → opens video */}
                <div
                  className={imageClass}
                  style={{ backgroundImage: `url(${nft.image})` }}
                  onClick={() => handleImageClick(nft.video || nft.videoUrl)}
                />

                {/* TEXT + VOTES */}
                <div
                  className={`flex flex-col justify-between ${
                    isSmall
                      ? "w-20"
                      : `${
                          scale <= 100
                            ? "w-64"
                            : scale <= 125
                            ? "w-64"
                            : "h-20 w-40"
                        }`
                  }`}
                >
                  <p className={descriptionClass}>{nft.description}</p>

                  <div className="w-fit">
                    <p
                      className={`${
                        scale <= 100
                          ? "text-[8px]"
                          : scale <= 125
                          ? "text-[8px]"
                          : "text-[6px]"
                      } text-white py-1`}
                    >
                      Votes
                    </p>
                    <CountDiv
                      {...countDivProps}
                      count={votesCount}
                      bgColor={"bg-[#4BE0B5]"}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      );
    },
    [
      getPosition,
      handleDragStart,
      handleDragEnd,
      windowSize.width,
      scale,
      windowSize,
      votesById,
      interactionsBlocked,
    ]
  );

  const isSmall = windowSize.width < 640;

  const carouselItems = useMemo(
    () =>
      nfts.map((nft, i) => (
        <CarouselItem
          key={`carousel-${nft.id}-${i}`}
          nft={nft}
          i={i}
          isSmall={isSmall}
        />
      )),
    [nfts, CarouselItem, isSmall]
  );

  return (
    <div
      ref={carouselRef}
      className={
        isSmall
          ? "relative w-full max-w-[540px] h-[220px] mx-auto overflow-hidden flex items-center justify-center"
          : `${
              scale <= 100
                ? "h-[400px]"
                : scale <= 125
                ? "h-[400px]"
                : "h-[350px]"
            } relative w-full max-w-xl mx-auto overflow-hidden flex items-center justify-center`
      }
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: "none" }}
    >
      {carouselItems}

      {/* VIDEO OVERLAY (HTML5 VIDEO, SAFE PLAY) */}
      <div
        className={`fixed bg-black/80 w-full h-full flex items-center justify-center z-[9999] inset-0 ${
          showVideo ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        } transition-opacity duration-200`}
        aria-hidden={!showVideo}
      >
        <div
          className={`relative bg-black shadow-lg overflow-hidden w-[250px] sm:w-[300px] sm:h-[200px] ${
            scale <= 100
              ? "xl:w-[450px] xl:h-[250px]"
              : scale <= 125
              ? "xl:w-[380px] xl:h-[220px]"
              : "xl:w-[340px] xl:h-[200px]"
          } rounded-lg`}
        >
          <button
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 flex items-center justify-center z-50 cursor-pointer"
            onClick={() => {
              try {
                if (videoRef.current) {
                  videoRef.current.pause();
                  videoRef.current.currentTime = 0;
                }
              } catch (_) {}
              setShowVideo(false);
            }}
          >
            <FaTimes
              className={` w-3 h-3 ${
                scale <= 100
                  ? "xl:h-4 xl:w-4"
                  : scale <= 125
                  ? "xl:h-3 xl:w-3"
                  : "xl:h-3 xl:w-3"
              }`}
            />
          </button>

          <video
            ref={videoRef}
            src={videoUrl || undefined}
            muted
            controls
            playsInline
            className="w-full h-full object-contain bg-black"
          />
        </div>
      </div>
    </div>
  );
}

export default memo(Carousel);
