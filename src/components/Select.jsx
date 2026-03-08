import React, { useState } from "react";

export default function Select({ scale }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Available Token");

  const options = ["HONEY-COIN"];

  return (
    <div
      className={`relative h-2 sm:h-3 lg:h-5 lg:mx-6 lg:my-1  rounded-full overflow-visible shadow-md text-[3px] sm:text-[6px]  font-bold  z-50 ${
        scale <= 100
          ? "xl:w-[200px] xl:h-5 xl:text-[10px] xl:my-1 xl:ml-16"
          : scale <= 125
          ? "xl:w-[200px] xl:h-5 xl:text-[10px] xl:my-1 xl:ml-16"
          : "xl:w-[150px] xl:h-3 xl:text-[8px] xl:my-1 xl:ml-8"
      }`}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-full sm:pl-4 sm:pr-8 pl-1 text-white bg-gradient-to-b from-[#1275db] to-[#005bbb] border-[#fff8dc] border sm:border-2 rounded-full font-bold italic flex items-center justify-between cursor-pointer ${
          scale <= 100 ? "" : scale <= 125 ? " " : ""
        }`}
      >
        {selected}
        <div
          className={`pointer-events-none rounded-r-xl absolute right-0 top-0 h-full sm:w-[20px] w-2 flex items-center justify-center ${
            scale <= 100 ? "" : scale <= 125 ? " " : ""
          }`}
          style={{
            background: "linear-gradient(to bottom, #fff8dc, #d1a955)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="3"
            height="2"
            viewBox="0 0 10 6"
            fill="none"
          >
            <path
              d="M1 1L5 5L9 1"
              stroke="black"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {isOpen && (
        <div
          className={`absolute left-0 top-full mt-1 w-full bg-black text-white rounded-md sm:border-2 border-1 border-white shadow-lg z-50 text-[4px] sm:text-[10px] ${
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
