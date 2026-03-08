import video from "../assets/images/video.png";
import CountDiv from "./CountDiv";
import coin from "../assets/images/coin1.png";
import grid from "../assets/images/grid.png";
import { useEffect, useState } from "react";

const BribeEpisodeCard = ({ episode, scale }) => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);

    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return (
    <div
      className={`relative z-10 sm:!w-fit max-w-md !w-20 p-[2px]  !rounded-[10px] gradient-border  ${
        scale <= 100
          ? "sm:!rounded-4xl sm:p-[4px]"
          : scale <= 125
          ? "sm:!rounded-[20px] sm:p-[2px]"
          : "sm:!rounded-[20px] sm:p-[2px]"
      }`}
    >
      <div
        className={`w-full h-full  rounded-[10px] bg-[#4483ff] relative overflow-hidden  ${
          scale <= 100
            ? "sm:rounded-4xl"
            : scale <= 125
            ? "sm:rounded-[20px]"
            : "sm:rounded-[20px]"
        }`}
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(11, 12, 42, 0.7), rgba(151, 197, 249, 0.7))`,
          boxShadow:
            "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.7), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.7)",
        }}
      >
        <div
          className={`text-white text-center text-[6px] sm:text-[10px] lg:text-[14px] font-bold  sm:py-2 lg:py-3 ${
            scale <= 100
              ? "sm:rounded-t-4xl"
              : scale <= 125
              ? "sm:rounded-t-[20px]"
              : "sm:rounded-t-[20px]"
          }  py-1 ${
            scale <= 100
              ? "xl:text-xs xl:py-3"
              : scale <= 125
              ? "xl:text-[10px] xl:py-2"
              : "xl:text-[6px] xl:py-2"
          }`}
          style={{
            backgroundImage: `linear-gradient(to right, rgba(11, 97, 214, 0.7), rgba(79, 195, 247, 0.7)), url('${grid}')`,
            backgroundSize: "100% 100%, 400px 100px",
            backgroundPosition: "center, center",
            backgroundRepeat: "no-repeat, no-repeat",
            boxShadow:
              "inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5), inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset -4px 0px 4px -2px rgba(0, 0, 0, 0.5)",
          }}
        >
          EPISODE {episode}
        </div>

        <div className="flex flex-col  items-center relative z-20 ">
          <div
            className={` sm:w-[15vw] sm:h-[10vw] w-20 h-8 bg-white bg-cover bg-center bg-no-repeat  ${
              scale <= 100
                ? "xl:w-[190px] xl:h-28"
                : scale <= 125
                ? "xl:w-[160px] xl:h-20"
                : "xl:w-[120px] xl:h-14"
            }`}
            style={{
              backgroundImage: `url(${video})`,

              boxShadow: "0 4px 10px rgba(0, 0, 0, 0.3)",
            }}
          />
          <div className="flex flex-col justify-between w-full ">
            <div
              className={`w-full bg-white/20 sm:px-2 px-[2px]  py-[2px] backdrop-blur-sm ${
                scale <= 100
                  ? "sm:rounded-b-4xl"
                  : scale <= 125
                  ? "sm:rounded-b-[20px]"
                  : "sm:rounded-b-[20px]"
              } sm:py-0.5 lg:py-2 ${
                scale <= 100 ? "xl:py-2" : scale <= 125 ? "xl:py-1" : "xl:py-1"
              }`}
              style={{
                boxShadow:
                  "inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5), inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset -4px 0px 4px -2px rgba(0, 0, 0, 0.5)",
              }}
            >
              <p
                className={`sm:text-[8px] text-[4px] text-white sm:pb-2 pb-[2px]   ${
                  scale <= 100
                    ? "sm:pb-2 px-2"
                    : scale <= 125
                    ? "sm:pb-1 px-2"
                    : "sm:pb-0 px-0.5"
                }`}
              >
                Allocated your Baka Nft
              </p>
              <div className="px-2 w-fit">
                <CountDiv
                  width={` w-4 sm:w-5 lg:w-8  ${
                    scale <= 100 ? "xl:w-8" : scale <= 125 ? "xl:w-8" : "xl:w-6"
                  }`}
                  height={` h-4 sm:h-5 lg:h-8 ${
                    scale <= 100 ? "xl:h-8" : scale <= 125 ? "xl:h-8" : "xl:h-6"
                  }`}
                  extraClasses={`sm:!py-1 py-[2px] !min-w-10 !text-[5px] sm:!text-[4px] sm:!min-w-12 lg:!text-[6px] lg:!min-w-12  ${
                    scale <= 100
                      ? "xl:!text-[10px] xl:!min-w-20"
                      : scale <= 125
                      ? "xl:!text-[7px] xl:!min-w-14"
                      : "xl:!text-[4px] xl:!min-w-12"
                  }`}
                  count={"-"}
                  rounded={`rounded-[6px] ${
                    scale <= 100 ? "" : scale <= 125 ? "" : ""
                  }`}
                  border={`p-[1px] lg:p-[2px] ${
                    scale <= 100
                      ? "xl:p-[2px]"
                      : scale <= 125
                      ? "xl:p-[2px]"
                      : "xl:p-[1px]"
                  } `}
                  image={coin}
                  // bgImageSize={"35px 35px"}
                  bgImageSize={
                    windowSize.width < 640
                      ? "17px 17px"
                      : windowSize.width < 1024
                      ? "20px 20px"
                      : windowSize.width < 1280
                      ? "30px 30px"
                      : ` ${
                          scale <= 100
                            ? "34px 34px"
                            : scale <= 125
                            ? "30px 30px"
                            : "24px 24px"
                        }`
                  }
                  backgroundPosition={"-0.3px 0px"}
                  noBg
                  noShadow
                  customPosition={`!-top-[3px] !-left-1 lg:!-left-4 lg:!-top-2 ${
                    scale <= 100
                      ? "xl:!-left-2.5 x;:!-top-2"
                      : scale <= 125
                      ? "xl:!-left-2.5 xl:!-top-2"
                      : "xl:!-left-2.5 xl:!-top-1.5"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BribeEpisodeCard;
