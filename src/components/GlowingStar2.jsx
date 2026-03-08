const GlowingStar2 = ({ windowSize, scale }) => {
  return (
    <div
      className={`starburst w-4 h-4 sm:w-5 sm:h-5  lg:h-7 lg:w-7  ${
        scale <= 100
          ? "xl:w-5 xl:h-5"
          : scale <= 125
          ? "xl:w-5 xl:h-5"
          : "xl:w-4 xl:h-4"
      }`}
    >
      <div className="beam2 rotate-50"></div>
      <div className="beam2 rotate-135"></div>
      <div className="beam3 rotate-0"></div>
    </div>
  );
};

export default GlowingStar2;
