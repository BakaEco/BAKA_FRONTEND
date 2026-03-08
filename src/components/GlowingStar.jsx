import React from "react";

const GlowingStar = ({ windowSize, scale }) => {
  return (
    <div
      className={`starburst w-[14.5vw] h-[14.5vw] sm:w-[22vw] sm:h-[22vw]   ${
        scale <= 100
          ? "xl:w-48 xl:h-48"
          : scale <= 125
          ? "xl:w-[21vh] xl:h-[21vh]"
          : "xl:w-[19vh] xl:h-[19vh]"
      }`}
    >
      <div className="beam rotate-45"></div>
      <div className="beam rotate-90"></div>
    </div>
  );
};

export default GlowingStar;
