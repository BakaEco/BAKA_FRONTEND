import React from "react";
import CountDiv from "./CountDiv";
import ep1 from "../assets/images/episode1.png";
import count from "../assets/images/count.png";

function shortAddr(a = "") {
  return a && a.length > 8 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a || "Unknown";
}

const PlayerStatusCard = ({ windowSize, scale, disabled, avatar1, name1, address1, rank1, battles1, wins1, losses1, ties1, score1 }) => {
  const name = name1 ?? "Unknown";
  const battles = Number(battles1 ?? 0);
  const wins = Number(wins1 ?? 0);
  const losses = Number(losses1 ?? 0);
  const ties = Number(ties1 ?? 0);
  const score = Number(score1 ?? 0);
  const avatar = avatar1 || ep1;

  return (
    <div
      className={`w-full max-w-3xl table-row shadow-lg ${
        scale <= 100 ? "pr-6" : scale <= 125 ? "pr-4" : "pr-3"
      } ${disabled ? "opacity-50 grayscale pointer-events-none" : ""}`}
    >
      <div className="table-cell align-middle pr-1 sm:pr-3">
        <div
          className={`p-[1px] !rounded-[10px] sm:!rounded-[10px] lg:!rounded-[10px] gradient-border  ${
            scale <= 100
              ? "xl:!rounded-[10px]"
              : scale <= 125
              ? "xl:!rounded-[6px]"
              : "xl:!rounded-[4px]"
          }`}
        >
          <div
            className={` w-8 h-8 sm:h-12 sm:w-12 sm:!rounded-[10px] lg:h-12 lg:w-12 lg:!rounded-[10px]  ${
              scale <= 100
                ? "xl:h-12 xl:w-12 xl:!rounded-[10px]"
                : scale <= 125
                ? "xl:h-9 xl:w-9 xl:!rounded-[6px]"
                : "xl:h-7 xl:w-7 xl:!rounded-[4px]"
            }  border-white !rounded-[6px]  bg-center bg-cover bg-no-repeat`}
            style={{ backgroundImage: `url(${avatar})` }}
          />
        </div>
      </div>

      <div className="table-cell align-middle w-full">
        <div
          className={`flex items-center border-2 border-blue-500 bg-gradient-to-r from-[#4483FF]/5 via-[#3879FA]/70 via-[#3879FA] to-[#4483FF]/5 rounded-[6px] sm:rounded-[8px] sm:p-2 lg:rounded-[10px] lg:p-2 ${
            scale <= 100
              ? "xl:rounded-[8px] xl:p-2"
              : scale <= 125
              ? "xl:rounded-[6px] xl:p-1"
              : "xl:rounded-[6px] xl:p-1"
          }   p-1 w-full`}
        >
          <div
            className={`text-white font-semibold text-[6px] sm:text-[7px] lg:text-[0.5rem] mr-2 sm:mr-4 lg:mr-4  ${
              scale <= 100
                ? "xl:text-[10px] xl:mr-4"
                : scale <= 125
                ? "xl:text-[8px] xl:mr-2"
                : "xl:text-[5px] xl:mr-4"
            }`}
          >
            <span className="text-white">“{name}”</span>
          </div>

          <div className="flex items-center sm:gap-6 gap-1 text-white font-medium">
            <div className="border-l border-r mr-1 sm:mr-0 border-white px-4 flex justify-center items-center text-center">
              <div
                className={`pr-2 text-[6px] sm:text-[7px] lg:text-[0.5rem]  ${
                  scale <= 100
                    ? "xl:text-[10px]"
                    : scale <= 125
                    ? "xl:text-[8px]"
                    : "xl:text-[5px]"
                }`}
              >
                Battle
              </div>
              <div
                className={`font-normal text-[6px] sm:text-[7px] lg:text-[0.5rem]  ${
                  scale <= 100
                    ? "xl:text-[10px]"
                    : scale <= 125
                    ? "xl:text-[8px]"
                    : "xl:text-[5px]"
                }`}
              >
                {battles}
              </div>
            </div>
            <div
              className={`text-center text-[6px] sm:text-[7px] lg:text-[0.5rem]  ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[8px]"
                  : "xl:text-[5px]"
              }`}
            >
              <span className="text-white/80">win </span>{wins}
              <span className="text-white/80 ml-2">Lose </span>{losses}
              <span className="text-white/80 ml-2">Draw </span>{ties}
            </div>
          </div>

          <div className="flex items-center gap-2 pl-3 py-1 ml-auto">
            <CountDiv
              width={` w-3 sm:w-4 lg:w-4 ${
                scale <= 100 ? "xl:w-6" : scale <= 125 ? "xl:w-5" : "xl:w-3"
              }`}
              height={` h-3 sm:h-4 lg:h-4 ${
                scale <= 100 ? "xl:h-6" : scale <= 125 ? "xl:h-5" : "xl:h-3"
              }`}
              bgImageSize={
                windowSize.width < 640
                  ? "8px 8px"
                  : windowSize.width < 1024
                  ? "12px 12px"
                  : windowSize.width < 1280
                  ? "12px 12px"
                  : `${
                      scale <= 100
                        ? "18px 18px"
                        : scale <= 125
                        ? "18px 18px"
                        : "11px 11px"
                    }`
              }
              backgroundPosition={
                windowSize.width < 1280
                  ? "2px 2px"
                  : `${
                      scale <= 100
                        ? "4px 4px"
                        : scale <= 125
                        ? "1px 1px"
                        : "1px 1px"
                    }`
              }
              image={count}
              count={String(score)}
              extraClasses={` !min-w-4 sm:!min-w-10 lg:!min-w-10 !py-[1px] flex justify-end pr-1 ${
                scale <= 100
                  ? "xl:!min-w-16"
                  : scale <= 125
                  ? "xl:!min-w-12"
                  : "xl:!min-w-6"
              }`}
              countClass={`!text-[3px] sm:!text-[7px] lg:!text-[0.4rem]  ${
                scale <= 100
                  ? "xl:!text-[11px]"
                  : scale <= 125
                  ? "xl:!text-[8px]"
                  : "xl:!text-[4px]"
              }`}
              border={` ${
                scale <= 100
                  ? "p-[2px]"
                  : scale <= 125
                  ? "p-[1.5px]"
                  : "p-[1px]"
              } `}
              rounded={` ${
                scale <= 100
                  ? "rounded-[6px]"
                  : scale <= 125
                  ? "rounded-[4px]"
                  : "rounded-[2px]"
              } `}
              gradientWidth={"bg-gradient-to-r from-yellow-50/40 to-yellow-400"}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerStatusCard;
