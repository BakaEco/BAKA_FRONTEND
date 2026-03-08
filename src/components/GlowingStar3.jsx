const GlowingStar3 = ({ windowSize, scale }) => {
  return (
    <div
      className={`starburst w-12 h-12 sm:w-16 sm:h-16 lg:w-24 lg:h-24   ${
        scale <= 100
          ? "xl:w-26 xl:h-26"
          : scale <= 125
          ? "xl:w-20 xl:h-20"
          : "xl:w-16 xl:h-16"
      }`}
    >
      <div className="beam2 rotate-45"></div>
      <div className="beam2 rotate-150"></div>
      <div className="beam3 rotate-120"></div>
      <div className="beam3 rotate-0"></div>
      <div className="beam3 rotate-60"></div>
      <div className="beam3 rotate-91"></div>
    </div>
  );
};

export default GlowingStar3;
