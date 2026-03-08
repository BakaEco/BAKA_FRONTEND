import { motion } from "framer-motion";
import { useState } from "react";
import attack from "../assets/attack.svg";
import defend from "../assets/defend.svg";
import GlowingStar2 from "./GlowingStar2";

export default function BattleCarousel({ nfts, windowSize, scale }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = nfts.length || 0;

 // ✅ Only 3 visible: center, left, right
const getPosition = (i) => {
  const total = nfts.length || 0;
  if (total === 0) return "hidden";
  if (i === activeIndex) return "center";

  // modular distances
  const leftDist  = (activeIndex - i + total) % total;
  const rightDist = (i - activeIndex + total) % total;

  if (leftDist === 1)  return "left";
  if (rightDist === 1) return "right";
  return "hidden";
};

// ✅ tighter spacing (smaller x) = less padding feel
const gapLarge =
  windowSize?.width < 1024 ? 100 :
  windowSize?.width < 1280 ? 120 :
  100;

const gapSmall = 44;

const cardVariantsLarge = {
  center: { x: 0,         scale: 1.0, opacity: 1,   zIndex: 20 },
  left:   { x: -gapLarge, scale: 0.9, opacity: 0.8, zIndex: 12 },
  right:  { x:  gapLarge, scale: 0.9, opacity: 0.8, zIndex: 12 },
  hidden: { x:  0,        scale: 0.7, opacity: 0,   zIndex: 0  },
};

const cardVariantsSmall = {
  center: { x: 0,        scale: 1.0, opacity: 1,   zIndex: 20 },
  left:   { x: -gapSmall, scale: 0.9, opacity: 0.8, zIndex: 12 },
  right:  { x:  gapSmall, scale: 0.9, opacity: 0.8, zIndex: 12 },
  hidden: { x:  0,        scale: 0.7, opacity: 0,   zIndex: 0  },
};

  return (
    <div
      className={`relative w-full  sm:h-[100px] h-[60px] lg:h-[100px]  sm:max-w-[200px] lg:max-w-[300px] max-w-[100px] mx-auto overflow-visible flex flex-col items-center justify-center  sm:gap-4 mb-6 ${
        scale <= 100 ? "xl:max-w-[420px] xl:h-[150px]" : scale <= 125 ? "xl:max-w-[350px] xl:h-[100px]" : "xl:max-w-[200px] xl:h-[100px]"
      }`}
    >
      <div
        className={`w-full flex justify-start text-[6px] sm:text-[10px] lg:text-[0.8rem]   rounded-2xl px-2 py-1 ${
          scale <= 100 ? "xl:text-[16px]" : scale <= 125 ? "xl:text-[12px]" : "xl:text-[8px]"
        }`}
        style={{ background: "linear-gradient(to right, #0d266b 2%, transparent 70%)" }}
      >
        <div
          className="w-full font-extrabold italic "
          style={{
            background: "linear-gradient(to top, #E1A61E, #FFFFFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          ON GOING FIGHT
        </div>
      </div>

      <div
        className={`absolute top-10 right-1/2 translate-x-[280%] sm:top-10 sm:right-1/2 sm:translate-x-[480%] lg:top-16 lg:right-1/2 lg:translate-x-[480%] ${
          scale <= 100 ? " xl:top-10 xl:right-1/2 xl:translate-x-[80%]" : scale <= 125 ? "xl:top-5 xl:right-1/2 xl:translate-x-[0%]" : "xl:top-6 xl:right-1/2 xl:translate-x-[420%]"
        } z-30`}
      >
        <GlowingStar2 scale={scale} />
      </div>
      <div
        className={`absolute -bottom-8 right-1/2 translate-x-[200%] sm:-bottom-10 sm:right-1/2 sm:translate-x-[320%] lg:-bottom-30 lg:right-1/2 lg:translate-x-[250%] z-30 ${
          scale <= 100 ? " xl:bottom-2 xl:right-1/2 xl:-translate-x-[90%]" : scale <= 125 ? "xl:-bottom-2 xl:right-1/2 xl:-translate-x-[100%]" : "xl:bottom-0 xl:right-1/2 xl:translate-x-[250%]"
        }`}
      >
        <GlowingStar2 scale={scale} />
      </div>

      <div className="relative w-full h-full flex items-center justify-center">
        {(nfts || []).map((nft, i) => {
          const position = getPosition(i);
          const variants = windowSize.width < 640 ? cardVariantsSmall : cardVariantsLarge;

          return (
            <motion.div
              key={nft.id || i}
              animate={variants[position]}
              initial={false}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`absolute  w-[10px] lg:w-[40px]  cursor-pointer ${
                scale <= 100 ? "xl:w-[180px]" : scale <= 125 ? "xl:w-[180px]" : "xl:w-[10px]"
              }`}
              style={{ zIndex: variants[position].zIndex }}
              onClick={() => setActiveIndex(i)}
            >
              <div className="relative w-full h-full">
                <div
                  className={`w-[12vw]  h-[12vw]  sm:w-[14vw] sm:h-[14vw] lg:w-[16vw] lg:h-[16vw] lg:left-10 lg:top-2 ${
                    scale <= 100 ? "xl:w-[110px] xl:h-[110px] xl:top-2" : scale <= 125 ? "xl:w-[90px] xl:h-[90px] xl:top-2" : "xl:w-[75px] xl:h-[75px] xl:top-1 xl:left-6"
                  } absolute top-2 left-4  sm:-top-5 sm:left-10 bg-cover bg-no-repeat`}
                  style={{ backgroundImage: `url(${defend})` }}
                />
                <div
                  className={`w-[12vw]  h-[12vw]  sm:w-[14vw] sm:h-[14vw] lg:w-[16vw] lg:h-[16vw] sm:-top-10 lg:-top-6 ${
                    scale <= 100 ? "xl:w-[110px] xl:h-[110px] xl:-top-3" : scale <= 125 ? "xl:w-[90px] xl:h-[90px] xl:-top-3" : "xl:w-[75px] xl:h-[75px] xl:-top-3"
                  } absolute   bg-cover bg-no-repeat`}
                  style={{ backgroundImage: `url(${attack})` }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div
        className={` flex gap-2 z-30 absolute top-25 sm:top-40 lg:top-60  ${
          scale <= 100 ? "xl:relative xl:mt-24 xl:top-0" : scale <= 125 ? "xl:relative xl:mt-18 xl:top-0" : "xl:relative xl:mt-14 xl:top-0"
        }`}
      >
        {(nfts || []).map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={` sm:w-[6px] sm:h-[6px] lg:w-[8px] lg:h-[8px] w-[4px] h-[4px] rounded-full transition-all duration-300 ${
              activeIndex === index ? "bg-[#ffffff]/80" : "bg-[#414141]/40"
            } ${
              scale <= 100 ? "xl:w-[8px] xl:h-[8px]" : scale <= 125 ? "xl:w-[8px] xl:h-[8px]" : "xl:w-[4px] xl:h-[4px]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
