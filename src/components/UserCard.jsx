import React from "react";

const UserCard = ({
  image,
  bgColor,
  height,
  width,
  imageSize,        // e.g. "110px 110px" (kept, still works)
  bgImage,
  outerShadow = false,
  rounded,
  gradientHeight,
  gradientWidth,
  gradientBorder,
  customShadow,

  // ✅ NEW (non-breaking)
  imageFit = "auto",        // "auto" (default uses imageSize), or "contain" | "cover"
  imagePosition,            // optional override, e.g. "center center"
}) => {
  // decide primary background-size for the main image layer
  const primaryBgSize =
    imageFit === "contain"
      ? "contain"
      : imageFit === "cover"
      ? "cover"
      : imageSize || (bgImage ? "100px 100px" : "130px 130px");

  // decide background-position for the main image layer
  const primaryBgPos =
    imagePosition ??
    (imageFit === "contain" ? "center center" : "bottom center");

  return (
    <div
      className={`${gradientBorder ? gradientBorder : "p-[4px]"} ${
        rounded ? rounded : "rounded-xl"
      } bg-gradient-to-r ${gradientWidth ? gradientWidth : ""} ${
        gradientHeight ? gradientHeight : ""
      } gradient-border`}
      style={{
        boxShadow: outerShadow
          ? "4px 4px 10px rgba(0, 0, 0, 1)"
          : customShadow
          ? "2px 2px 6px rgba(0, 0, 0, 1)"
          : "none",
      }}
    >
      <div
        className={`${height ? height : "h-[140px]"} ${
          width ? width : "w-[140px]"
        } ${rounded ? rounded : "rounded-xl"} ${
          bgColor ? bgColor : ""
        } bg-no-repeat relative overflow-hidden`}
        style={{
          backgroundImage: bgImage
            ? `url(${image}), url(${bgImage})`
            : `url(${image})`,
          backgroundSize: bgImage
            ? `${primaryBgSize}, 750% 250%`
            : primaryBgSize,
          backgroundPosition: bgImage
            ? `${primaryBgPos}, center`
            : primaryBgPos,
          backgroundRepeat: bgImage ? "no-repeat, no-repeat" : "no-repeat",
          boxShadow:
            "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5)",
        }}
      ></div>
    </div>
  );
};

export default UserCard;
