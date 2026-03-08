const BribeComponent = ({
  tab,
  tab2,
  activeTab,
  setActiveTab,
  tabId,
  tab2Id,
  pannel,
  scale,
  windowSize,
}) => {
  return (
    <div
      className={`relative h-full sm:h-[70vw] lg:h-[650px]   overflow-y-visible shadow-lg p-2 border-[1.5px] bg-[#23313a]/60 backdrop-blur-xs border-yellow-50 mt-6  rounded-r-2xl rounded-b-2xl w-[45vh] sm:w-[45vh] ${
        scale <= 100
          ? "xl:w-[53vw] xl:h-[640px] xl:mt-10.5"
          : scale <= 125
          ? "xl:w-[53vw] xl:h-[505px] mt-9"
          : "xl:w-[48vw] xl:h-[415px] xl:mt-6"
      } `}
    >
      <div
        className={`flex justify-start gap-4 absolute -left-[1.4px] -top-7.5  ${
          scale <= 100
            ? "xl:-top-11.5 xl:-left-[1px]"
            : scale <= 125
            ? "xl:-top-9.5 xl:-left-[1px]"
            : "xl:-top-6.5"
        }`}
      >
        {tab && (
          <div
            className={`relative  w-[105px]  h-[30px] cursor-pointer  ${
              scale <= 100
                ? " xl:h-[45px]  xl:w-[250px]"
                : scale <= 125
                ? " xl:h-[37px]  xl:w-[200px]"
                : " xl:h-[25px]  xl:w-[138px]"
            }`}
            onClick={() => setActiveTab(tabId)}
          >
            <div
              className={`absolute inset-0 z-0 ${
                activeTab === tabId ? "bg-yellow-50" : ""
              } ${
                windowSize?.width < 640
                  ? "bribetab1-border-mobile bribetab1-mobile"
                  : windowSize?.width < 1024
                  ? "bribetab1-tab bribetab1-border-tab"
                  : windowSize?.width < 1280
                  ? "bribetab1-tab bribetab1-border-tab"
                  : `${
                      scale <= 100
                        ? "bribetab1-desktop bribetab1-border-desktop"
                        : scale <= 125
                        ? "bribetab1 bribetab1-border"
                        : "bribetab1-tab bribetab1-border-tab"
                    }`
              }`}
            ></div>

            {activeTab !== tabId && (
              <div
                className={`absolute top-[1.5px] right-[2px] bottom-[2px] left-[1px] z-20 bg-black/30 backdrop-blur-[.5px] ${
                  windowSize?.width < 640
                    ? "bribetab1-mobile"
                    : windowSize?.width < 1024
                    ? "bribetab1-tab"
                    : windowSize?.width < 1280
                    ? "bribetab1-tab"
                    : `${
                        scale <= 100
                          ? "bribetab1-desktop"
                          : scale <= 125
                          ? "bribetab1"
                          : "bribetab1-tab"
                      }`
                } `}
              ></div>
            )}

            <div
              className={`absolute z-10 top-[1px] right-[1.5px] ${
                activeTab === tabId ? "-bottom-[1px]" : "bottom-[1px]"
              } left-[1px]  bg-[#23313a] text-white flex items-center justify-center px-2 ${
                windowSize?.width < 640
                  ? "bribetab1-mobile"
                  : windowSize?.width < 1024
                  ? "bribetab1-tab"
                  : windowSize?.width < 1280
                  ? "bribetab1-tab"
                  : `${
                      scale <= 100
                        ? "bribetab1-desktop"
                        : scale <= 125
                        ? "bribetab1"
                        : "bribetab1-tab"
                    }`
              }`}
            >
              {tab}
            </div>
          </div>
        )}
        {tab2 && (
          <div
            className={`relative w-[110px] h-[30px] cursor-pointer ${
              scale <= 100
                ? " xl:h-[45px]  xl:w-[250px]"
                : scale <= 125
                ? " xl:h-[37px]  xl:w-[200px]"
                : " xl:h-[25px]  xl:w-[150px]"
            }`}
            onClick={() => setActiveTab(tab2Id)}
          >
            <div
              className={`absolute z-0 inset-0 ${
                activeTab === tab2Id ? "bg-yellow-50" : ""
              } ${
                windowSize?.width < 640
                  ? "bribetab2-mobile"
                  : windowSize?.width < 1024
                  ? "bribetab2-tab"
                  : windowSize?.width < 1280
                  ? "bribetab2-tab"
                  : `${
                      scale <= 100
                        ? "bribetab2-desktop"
                        : scale <= 125
                        ? "bribetab2"
                        : "bribetab2-big"
                    }`
              }  `}
            ></div>

            {activeTab !== tab2Id && (
              <div
                className={`absolute top-[1px] right-[1px] bottom-[4px] left-[1px] z-20 bg-black/30 backdrop-blur-[.5px] ${
                  windowSize?.width < 640
                    ? "bribetab2-mobile"
                    : windowSize?.width < 1024
                    ? "bribetab2-tab"
                    : windowSize?.width < 1280
                    ? "bribetab2-tab"
                    : `${
                        scale <= 100
                          ? "bribetab2-desktop"
                          : scale <= 125
                          ? "bribetab2"
                          : "bribetab2-big"
                      }`
                } `}
              ></div>
            )}

            <div
              className={`absolute z-10 top-[1px] right-[1px] ${
                activeTab === tab2Id ? "-bottom-[1px]" : "bottom-[1px]"
              } left-[1px] bg-[#23313a] text-white flex items-center justify-center ${
                windowSize?.width < 640
                  ? "bribetab2-mobile"
                  : windowSize?.width < 1024
                  ? "bribetab2-tab"
                  : windowSize?.width < 1280
                  ? "bribetab2-tab"
                  : `${
                      scale <= 100
                        ? "bribetab2-desktop"
                        : scale <= 125
                        ? "bribetab2"
                        : "bribetab2-big"
                    }`
              }`}
            >
              {tab2}
            </div>
          </div>
        )}
      </div>

      <div className="">{pannel}</div>
    </div>
  );
};

export default BribeComponent;
