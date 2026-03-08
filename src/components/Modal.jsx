import React, { useEffect, useState } from "react";
import useDisplayScaling from "../hooks/useDisplayScale";
import { HiX } from "react-icons/hi";

const Modal = ({ isOpen, onClose, children }) => {
  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  useEffect(() => {
    setScale(displayScale * 100);
  }, [displayScale]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/80" onClick={onClose}></div>

      <div
        className={`relative z-10  p-[6px] lg:!rounded-[40px] xl:!rounded-[50px] !rounded-[30px] gradient-border sm:max-w-[30vh] w-[60vw] sm:h-[70vw] lg:max-w-[30vh] lg:w-[60vw] lg:h-[65vw]  h-[75vw] ${
          scale <= 100
            ? "xl:max-w-[25vw] xl:w-[60vw] xl:h-[75vh]"
            : scale <= 125
            ? "xl:max-w-[28vw] xl:w-[60vw] xl:h-[80vh] "
            : "xl:max-w-[28vw] xl:w-[60vw] xl:h-[80vh]"
        }  `}
      >
        <div
          className={`w-full h-full  lg:!rounded-[40px] xl:!rounded-[50px] !rounded-[30px] bg-white relative `}
        >
          <button
            className={`absolute  -top-8 -right-7 bg-[#D92121] p-1 rounded-full text-white text-[10px] sm:text-[16px] ${
              scale <= 100
                ? "sm:-top-6"
                : scale <= 125
                ? "sm:-top-6"
                : "sm:-top-4"
            } cursor-pointer`}
            onClick={onClose}
          >
            <HiX size={scale <= 100 ? 18 : scale <= 125 ? 18 : 14} />
          </button>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
