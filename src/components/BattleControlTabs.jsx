// components/BattleControlTabs.jsx
import grid from "../assets/images/grid.png";
import CountDiv from "./CountDiv";
import honey from "../assets/images/honey.png";
import CancelButton from "./CancelButton";
import Polygon from "./Polygon";
import Select from "./Select";
import React, { useState } from "react";

const TabContent = ({
  type,
  windowSize,
  scale,
  onConfirm,
  onExtend,
  onUseItem,
  isBusy,
  // ✅ NEW dynamic inputs
  items = [],              // [{ tokenId, name, image, description }]
  minStake = 1,
  maxStake = 10000,
  sliderValue,
  iAmAttacker,
  finalized
}) => {
  // 🧮 Normalize incoming 18-decimal sliderValue (default to minStake)
  const normalizedDefault = sliderValue
    ? Number(sliderValue / 1e18)
    : Number(minStake || 1);

  if(sliderValue > 1) {
    minStake = normalizedDefault + 1;
  }
  const [value, setValue] = useState(normalizedDefault + 1);
  const [chosenItem, setChosenItem] = useState(null);

  React.useEffect(() => {
    const newNormalized = sliderValue
      ? Number(sliderValue) / 1e18
      : Number(minStake || 1);
    setValue(newNormalized);
  }, [sliderValue, minStake]);

  const handleSliderChange = (e) => {
    const newVal = Number(e.target.value);
    setValue(newVal);
  };

  // unified slider (for both desktop and mobile)
  const slider = (
    <>
      {windowSize.width > 1023 ? (
        <div className="pl-6 pr-4">
          <input
            type="range"
            className="custom-slider2 w-full"
            min={Math.max(1, Number(minStake || 1))}
            max={Math.max(1, Number(maxStake || 1))}
            value={value}
            onChange={handleSliderChange}
          />
        </div>
      ) : (
        <input
          type="range"
          className="custom-slider2-mobile w-full"
          min={Math.max(1, Number(minStake || 1))}
          max={Math.max(1, Number(maxStake || 1))}
          value={value}
          onChange={handleSliderChange}
        />
      )}
    </>
  );

  const disabledCls = isBusy ? "opacity-60 pointer-events-none" : "";

  const renderTab1 = () => (
    <div className={`flex flex-col gap-1 sm:w-[170px] lg:w-[220px] w-24 z-100 ${scale<=100 ? "xl:w-[330px]" : scale <=125 ? "xl:w-[290px]" : "xl:w-[190px]"}`}>
      <h3
        className={` sm:text-[9px] text-[4px] lg:text-[0.9rem] font-extrabold text-start ${scale<=100 ? "xl:text-[14px]" : scale <=125 ? "xl:text-[12px]" : "xl:text-[10px]"}`}
        style={{
          background: "linear-gradient(to top, #E1A61E, #FFFFFF)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        MATCH REQUIRED STAKE
      </h3>

      <CountDiv
        image={honey}
        height={` sm:h-5 h-2.5 lg:h-7 ${scale<=100 ? "xl:h-8" : scale <=125 ? "xl:h-8" : "xl:h-6"}`}
        bgImageSize={windowSize.width < 640 ? "13px 13px" : windowSize.width < 1024 ? "25px 25px" : windowSize.width < 1280 ? "32px 32px" : `${scale<=100 ? "38px 38px" : scale <=125 ? "36px 36px" : "28px 28px"}` }
        backgroundPosition={windowSize.width < 640 ? "-2px -1px"  : windowSize.width < 1024 ? "-3px -1px" : windowSize.width < 1280 ? "-2px 0px" : `${scale<=100 ? "-2.7px -0.5px" : scale <=125 ? "-2.2px 0.5px" : "-1.5px -0px"}`}
        width={` sm:w-5 w-2.5 lg:w-7 ${scale<=100 ? "xl:w-8" : scale <=125 ? "xl:w-8" : "xl:w-6"}`}
        count={`${value}`}
        countClass={` sm:text-[8px] lg:text-[0.6rem] text-[3px] ${scale<=100 ? "xl:text-[10px]" : scale <=125 ? "xl:text-[10px]" : "xl:text-[8px]"}`}
        extraClasses={`!bg-black sm:!min-w-20 !min-w-15 !py-[2px] ${scale<=100 ? "xl:!min-w-20" : scale <=125 ? "xl:!min-w-20" : "xl:!min-w-20"}`}
        rounded={"rounded-[15px]"}
        border={"p-[1px]"}
        isGrid={false}
      />

      {slider}
      <div className={`flex justify-end sm:gap-4 gap-1 mt-1 lg:mt-4.5 xl:mt-2 ${disabledCls}`}>
        <CancelButton
          noInset
          label={"Confirm"}
          disabled={!iAmAttacker || finalized==true}
          color={"bg-green-500"}
          labelClass={` sm:!text-[6px] !text-[4px] font-semibold lg:!text-[0.4rem]  ${scale<=100 ? "xl:!text-[10px]" : scale <=125 ? "xl:!text-[10px]" : "xl:!text-[6px]"}`}
          extraClasess={` font-semibold sm:!px-3 sm:!py-1 lg:!py-[3px] xl:!py-[2px] !px-2 !py-[2px] `}
          rounded={"!rounded-[15px]"}
          onClick={() => onConfirm?.(value)}
        />
        <CancelButton
          noInset
          label={"Cancel"}
          color={"bg-red-500"}
          labelClass={` sm:!text-[6px] !text-[4px] font-semibold lg:!text-[0.4rem] ${scale<=100 ? "xl:!text-[10px]" : scale <=125 ? "xl:!text-[10px]" : "xl:!text-[6px]"}`}
          extraClasess={` sm:!text-[6px] font-semibold sm:!px-3 lg:!py-[3px] xl:!py-[2px] sm:!py-1 !px-2 !py-[2px] ${scale<=100 ? "xl:!text-[10px]" : scale <=125 ? "xl:!text-[10px]" : "xl:!text-[8px]"}`}
          rounded={"!rounded-[15px]"}
        />
      </div>
    </div>
  );

  const renderTab2 = () => (
    <div className={`flex flex-col  sm:w-[170px] lg:w-[220px] w-24 gap-[2px] sm:gap-1 lg:gap-0 z-100 ${scale<=100 ? "xl:w-[330px]" : scale <=125 ? "xl:w-[290px]" : "xl:w-[190px]"}`}>
      <h3
        className={` sm:text-[9px] text-[4px] lg:text-[0.9rem]  xl:my-0  font-extrabold text-start ${scale<=100 ? "xl:text-[14px]" : scale <=125 ? "xl:text-[12px]" : "xl:text-[10px]"}`}
        style={{
          background: "linear-gradient(to top, #E1A61E, #FFFFFF)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        EXTEND STAKE
      </h3>
      <Select scale={scale} />
      <CountDiv
        image={honey}
        height={` sm:h-5 h-2.5 lg:h-7 ${scale<=100 ? "xl:h-8" : scale <=125 ? "xl:h-8" : "xl:h-6"}`}
        bgImageSize={windowSize.width < 640 ? "13px 13px" : windowSize.width < 1024 ? "25px 25px" : windowSize.width < 1280 ? "32px 32px" : `${scale<=100 ? "38px 38px" : scale <=125 ? "36px 36px" : "28px 28px"}` }
        backgroundPosition={windowSize.width < 640 ? "-2px -1px"  : windowSize.width < 1024 ? "-3px -1px" : windowSize.width < 1280 ? "-2px 0px" : `${scale<=100 ? "-2.7px -0.5px" : scale <=125 ? "-2.2px 0.5px" : "-1.5px -0px"}`}
        width={` sm:w-5 w-2.5 lg:w-7 ${scale<=100 ? "xl:w-8" : scale <=125 ? "xl:w-8" : "xl:w-6"}`}
        count={`${value}`}
        countClass={` sm:text-[8px] lg:text-[0.6rem] text-[3px] ${scale<=100 ? "xl:text-[10px]" : scale <=125 ? "xl:text-[10px]" : "xl:text-[8px]"}`}
        extraClasses={`!bg-black sm:!min-w-20 !min-w-15 !py-[2px] ${scale<=100 ? "xl:!min-w-20" : scale <=125 ? "xl:!min-w-20" : "xl:!min-w-20"}`}
        rounded={"rounded-[15px]"}
        border={"p-[1px]"}
        isGrid={false}
      />
      {slider}
      <div className={`flex justify-end gap-4 mt-1 ${disabledCls}`}>
        <CancelButton
          noInset
          label={"Execute"}
          disabled={!iAmAttacker || finalized==true}
          color={"bg-red-500"}
          labelClass={` sm:!text-[6px] !text-[4px] font-semibold lg:!text-[0.4rem]  ${scale<=100 ? "xl:!text-[10px]" : scale <=125 ? "xl:!text-[10px]" : "xl:!text-[6px]"}`}
          extraClasess={` font-semibold sm:!px-3 lg:!py-[3px] xl:!py-[2px] sm:!py-1 !px-2 !py-[2px] `}
          rounded={"!rounded-[15px]"}
          onClick={() => onExtend?.(value)}
        />
      </div>
    </div>
  );

  const renderTab3 = () => (
    <div
      className={`flex flex-col sm:w-[170px] lg:w-[220px] w-24 gap-[2px] lg:gap-2 sm:gap-1 z-100 ${
        scale <= 100
          ? "xl:w-[330px] xl:gap-1"
          : scale <= 125
          ? "xl:w-[290px] xl:gap-1"
          : "xl:w-[190px] xl:gap-1"
      }`}
    >
      <h3
        className={`sm:text-[9px] text-[4px] lg:text-[0.9rem] font-extrabold text-start ${
          scale <= 100
            ? "xl:text-[14px]"
            : scale <= 125
            ? "xl:text-[14px]"
            : "xl:text-[10px]"
        }`}
        style={{
          background: "linear-gradient(to top, #E1A61E, #FFFFFF)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        CHOOSE ITEM
      </h3>
  
      <div className="flex items-center gap-1 sm:gap-2 w-full overflow-x-auto scrollbar-hide py-1">
        <div className="flex flex-nowrap">
          {Array.isArray(items) &&
            items.length > 0 &&
            items.map((item, idx) => {
              const tokenId = item?.tokenId ?? idx;
              const uniqueId = `${tokenId}-${idx}`; // ✅ unique per index
              const selected = chosenItem === uniqueId; // ✅ compare by unique ID
  
              const wCls = `sm:w-8 w-4 lg:w-10 ${
                scale <= 100 ? "xl:w-14" : scale <= 125 ? "xl:w-14" : "xl:w-9"
              }`;
              const hCls = `sm:h-7 h-3.5 lg:h-9 ${
                scale <= 100 ? "xl:h-12" : scale <= 125 ? "xl:h-12" : "xl:h-8"
              }`;
  
              return (
                <div
                  key={uniqueId}
                  onClick={() => setChosenItem((prev) => (prev === uniqueId ? null : uniqueId))} // ✅ select by unique id
                  className={`relative flex-shrink-0 ${wCls} ${hCls} cursor-pointer transition-transform duration-200 ${
                    selected ? "scale-105" : "hover:scale-105"
                  }`}
                >
                  <div className={`relative ${wCls} ${hCls} overflow-hidden rounded-md`}>
                    <Polygon
                      image={item.image}
                      name={item.name}
                      description={item.description}
                      width={wCls}
                      height={hCls}
                      bgColor={"bg-blue-900"}
                      border={`inset-[1px] sm:inset-[2px] ${
                        scale <= 100
                          ? "xl:inset-[3px]"
                          : scale <= 125
                          ? "xl:inset-[3px]"
                          : "xl:inset-[3px]"
                      }`}
                    />
  
                    {item?.image && (
                      <img
                        src={item.image}
                        alt={item?.name || `Item ${tokenId}`}
                        className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none select-none"
                        draggable={false}
                      />
                    )}
  
                    {selected && (
                      <div className="absolute inset-0 z-20 bg-black/40 flex items-center justify-center rounded-md">
                        <div className="bg-yellow-400 text-black text-[6px] sm:text-[8px] font-extrabold px-1.5 py-[1px] rounded-md">
                          SELECTED
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
  
      <div className={`flex justify-end gap-4 mt-1 lg:mt-6 xl:mt-4 ${disabledCls}`}>
        <CancelButton
          noInset
          label={"Use Item!"}
          disabled={!iAmAttacker || finalized==true}
          color={"bg-green-500"}
          labelClass={`sm:!text-[6px] !text-[4px] font-semibold lg:!text-[0.4rem] ${
            scale <= 100
              ? "xl:!text-[10px]"
              : scale <= 125
              ? "xl:!text-[10px]"
              : "xl:!text-[6px]"
          }`}
          extraClasess={`font-semibold sm:!px-3 sm:!py-1 lg:!py-[3px] xl:!py-[2px] !px-2 !py-[2px]`}
          rounded={"!rounded-[15px]"}
          onClick={() => {
            const selectedItem = items.find(
              (it, i) => `${it?.tokenId ?? i}-${i}` === chosenItem
            );
            onUseItem?.(selectedItem); // ✅ returns the actual item object
          }}
        />
      </div>
    </div>
  );
  

  switch (type) {
    case "defender": return renderTab1();
    case "counter": return renderTab2();
    case "item": return renderTab3();
    default: return null;
  }
};

const TabButton = ({ tab, activeTab, setActiveTab, label, scale }) => {
  const isActive = activeTab === tab;
  const positionStyles = {
    defender: ` absolute -left-[8px] sm:-left-[14px] lg:-left-[19.5px]  ${scale<=100 ? "xl:-left-[4px]" : scale <=125 ? "xl:-left-[12px]" : "xl:-left-[1px]"}`,
    counter: `absolute -left-[10.5px] sm:-left-[17px] lg:-left-[16px]  ${scale<=100 ? "xl:-left-[11px]" : scale <=125 ? "xl:-left-[11px]" : "xl:-left-[13px]"}`,
    item: `absolute -left-[13.5px] sm:-left-[15px] lg:-left-[10px] ${scale<=100 ? "xl:-left-[8.5px]" : scale <=125 ? "xl:-left-[9px]" : "xl:-left-[10.5px]"}`
  };

  const widthStyles = {
    defender: "",
    counter: `w-8 sm:w-[60px] lg:w-[80px]  ${scale<=100 ? "xl:w-24" : scale <=125 ? "xl:w-24" : "xl:w-24"}`,
    item: `w-7 sm:w-[50px] lg:w-[60px]  ${scale<=100 ? "xl:w-[85px]" : scale <=125 ? "xl:w-[85px]" : "xl:w-[85px]"}`
  };

  return (
    <div
      className={`${
        isActive
          ? `battleTabsBorder  py-1 pl-1 pr-0 rounded-bl-[13px] sm:rounded-bl-[25px] ${scale<=100 ? "xl:pl-2 xl:py-2" : scale <=125 ? "xl:pl-2 xl:py-2" : "xl:pl-2 xl:py-1.5"} ${positionStyles[tab]}`
          : `battleInactiveTabsBorder p-[1px]  rounded-bl-[20px] ${scale<=100 ? "xl:p-[3px]" : scale <=125 ? "xl:p-[3px]" : "xl:p-[3px]"}`
      } battleTabs relative z-0 rounded-[6px] rounded-tl-[8px] cursor-pointer ${tab === "item" ? "ml-2" : ""}`}
      onClick={() => setActiveTab(tab)}
    >
      <div
        className={`bg-[#197E94] battleTabsInside relative z-10 overflow-hidden ${
          isActive ? "" : "rounded-[6px]"
        } rounded-tl-[8px] rounded-bl-[17px] ${widthStyles[tab]}`}
        style={{ boxShadow: "inset 0 4px 12px rgba(0, 0, 0, 0.8)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `url(${grid})`,
            backgroundPosition: "bottom",
            backgroundRepeat: "no-repeat",
            backgroundSize: "100% 100%",
            opacity: 0.3,
          }}
        />
        <div
          className={` py-0.5 px-1 pl-1.5 lg:pl-4 font-extrabold  sm:text-[8px] text-[3px] italic relative lg:text-[0.7rem] ${scale<=100 ? "xl:px-3xl:text-[12px] xl:pl-4" : scale <=125 ? "xl:px-3 xl:text-[12px] xl:pl-4" : "xl:px-3 xl:text-[8px] xl:pl-4"} ${isActive ? "text-center" : "flex flex-col items-end"}`}
        >
          <div
            style={{
              background: "linear-gradient(to right, #E1A61E, #FFFCF1)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {label}
          </div>
          <div
            className={`sm:h-[2px] h-[1px] ${scale<=100 ? "xl:h-[2px]" : scale <=125 ? "xl:h-[2px]" : "xl:h-[2px]"}`}
            style={{ background: "linear-gradient(to left, #FFFCF1, #e1a61e52)" }}
          />
        </div>
      </div>
    </div>
  );
};

const BattleControlTabs = ({
  activeTab,
  setActiveTab,
  windowSize,
  scale,
  onConfirm,
  onExtend,
  onUseItem,
  isBusy,
  // ✅ NEW optional props to make it dynamic without UI changes:
  items,
  minStake,
  maxStake,
  sliderValue,
  isIAmAttacker,
  iAmAttacker,
  finalized
}) => {
  if(isIAmAttacker) {
    if(iAmAttacker) {
      iAmAttacker = true;
    }
  }

  return (
    <div className="relative">
      <div className={`battleControlBorder battleControl z-0  p-1  sm:w-[250px] lg:w-[320px] w-[150px] ${scale<=100 ? "xl:w-[440px] xl:p-2" : scale <=125 ? "xl:w-[400px] xl:p-2" : "xl:w-[280px] xl:p-1.5"}`}>
        <div
          className={`bg-[#197E94]  sm:h-26 h-14 battleControl relative z-10 lg:h-36 overflow-hidden ${scale<=100 ? "xl:h-36" : scale <=125 ? "xl:h-32" : "xl:h-26"}`}
          style={{ boxShadow: "inset 0 4px 12px rgba(0, 0, 0, 0.8)" }}
        >
          <div
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: `url(${grid})`,
              backgroundPosition: "bottom",
              backgroundRepeat: "no-repeat",
              backgroundSize: "100% 100%",
              opacity: 0.3,
            }}
          />
        </div>
        <div className="absolute inset-0 flex items-start justify-center z-20 flex-col gap-2  pl-7 lg:pl-10">
          <TabContent
            type={activeTab}
            windowSize={windowSize}
            scale={scale}
            onConfirm={onConfirm}
            onExtend={onExtend}
            onUseItem={onUseItem}
            isBusy={isBusy}
            // ✅ pass through to keep UI but make behavior dynamic
            items={items}
            minStake={minStake}
            maxStake={maxStake}
            sliderValue={sliderValue}
            iAmAttacker={iAmAttacker}
            finalized={finalized}
          />
        </div>
      </div>

      <div className={`absolute  sm:-left-[43px] -left-[22px] lg:-left-[65px] inset-0 flex items-center justify-center z-20 flex-col sm:gap-2 gap-1 lg:gap-4 w-fit ${scale<=100 ? "xl:-left-[85px] xl:gap-2" : scale <=125 ? "xl:-left-[85px] xl:gap-2" : "xl:-left-[85px] xl:gap-2"}`}>
        <TabButton tab="defender" activeTab={activeTab} setActiveTab={setActiveTab} label="DEFFENDER" scale ={scale} />
        <TabButton tab="counter" activeTab={activeTab} setActiveTab={setActiveTab} label="COUNTER" scale ={scale} />
        <TabButton tab="item" activeTab={activeTab} setActiveTab={setActiveTab} label="ITEM" scale ={scale} />
      </div>
    </div>
  );
};

export default BattleControlTabs;