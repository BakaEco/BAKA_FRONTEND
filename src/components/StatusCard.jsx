// src/components/StatusCard.jsx
import { useEffect, useState, useCallback, useMemo } from "react";
import useDisplayScaling from "../hooks/useDisplayScale";

const GRADIENT_BG = {
  background: "linear-gradient(to bottom, white 10%, #8E8689 95%)",
};

const NAME_GRADIENT = {
  backgroundImage: "linear-gradient(to bottom, #4483FF 31%, #294F99 86%)",
};

/* -------------------------  TEXT CLAMP HELPERS  ------------------------- */

const Clamp1 = ({ className = "", titleText = "", children }) => (
  <span
    className={`block truncate ${className}`}
    title={titleText || (typeof children === "string" ? children : "")}
  >
    {children}
  </span>
);

const Clamp2 = ({ className = "", titleText = "", children }) => (
  <span
    className={`block overflow-hidden text-ellipsis ${className}`}
    style={{
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
    }}
    title={titleText || (typeof children === "string" ? children : "")}
  >
    {children}
  </span>
);

/* -----------------------------  AVATAR  ----------------------------- */

const Avatar = ({
  image,
  size,
  rounded,
  pad = "p-[2px]",
  left = "-left-1",
}) => (
  <div className={`${pad} ${rounded} bg-gradient-to-r gradient-border absolute ${left}`}>
    <div
      className={`${size} rounded-[3px] sm:rounded-[12px] bg-center bg-no-repeat`}
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "100% 100%",
      }}
    />
  </div>
);

/* -----------------------------  NAME  ----------------------------- */

const Name = ({ children, size, width }) => (
  <h1
    className={`text-transparent bg-clip-text font-bold ${size} ${width || ""}`}
    style={NAME_GRADIENT}
  >
    {children}
  </h1>
);

/* -----------------------------  COMPONENT  ----------------------------- */

const StatusCard = ({ image, name, status, storyHeading, description }) => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  const displayScale = useDisplayScaling();
  const scale = displayScale * 100;

  /* Window Resize Listener */
  useEffect(() => {
    let timeoutId = null;

    function handleResize() {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWindowSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      }, 100);
    }

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  const desc = String(description || "");

  /* -----------------------------  MOBILE  ----------------------------- */
  const sizeMobile = useMemo(
    () => (
      <div
        className="flex items-center justify-start gap-2 rounded-[4px] px-3 py-2 min-w-50 relative h-[34px]"
        style={GRADIENT_BG}
      >
        <Avatar image={image} size="h-9 w-9" rounded="!rounded-[6px]" />

        {/* spacing increased slightly (pl-7 → pl-8) */}
        <div className="flex justify-start items-center w-[30vh] pl-8 min-w-0">
          <div className="flex flex-col min-w-0">
            <Name size="text-[8px]">
              <Clamp1>{name}</Clamp1>
            </Name>
            <Clamp1 className="text-[4px] font-medium text-black/80">
              {status}
            </Clamp1>
          </div>

          <div className="flex flex-col justify-start ml-5 min-w-0">
            <Name size="text-[8px]">
              <Clamp1>{storyHeading}</Clamp1>
            </Name>
            <Clamp1 className="text-[5px] w-28 text-black/80" titleText={desc}>
              {desc}
            </Clamp1>
          </div>
        </div>
      </div>
    ),
    [image, name, status, storyHeading, desc]
  );

  /* -----------------------------  TABLET  ----------------------------- */
  const sizeTab = useMemo(
    () => (
      <div
        className="flex items-center justify-start gap-2 rounded-[4px] px-3 py-2 min-w-50 relative h-[8vw] ml-2"
        style={GRADIENT_BG}
      >
        <Avatar image={image} size="h-14 w-14" rounded="!rounded-[10px]" />

        <div className="flex justify-start items-center w-[45vh] pl-16 min-w-0">
          <div className="flex flex-col min-w-0">
            <Name size="text-[12px]" width="w-16 leading-3.5">
              <Clamp1>{name}</Clamp1>
            </Name>
            <Clamp1 className="text-[7px] font-medium text-black/80">{status}</Clamp1>
          </div>

          <div className="flex flex-col justify-start ml-6 min-w-0">
            <Name size="text-[10px]">
              <Clamp1>{storyHeading}</Clamp1>
            </Name>
            <Clamp1 className="text-[7px] w-40 text-black/80" titleText={desc}>
              {desc}
            </Clamp1>
          </div>
        </div>
      </div>
    ),
    [image, name, status, storyHeading, desc]
  );

  /* -----------------------------  DESKTOP  ----------------------------- */
  const sizeDesktop = useMemo(
    () => (
      <div
        className="flex items-center justify-start pl-24 gap-2 rounded-xl px-3 py-2 max-w-[60vw] relative h-[7vh]"
        style={GRADIENT_BG}
      >
        <Avatar image={image} size="h-20 w-20" rounded="rounded-xl" />

        <div className="flex justify-start items-center w-[43vw] pl-2 min-w-0">
          <div className="min-w-0">
            <Name size="text-[14px]">
              <Clamp1>{name}</Clamp1>
            </Name>
            <Clamp1 className="text-[10px] font-medium text-black/80">{status}</Clamp1>
          </div>

          <div className="pl-10 flex flex-col justify-start min-w-0">
            <Name size="text-[12px]">
              <Clamp1>{storyHeading}</Clamp1>
            </Name>
            <Clamp1 className="text-[8px] w-44 text-black/80" titleText={desc}>
              {desc}
            </Clamp1>
          </div>
        </div>
      </div>
    ),
    [image, name, status, storyHeading, desc]
  );

  /* -------------------------  BIG DESKTOP  ------------------------- */
  const sizeBigDesktop = useMemo(
    () => (
      <div
        className={`flex items-center justify-end gap-2 rounded-xl px-3 py-2 max-w-[40vw] relative ${
          scale <= 100 ? "h-[8vh]" : scale <= 125 ? "h-[8vh]" : "h-[9vh]"
        }`}
        style={GRADIENT_BG}
      >
        <Avatar
          image={image}
          size={`${
            scale <= 100
              ? "xl:h-[7.5vh] xl:w-[7.5vh]"
              : scale <= 125
              ? "h-[7.5vh] w-[7.5vh]"
              : "h-[8.5vh] w-[8.5vh]"
          }`}
          rounded="rounded-xl"
        />

        <div
          className={`flex justify-start items-center w-[43vw] ${
            scale <= 100 ? "pl-22" : scale <= 125 ? "pl-16" : "pl-14"
          } min-w-0`}
        >
          <div className="min-w-0">
            <Name
              size={`${scale <= 100 ? "text-[18px]" : scale <= 125 ? "text-[14px]" : "text-[10px]"}`}
            >
              <Clamp1>{name}</Clamp1>
            </Name>
            <Clamp1 className={`${scale <= 100 ? "text-[12px]" : "text-[8px]"} font-medium text-black/80`}>
              {status}
            </Clamp1>
          </div>

          <div
            className={`${
              scale <= 100 ? "pl-20" : scale <= 125 ? "pl-20" : "pl-14"
            } flex flex-col justify-start min-w-0`}
          >
            <Name size={`${scale <= 100 ? "text-[14px]" : "text-[12px]"}`}>
              <Clamp1>{storyHeading}</Clamp1>
            </Name>

            <Clamp2
              className={`${scale <= 100 ? "text-[8px]" : "text-[6px]"} w-44 text-black/80`}
              titleText={desc}
            >
              {desc}
            </Clamp2>
          </div>
        </div>
      </div>
    ),
    [image, name, status, storyHeading, desc, scale]
  );

  /* -------------------------  RENDER PICKER  ------------------------- */
  const renderComponent = useCallback(() => {
    if (windowSize.width < 640) return sizeMobile;
    if (windowSize.width < 1024) return sizeTab;
    if (windowSize.width < 1280) return sizeDesktop;
    return sizeBigDesktop;
  }, [windowSize.width, sizeMobile, sizeTab, sizeDesktop, sizeBigDesktop]);

  return renderComponent();
};

export default StatusCard;
