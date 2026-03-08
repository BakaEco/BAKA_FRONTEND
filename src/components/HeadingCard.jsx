import React from "react";
import crown from "../assets/images/crown.png";

const HeadingCard = ({
  image,
  bgColor,
  height,
  width,
  imageSize,
  bgImage,
  outerShadow = false,
  heading,
  textSize,
  border,
  rounded,
  noPadding = false,
  backgroundSize,
  id = "heading",
  tab = false,
  activeTab,
  setTab,
  scale,
}) => {
  return (
    <>
      {tab && activeTab === id ? (
        <div className="relative">
          <div className="light-container absolute -z-10 left-1/2 -translate-x-[50%] -top-1/2">
            <div
              className={`light-source w-12 h-12 sm:w-20 sm:h-20 ${
                scale <= 100
                  ? "xl:w-20 xl:h-20"
                  : scale <= 125
                  ? "xl:w-16 xl:h-16"
                  : "xl:w-14 xl:h-14"
              }`}
            >
              <div className="light-glow"></div>
            </div>
          </div>

          {activeTab === "leaderBoard" && (
            <img
              src={crown}
              alt="Crown"
              className="absolute -top-6 sm:-top-10 left-1 sm:left-2 transform -translate-x-1/2 w-[36px] sm:w-[60px]"
            />
          )}

          <div
            className={`${rounded ? rounded : "!rounded-lg"} z-50`}
            style={{
              background: "linear-gradient(to bottom, white 60%, #8E8689 99%)",
            }}
          >
            <div
              className={`${width ? width : "w-auto"} ${
                rounded ? rounded : "!rounded-lg"
              } py-1 px-2 sm:px-3 flex items-center justify-center`}
              style={{
                boxShadow:
                  "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5)",
                minWidth: "fit-content",
              }}
            >
              {/* ✅ centered single-line text */}
              <div
                className={`relative z-10 ${textSize ? textSize : ""} whitespace-nowrap text-center`}
              >
                {heading}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`${border ? border : "p-[3px]"} z-50 ${
            rounded ? rounded : "!rounded-lg"
          } bg-gradient-to-r gradient-border`}
          style={{
            boxShadow: "4px 4px 10px rgba(0, 0, 0, .3)",
          }}
        >
          <div
            className={`cursor-pointer ${
              width ? width : "w-auto"
            } ${rounded ? rounded : "!rounded-lg"} py-0.5 px-2 sm:px-3 flex items-center justify-center text-white relative overflow-hidden ${
              bgColor ? bgColor : ""
            }`}
            style={{
              boxShadow:
                "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5)",
              minWidth: "fit-content",
            }}
            onClick={setTab}
          >
            <div
              className="absolute inset-0 z-0"
              style={{
                backgroundImage: `url(${image})`,
                backgroundSize: backgroundSize ? backgroundSize : "300% 300%",
                backgroundPosition: "center",
                filter: "blur(.5px)",
              }}
            ></div>

            {/* ✅ perfectly centered single-line heading */}
            <div
              className={`relative z-10 ${textSize ? textSize : ""} whitespace-nowrap text-center`}
            >
              {heading}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HeadingCard;
