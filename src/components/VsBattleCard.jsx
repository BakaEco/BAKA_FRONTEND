import React from "react";
import ep1 from "../assets/images/vs1.png";
import ep2 from "../assets/images/vs2.png";
import VsBattleText from "./VsBattleText";
import CountDiv from "./CountDiv";
import swords from "../assets/images/swords.png";
import count from "../assets/images/count.png";
import vsText from "../assets/vsText.svg";

const VsBattleCard = ({ setModal, windowSize, scale, battle, onSelect }) => {
  const leftName = battle?.attackerName || "Nickname";
  const rightName = battle?.defenderName || "Nickname";
  const stakeCount = battle?.totalStake || "0";

  const handleClick = () => {
    if (typeof onSelect === "function") onSelect(battle || null);
    if (typeof setModal === "function") setModal(true);
  };

  return (
    <div className="relative w-full cursor-pointer" onClick={handleClick}>
      <div
        className={`relative w-full h-8 lg:h-16 rounded-[6px] overflow-hidden flex bg-gradient-to-l from-[#188bf7] to-[#2991f8] ${
          scale <= 100
            ? "xl:rounded-[15px] xl:h-16 "
            : scale <= 125
            ? "xl:rounded-[10px] xl:h-13 "
            : "xl:rounded-[10px] xl:h-10"
        }`}
      >
        <div
          className="w-1/2 h-full bg-gradient-to-r from-[#dc5a71] to-[#f3becb] relative"
          style={{
            backgroundImage: `url('${ep2}'), linear-gradient(to right, #dc5a71, #f3becb)`,
            backgroundSize:
              windowSize.width < 1024
                ? "70px auto, 100% 100%"
                : windowSize.width < 1280
                ? "140px auto, 100% 100%"
                : `${
                    scale <= 100
                      ? "140px auto, 100% 100%"
                      : scale <= 125
                      ? "100px auto, 100% 100%"
                      : "90px auto, 100% 100%"
                  }`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "left center",
          }}
        />
        <div
          className="w-1/2 h-full relative"
          style={{
            backgroundImage: `url('${ep1}')`,
            backgroundSize:
              windowSize.width < 1024
                ? "50px auto"
                : windowSize.width < 1280
                ? "90px auto"
                : `${
                    scale <= 100
                      ? "90px auto"
                      : scale <= 125
                      ? "75px auto"
                      : "70px auto"
                  }`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right center",
          }}
        />
      </div>

      {/* ✅ keep same UI bar, just fill real nicknames */}
      <div className="relative w-full rounded-[15px] overflow-hidden flex items-center mt-1">
        <div
          className={`w-1/2 h-full bg-gradient-to-r from-[#4483FF] to-[#4483FF] text-[8px] sm:text-[10px] xl:text-[12px] text-white text-left px-2 !py-[2px] flex items-center justify-start z-10`}
        >
          {leftName}
        </div>

        <div
          className={`w-1/2 h-full bg-gradient-to-l from-[#992929] to-[#992929] text-[8px] sm:text-[10px] xl:text-[12px] text-white text-right px-2 !py-[2px] flex items-center justify-end z-10`}
        >
          {rightName}
        </div>

        <div className="absolute left-1/2 top-0 -translate-x-1/2 h-full w-[40px] bg-yellow-300/80 blur-sm z-20 pointer-events-none rounded-full"></div>

        <img
          src={swords}
          alt="VS"
          className={`absolute left-1/2 -bottom-3 -translate-x-1/2 -translate-y-1/2 h-[19px] xl:h-[22px] z-30 pointer-events-none`}
        />
      </div>

      <div
        className={`absolute left-1/2 -translate-x-[40%] pointer-events-none -top-1 z-20 ${
          scale <= 100 ? "xl:top-0" : scale <= 125 ? "xl:top-0" : "xl:top-0"
        }`}
      >
        <div
          className={`w-[12vw] z-20 h-[12vw] sm:w-12 sm:h-12 lg:h-22 lg:w-18 ${
            scale <= 100
              ? "xl:w-[70px] xl:h-[70px] "
              : scale <= 125
              ? "xl:w-[50px] xl:h-[53px] "
              : "xl:w-[45px] xl:h-[45px] "
          } bg-cotain bg-no-repeat`}
          style={{
            backgroundImage: `url(${vsText})`,
            backgroundSize: "100% 100%",
          }}
        ></div>
      </div>

      {/* ✅ same CountDiv UI, just use real total stake */}
      {setModal ? (
        <div
          className={`absolute -bottom-4 left-2 sm:-bottom-3 sm:left-2 ${
            setModal ? "left-1/3 -bottom-4" : " "
          } ${
            scale <= 100
              ? "xl:-bottom-4 xl:left-1"
              : scale <= 125
              ? "xl:-bottom-3 xl:left-1"
              : "xl:-bottom-2 xl:left-1 "
          } pointer-events-none z-20`}
        >
          <CountDiv
            width={` w-4 sm:w-4 ${
              scale <= 100 ? "xl:w-7" : scale <= 125 ? "xl:w-5" : "xl:w-3"
            }`}
            height={` h-4 sm:h-4 ${
              scale <= 100 ? "xl:h-7" : scale <= 125 ? "xl:h-5" : "xl:h-3"
            }`}
            gradientWidth={"bg-gradient-to-r from-yellow-50/40 to-yellow-400"}
            count={stakeCount}
            countClass={` text-[6px] sm:text-[6px] ${
              scale <= 100
                ? "xl:text-[10px]"
                : scale <= 125
                ? "xl:text-[8px]"
                : "xl:text-[4px]"
            }`}
            extraClasses={`!bg-black !min-w-10 sm:!min-w-10 !py-[2px] ${
              scale <= 100
                ? "xl:!min-w-18"
                : scale <= 125
                ? "xl:!min-w-14"
                : "xl:!min-w-8"
            }`}
            rounded={"rounded-[6px]"}
            border={"p-[2px]"}
            bgImageSize={
              windowSize.width < 620
                ? "14px 14px"
                : windowSize.width < 1024
                ? "16px 16px"
                : windowSize.width < 1280
                ? "16px 16px"
                : `${
                    scale <= 100
                      ? "20px 20px"
                      : scale <= 125
                      ? "16px 16px"
                      : "10px 10px"
                  }`
            }
            backgroundPosition={
              windowSize.width < 620
                ? "1px 1px"
                : windowSize.width < 1024
                ? "0px 0px"
                : windowSize.width < 1280
                ? "4px 4px"
                : `${
                    scale <= 100
                      ? "5px 5px"
                      : scale <= 125
                      ? "3px 3px"
                      : "2px 2px"
                  }`
            }
            image={count}
          />
        </div>
      ) : (
        <div
          className={`absolute ${
            setModal
              ? "left-1/3 -bottom-6"
              : "left-1/2 -translate-x-[calc(50%-5px)] -bottom-5 xl:-bottom-7"
          } pointer-events-none z-20`}
        >
          <CountDiv
            width={` w-3 ${
              scale <= 100 ? "xl:w-5" : scale <= 125 ? "xl:w-5" : "xl:w-5"
            }`}
            height={` h-3 ${
              scale <= 100 ? "xl:h-5" : scale <= 125 ? "xl:h-5" : "xl:h-5"
            }`}
            gradientWidth={"bg-gradient-to-r from-yellow-50/40 to-yellow-400"}
            count={stakeCount}
            countClass={` text-[6px] ${
              scale <= 100
                ? "xl:text-[8px]"
                : scale <= 125
                ? "xl:text-[8px]"
                : "xl:text-[8px]"
            }`}
            extraClasses={`!bg-black !min-w-8 !py-[1px] !px-1 ${
              scale <= 100
                ? "xl:!min-w-12"
                : scale <= 125
                ? "xl:!min-w-12"
                : "xl:!min-w-12"
            }`}
            rounded={"rounded-[6px]"}
            border={"p-[1px]"}
            bgImageSize={
              windowSize.width < 620
                ? "8px 8px"
                : windowSize.width < 1280
                ? "8px 8px"
                : "12px 12px"
            }
            backgroundPosition={
              windowSize.width < 620
                ? "2px 2px"
                : windowSize.width < 1280
                ? "2px 2px"
                : "4px 4px"
            }
            image={count}
          />
        </div>
      )}
    </div>
  );
};

export default VsBattleCard;
