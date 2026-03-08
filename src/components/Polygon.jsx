// src/components/Polygon.jsx
import { useState } from "react";
import grid from "../assets/images/grid.png";

const Polygon = ({
  width,
  height,
  heading,
  bgColor,
  noBg = false,
  border,
  image,
  name,           // hover title
  description,    // hover description
}) => {
  const [hover, setHover] = useState(false);

  return (
    <div
      className={`relative ${width ? width : "w-[75px]"} ${height ? height : "h-16"} group z-50`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ overflow: "visible" }}  // allow tooltip to escape
    >
      {/* Outer golden frame */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-50 to-yellow-400 polygon-hexagon" />

      {/* Inner background (kept overflow-hidden to clip the image only) */}
      <div
        className={`absolute ${border ? border : "inset-[6px]"} ${
          bgColor ? bgColor : "bg-[#00563f]"
        } polygon-hexagon text-white flex items-center justify-center overflow-hidden`}
      >
        {/* Grid texture */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: noBg ? undefined : `url(${grid})`,
            backgroundSize: "30% 50%",
            backgroundPosition: "center",
            filter: "blur(.5px)",
            boxShadow:
              "inset 0px 0px 4px 2px rgba(0, 0, 0, 0.5), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5)",
          }}
        />

        {/* Image (fits inside hex) */}
        {image ? (
          <img
            src={image}
            alt="item"
            className="absolute inset-0 w-full h-full object-cover polygon-hexagon transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="relative z-10">{heading}</div>
        )}
      </div>

      {/* Tooltip OUTSIDE the overflow-hidden hex, high z-index */}
      {hover && (
        <div
          className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-[220px] bg-[#0b192b]/95 text-white text-xs rounded-lg p-3 shadow-lg backdrop-blur-md border border-[#00FFD1]/30 z-[9999]"
        >
          <p className="font-bold text-[13px] text-[#00FFD1] mb-1 text-center">
            {name || "Unknown Item"}
          </p>
          <p className="text-[11px] text-gray-200 leading-snug text-center">
            {description || "No description available."}
          </p>
          <div className="absolute left-1/2 top-full -translate-x-1/2 w-3 h-3 bg-[#0b192b]/95 border-b border-r border-[#00FFD1]/30 rotate-45" />
        </div>
      )}
    </div>
  );
};

export default Polygon;
