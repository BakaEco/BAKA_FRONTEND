import React, { useState } from "react";
import { BiChevronDown } from "react-icons/bi";

export default function Select2({ scale }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState();

  const options = ["Story", "Character"];

  return (
    <div
      className={`relative h-2.5 sm:h-4 w-10 sm:w-20  !rounded-[10px] overflow-visible shadow-md text-[3px] sm:text-[6px]  font-bold  z-50 ${
        scale <= 100
          ? "xl:w-[110px] xl:h-6 xl:text-[10px] mx-2"
          : scale <= 125
          ? "xl:w-[120px] xl:h-5 xl:text-[0.7rem] xl:my-1"
          : "xl:w-[100px] xl:h-4 xl:text-[0.6rem] "
      }`}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-full sm:pl-4  sm:pr-8 pl-1 text-white bg-[#4483FF]    rounded-[6px] font-bold italic flex items-center justify-between cursor-pointer ${
          scale <= 100 ? "" : scale <= 125 ? " " : ""
        }`}
      >
        {selected}
        <div
          className={`pointer-events-none rounded-r-xl absolute right-0 top-0 h-full sm:w-[20px] w-2 flex items-center justify-center ${
            scale <= 100 ? "" : scale <= 125 ? " " : ""
          }`}
        >
          <BiChevronDown size={28} />
        </div>
      </div>

      {isOpen && (
        <div
          className={`absolute left-0 top-full mt-1 w-full bg-black text-white rounded-md  shadow-lg z-50 text-[4px] sm:text-[10px] ${
            scale <= 100 ? "" : scale <= 125 ? " " : ""
          }`}
        >
          {options.map((option, idx) => (
            <div
              key={idx}
              className="sm:px-3 sm:py-1 px-1 py-[2px] hover:bg-white hover:text-black cursor-pointer"
              onClick={() => {
                setSelected(option);
                setIsOpen(false);
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
