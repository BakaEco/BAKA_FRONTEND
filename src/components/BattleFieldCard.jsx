import { useNavigate } from "react-router-dom";
import count from "../assets/images/count.png";
import ep1 from "../assets/images/episode1.png";
import grid from "../assets/images/grid.png";
import vs1 from "../assets/images/vs1.png";
import CountDiv from "./CountDiv";
import vsText from "../assets/vsText.svg";
import swords from "../assets/swords.svg";
import attackSwords from "../assets/images/attackSwords.png";

const BattleFieldCard = ({ windowSize, defend, scale, status, disabled, avatarUrl, countVal, battleId }) => {
  const navigate = useNavigate();
  // keep backward compat: if 'status' not provided, infer from 'defend'
  const normalizedStatus = status || (defend ? "defend" : "waiting");
  // button label by activity (no UI class changes)
  const buttonLabel =
    normalizedStatus === "defend"
      ? "Defend yourself"
      : normalizedStatus === "complete" || normalizedStatus === "Tie" || normalizedStatus === "DefenderWin" || normalizedStatus === "AttackerWin"
      ? "completed"
      : "waiting for opponnent";

  // background avatar uses existing ep1 if not provided
  const avatar = avatarUrl || ep1;

  return (
    <div
      className={`flex max-w-5xl  sm:h-15 h-10  rounded-[10px] shadow-xl relative  sm:w-[35vh] w-[28vh] lg:h-[7vh] lg:w-[36vh] ${
        scale <= 100
          ? "xl:h-20 xl:w-[26vw]"
          : scale <= 125
          ? "xl:h-[9vh] xl:w-[28vw]"
          : "xl:h-[9.5vh] xl:w-[28vw]"
      } ${disabled ? "opacity-50 grayscale pointer-events-none" : ""}`}
      style={{
        background: `url('${vs1}'), linear-gradient(to bottom, white 10%, #8E8689 95%)`,
        backgroundSize:
          windowSize.width < 1024
            ? "80px 100px , 100% 100%"
            : windowSize.width < 1280
            ? "120px 180px , 100% 100%"
            : `${
                scale <= 100
                  ? "100px 120px , 100% 100%"
                  : scale <= 125
                  ? "100px 140px , 100% 100%"
                  : "80px 100px , 100% 100%"
              }`,
        backgroundPosition: "left, center",
        backgroundRepeat: "no-repeat, no-repeat",
      }}
    >
      <div className="w-1/2 p-8  flex flex-col justify-center rounded-l-[10px]"></div>
      <div
        className={` sm:w-[30vh] w-[22vh] absolute right-0 -top-[0px] lg:w-[30vh] ${
          scale <= 100
            ? "xl:w-[22vw]"
            : scale <= 125
            ? "xl:w-[24vw]"
            : "xl:w-[24vw]"
        }`}
      >
        <div
          className={`w-15 z-20  h-10  sm:w-18 sm:h-13 lg:h-22 lg:w-18 top-1 -left-4 lg:top-2 sm:top-2 sm:-left-3 ${
            scale <= 100
              ? "xl:w-[80px] xl:h-[70px] xl:top-2"
              : scale <= 125
              ? "xl:w-[70px] xl:h-[62px] xl:-top-0"
              : "xl:w-[65px] xl:h-[55px] xl:-top-0"
          } absolute   bg-cotain bg-no-repeat`}
          style={{
            backgroundImage: `url(${vsText})`,
            backgroundSize: "100% 100%",
          }}
        ></div>
        <div className="custom-border !pt-[2px] !pr-[2px] !pb-[2px] !pl-[4px] !rounded-r-[10px] custom-clip2 relative z-0">
          <div
            className={`${(normalizedStatus === "defend") ? "bg-red-500/60" : "bg-[#3967e6]/80"} ${
              scale <= 100
                ? "xl:h-20"
                : scale <= 125
                ? "xl:h-[9vh]"
                : "xl:h-[9.5vh]"
            }   sm:h-15 h-10 lg:h-[7.1vh] rounded-r-[10px] custom-clip2 relative z-10 overflow-hidden`}
            style={{
              boxShadow: "inset 0 4px 12px rgba(0, 0, 0, 0.8)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none z-0"
              style={{
                backgroundImage: `url(${grid}), url(${attackSwords})`,
                backgroundPosition: "bottom, 30%",
                backgroundRepeat: "no-repeat",
                backgroundSize: `100% 200% , ${
                  windowSize.width < 1024
                    ? "30% 120%"
                    : windowSize.width < 1280
                    ? "50% 120%"
                    : `${
                        scale <= 100
                          ? "30% 120%"
                          : scale <= 125
                          ? "30% 120%"
                          : "27% 120%"
                      }`
                }`,
                opacity: 0.3,
              }}
            />

            <div
              className={`flex w-full h-full justify-end items-center gap-14 sm:gap-22 lg:gap-30 pl-2 pr-4 ${
                scale <= 100 ? "xl:gap-32" : scale <= 125 ? "" : "xl:gap-20"
              }`}
            >
              <div
                className={`p-[1px]  sm:p-[2px] gradient-border  !rounded-[4px] lg:!rounded-[15px] sm:!rounded-[10px]  ${
                  scale <= 100
                    ? "xl:!rounded-[10px] "
                    : scale <= 125
                    ? "xl:!rounded-[10px] "
                    : "xl:!rounded-[10px]"
                }`}
              >
                <div
                  className={` sm:h-12 sm:w-12 w-8 h-8 lg:w-20 lg:h-20 border-white xl:rounded-[10px] rounded-[4px] sm:!rounded-[6px] bg-center bg-cover bg-no-repeat ${
                    scale <= 100
                      ? "xl:w-16 xl:h-16"
                      : scale <= 125
                      ? "xl:w-14 xl:h-14"
                      : "xl:w-10 xl:h-10"
                  }`}
                  style={{ backgroundImage: `url(${avatar})` }}
                />
              </div>

              <button
                onClick={() => {
                  if (normalizedStatus !== "complete1") navigate(`/battle/${battleId}`);
                }}
                // disabled={normalizedStatus === 'defend' || normalizedStatus !== "complete"}
                style={{
                  background: `linear-gradient(to bottom,  white 70%, #c3c3c3 95%)`,
                }}
                className={`bg-white xl:py-2 ${
                  normalizedStatus === "defend" ? "xl:px-8" : "xl:px-4"
                }  sm:w-27  lg:py-1.5 px-3.5 py-1 rounded-[4px] sm:rounded-[6px] shadow-2xl lg:rounded-[6px]  cursor-pointer  sm:text-[8px] text-[4px] lg:text-[0.5rem]  ${
                  scale <= 100
                    ? "xl:text-[10px] xl:rounded-[10px] xl:w-36"
                    : scale <= 125
                    ? "xl:text-[8px] xl:rounded-[10px] xl:w-30"
                    : "xl:text-[6px] xl:rounded-[8px] xl:w-27"
                } ${normalizedStatus === "complete1" ? "opacity-70 cursor-default" : ""}`}
              >
                {buttonLabel}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* keep existing count pill; just allow dynamic number */}
      <div className="absolute left-4 sm:-bottom-2  -bottom-1 pointer-events-none z-20">
        <CountDiv
          width={` sm:w-5 w-3 ${
            scale <= 100 ? "xl:w-7" : scale <= 125 ? "xl:w-4" : "xl:w-4.5"
          }`}
          gradientWidth={"bg-gradient-to-r from-yellow-50/40 to-yellow-400"}
          height={` sm:h-5 h-3 ${
            scale <= 100 ? "xl:h-7" : scale <= 125 ? "xl:h-4" : "xl:h-4.5"
          }`}
          count={String(countVal ?? 999)}
          image={count}
          countClass={`sm:text-[7px] flex justify-end text-[4px] ${
            scale <= 100
              ? "xl:text-[10px]"
              : scale <= 125
              ? "xl:text-[6px]"
              : "xl:text-[6px]"
          }`}
          extraClasses={`!bg-black   sm:!min-w-11 !min-w-6 !py-[2px] ${
            scale <= 100
              ? "xl:!min-w-16"
              : scale <= 125
              ? "xl:!min-w-10"
              : "xl:!min-w-10"
          }`}
          rounded={"rounded-[4px]"}
          border={"p-[1px]"}
          bgImageSize={
            windowSize.width < 620
              ? "8px 8px"
              : windowSize.width < 1280
              ? "12px 12px"
              : `${
                  scale <= 100
                    ? "20px 20px"
                    : scale <= 125
                    ? "14px 14px"
                    : "12px 12px"
                }`
          }
          backgroundPosition={
            windowSize.width < 620
              ? "2px 2px"
              : windowSize.width < 1280
              ? "4px 4px"
              : `${
                  scale <= 100
                    ? "5px 5px"
                    : scale <= 125
                    ? "2px 2px"
                    : "4px 4px"
                }`
          }
        />
      </div>
    </div>
  );
};

export default BattleFieldCard;
