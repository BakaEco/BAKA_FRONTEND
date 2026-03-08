import React, { useEffect, useState } from "react";
import grid from "../assets/images/grid.png";
import pattern from "../assets/images/patern.png";
import { HiX } from "react-icons/hi";
import useDisplayScaling from "../hooks/useDisplayScale";

const NotificationModal = ({
  tab,
  tab2,
  notifications,   // array of <NotificationDetails .../>
  setActiveTab,
  activeTab,
  open,
  setModal,
}) => {
  if (!open) return null;

  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  useEffect(() => {
    setScale(displayScale * 100);
  }, [displayScale]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div
        className={`relative w-[450px] md:w-[550px] lg:w-[55vh] lg:h-[65vw] max-h-[70vw] overflow-y-visible shadow-lg p-6 border-[4px] bg-[#23313a] border-yellow-50 rounded-none ${
          scale <= 100
            ? "xl:w-[900px] xl:max-h-[70vh]"
            : scale <= 125
            ? "xl:w-[900px] xl:max-h-[72vh]"
            : "xl:w-[650px] xl:max-h-[70vh]"
        }`}
        style={{
          boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          backgroundImage: `url(${grid}) , url(${pattern})`,
          backgroundRepeat: "no-repeat, no-repeat",
          backgroundPosition: "top left, bottom right",
          backgroundSize: "800% 800% cover",
          backgroundBlendMode: "multiply",
        }}
      >
        <div className="flex justify-start absolute -left-1 -top-7.5 sm:-top-10">
          {tab && (
            <div
              className="relative sm:w-[150px] w-[120px] xl:w-[220px] h-[30px] sm:h-[40px] cursor-pointer"
              onClick={() => setActiveTab?.(tab)}
            >
              <div
                className={`absolute inset-0 z-0 ${
                  activeTab === tab ? "bg-yellow-50" : ""
                } tab1-border tab1`}
              />
              {activeTab !== tab && (
                <div className="absolute top-[3px] right-[4px] bottom-[4px] left-[4px] z-20 bg-black/30 backdrop-blur-[.5px] tab1" />
              )}
              <div
                className={`absolute z-10 top-[3px] right-[4px] ${
                  activeTab === tab ? "-bottom-[1px]" : "bottom-[4px]"
                } left-[4px] tab1 bg-[#23313a] text-white flex items-center justify-start text-[10px] sm:text-base px-5`}
                style={{
                  boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
                  backgroundImage: `url(${pattern})`,
                  backgroundRepeat: "no-repeat, no-repeat",
                  backgroundPosition: "top left, bottom right",
                  backgroundSize: "400%, 200%",
                  backgroundBlendMode: "multiply",
                }}
              >
                {tab}
              </div>
            </div>
          )}

          {tab2 && (
            <div
              className="relative w-[150px] sm:w-[240px] h-[30px] sm:h-[40px] cursor-pointer"
              onClick={() => setActiveTab?.(tab2)}
            >
              <div
                className={`absolute z-0 inset-0 ${
                  activeTab === tab2 ? "bg-yellow-50" : ""
                } tab2-border tab2`}
              />
              {activeTab !== tab2 && (
                <div className="absolute top-[3px] right-[3px] bottom-[4px] left-[5px] z-20 bg-black/30 backdrop-blur-[.5px] tab2" />
              )}
              <div
                className={`absolute z-10 top-[3px] right-[5px] ${
                  activeTab === tab2 ? "-bottom-[1px]" : "bottom-[4px]"
                } left-[5px] tab2 bg-[#23313a] text-white flex items-center justify-center text-[10px] sm:text-base`}
                style={{
                  boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
                  backgroundImage: `url(${pattern})`,
                  backgroundRepeat: "no-repeat, no-repeat",
                  backgroundPosition: "top left, bottom right",
                  backgroundSize: "420%, 200%",
                  backgroundBlendMode: "multiply",
                }}
              >
                {tab2}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setModal(false)}
          className="absolute -top-10 right-0 text-white bg-[#D92121] rounded-full cursor-pointer w-6 h-6 flex items-center justify-center text-xs"
          style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
        >
          <HiX size={14} />
        </button>

        <div
          className={`flex flex-col max-h-[40vw] lg:max-h-[57vw] overflow-y-auto custom-scrollbar ${
            scale <= 100
              ? "pr-6 mt-10 xl:max-h-[60vh] gap-2"
              : scale <= 125
              ? "pr-6 mt-10 xl:max-h-[60vh] gap-2"
              : "pr-4 mt-4 xl:max-h-[55vh] gap-2"
          }`}
        >
          {notifications}
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
