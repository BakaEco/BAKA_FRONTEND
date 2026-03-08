import grid from "../assets/images/grid.png";

const CountDiv = ({
  image,
  count,
  backgroundPosition,
  bgColor,
  width,
  height,
  bgImageSize,
  extraClasses,
  rounded,
  countClass,
  border,
  onClick,
  gradientWidth,
  icon = false,
  noBg = false,
  isGrid = true,
  customPosition,
  noShadow = false,
}) => {
  return (
    <div
      className={` ${gradientWidth ? gradientWidth : ""}  ${
        border ? border : "p-[3px]"
      } ${
        rounded ? rounded : "rounded-xl"
      } bg-gradient-to-r from-yellow-50 to-yellow-400 `}
    >
      <div
        className={`flex items-center justify-end gap-2 bg-blue-900 ${
          rounded ? rounded : "rounded-xl"
        } px-3 py-2 relative ${extraClasses}`}
        onClick={() => {
          onClick ? onClick() : () => {};
        }}
      >
        {isGrid && (
          <div
            className="absolute inset-0 z-10"
            style={{
              backgroundImage: `url(${grid})`,
              backgroundSize: "200% 300%",
              backgroundPosition: "center",
              filter: "blur(.5px)",
            }}
          ></div>
        )}
        <div
          className={`${border ? border : "p-[3px]"} rounded-full ${
            noBg
              ? "!border-none -left-4 -top-2 "
              : "bg-gradient-to-r from-yellow-50 to-yellow-400 "
          } ${customPosition ? customPosition : ""} absolute -left-2`}
        >
          {icon ? (
            <div
              className={`${width ? width : "w-16"} ${
                height ? height : " h-16"
              }  relative rounded-full ${
                bgColor ? bgColor : noBg ? "bg-transparent" : "bg-[#4BE0B5]"
              } 
                bg-center bg-no-repeat bg-contain flex justify-center items-center `}
              style={{
                boxShadow:
                  "inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5), inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset -4px 0px 4px -2px rgba(0, 0, 0, 0.5)",
              }}
            >
              {image}
              <span className="sm:h-2 sm:w-2 h-1.5 w-1.5 bg-[#4BE0B5] rounded-full absolute top-1/2 xl:-translate-y-[140%] -translate-y-[120%] right-1/2 translate-x-[130%] xl:translate-x-[250%]"></span>
            </div>
          ) : (
            <div
              className={`${width ? width : "w-16"} ${
                height ? height : " h-16"
              } rounded-full  ${
                bgColor ? bgColor : noBg ? "bg-transparent" : "bg-[#4BE0B5]"
              }
                bg-center bg-no-repeat flex justify-center items-center bg-contain`}
              style={{
                backgroundImage: `url(${image})`,
                backgroundSize: bgImageSize ? bgImageSize : "68px 68px",
                backgroundPosition: backgroundPosition
                  ? backgroundPosition
                  : "0px 0px",
                boxShadow: noShadow
                  ? ""
                  : "inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5), inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset -4px 0px 4px -2px rgba(0, 0, 0, 0.5)",
              }}
            ></div>
          )}
        </div>

        <span
          className={`text-white font-medium ${countClass ? countClass : ""} `}
        >
          {count}
        </span>
      </div>
    </div>
  );
};

export default CountDiv;
