import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import attentionSvg from "../assets/attention.svg";
import CancelButton from "./CancelButton";

const TEXT_STYLE = {
  color: "white",
  WebkitTextStroke: ".4px black",
  textShadow: `
    -.4px -.4px 0 black,
     .4px -.4px 0 black,
    -.4px  .4px 0 black,
     .4px  .4px 0 black
  `,
};

export default function AttentionPopOut({ isOpen, onClose, onConfirm }) {
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsLandscape(w > h); // any landscape → rotate
    };

    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);

    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
    };
  }, []);

  if (!isOpen) return null;

  // Wrapper: rotates whole block in landscape
  const wrapperStyle = isLandscape
    ? {
        transform: "rotate(90deg)",
        transformOrigin: "center center",
        width: "100vh",
        height: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }
    : {};

  // Inner: un-rotate the modal content so it looks upright
  const innerStyle = isLandscape
    ? {
        transform: "rotate(-90deg)",
        transformOrigin: "center center",
      }
    : {};

  return createPortal(
    <div className="fixed inset-0 z-[11000] bg-black/80 flex items-center justify-center p-4">
      {/* Click outside to close */}
      <div
        className="absolute inset-0"
        onClick={onClose}
        style={{ background: "transparent" }}
      />

      {/* Rotating wrapper */}
      <div style={wrapperStyle}>
        {/* Un-rotated content */}
        <div style={innerStyle}>
          <div
            className="
              attention-modal
              w-[90vw] max-w-[500px]
              max-h-[90vh]
              bg-contain bg-center bg-no-repeat
              overflow-y-auto
              flex flex-col items-center
              py-10 px-4
            "
            style={{ backgroundImage: `url(${attentionSvg})` }}
          >
            <h3
              className="font-extrabold text-[20px] sm:text-[28px] text-center mb-6"
              style={TEXT_STYLE}
            >
              ATTENTION!
            </h3>

            <p className="text-[16px] sm:text-[20px] text-black text-center font-medium w-[90%] max-w-[380px]">
              With conformation of this vote your Baka's will be stacked
              throughout the whole game.
            </p>

            <div className="flex justify-center items-center gap-6 mt-10 mb-4">
              <CancelButton
                onClick={onConfirm}
                color="bg-green-500"
                rounded="!rounded-[10px]"
                label={
                  <span
                    style={TEXT_STYLE}
                    className="font-extrabold text-[14px]"
                  >
                    CONFIRM
                  </span>
                }
              />

              <CancelButton
                onClick={onClose}
                color="bg-red-500"
                rounded="!rounded-[10px]"
                label={
                  <span
                    style={TEXT_STYLE}
                    className="font-extrabold text-[14px]"
                  >
                    CANCEL
                  </span>
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
