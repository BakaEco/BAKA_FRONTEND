// UserDetailCard.jsx (your version with tiny tweaks)
import UserCard from "./UserCard";
import userFallback from "../assets/images/user1.png";
import { Link } from "react-router-dom";

const UserDetailCard = ({
  image,
  imgUrl,            // url from API
  height,
  width,
  imageSize,
  title,
  description,
  bgColor,
  imageBgColor,
  cardWidth,
  noWidth,
  textColor,
  rounded,
  extraclasses,
  gradientHeight,
  gradientWidth,
  gradientBorder,
  bgImage,
  gradientRounded,
  onClick,
  to,
  ableClick,
}) => {
  const resolvedImage =
    (typeof imgUrl === "string" && imgUrl.trim() !== "")
      ? imgUrl
      : (typeof image === "string" && image?.trim() !== "")
        ? image
        : userFallback;

  const Body = (
    <>
      <UserCard
        image={resolvedImage}
        height={height}
        width={width}
        imageSize={imageSize}
        imageFit="cover"                     // ✅ key line for NFTs
        bgColor={imageBgColor}
        rounded={gradientRounded ? gradientRounded : rounded}
        gradientHeight={gradientHeight}
        gradientWidth={gradientWidth}
        gradientBorder={gradientBorder}
        bgImage={bgImage}
      />
      <div className={`${noWidth ? "" : "w-[140px]"} flex flex-col xl:gap-0 pt-1`}>
        <p className={`${textColor ? textColor : "text-white"} text-[12px] font-bold !text-left`}>
          {title}
        </p>
        <div className={`flex items-center ${textColor ? textColor : "text-white"} !pt-0 !text-left`}>
          {description}
        </div>
      </div>
    </>
  );

  return (
    <div
      className={`relative ${rounded ? rounded : "rounded-3xl"} ${bgColor ? bgColor : "bg-black"} ${
        extraclasses ? extraclasses : "flex flex-col justify-center items-center py-3 !px-3"
      }`}
      style={{ boxShadow: "4px 4px 10px rgba(0, 0, 0, 0.4)" }}
    >
      {ableClick && (
        <div
          className="bg-transparent w-full h-full z-80 absolute top-0 cursor-pointer"
          onClick={() => onClick?.(true)}
        />
      )}

      {to ? <Link to={to}>{Body}</Link> : <div>{Body}</div>}
    </div>
  );
};

export default UserDetailCard;
