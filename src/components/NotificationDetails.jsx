import { useEffect, useState } from "react";
import useDisplayScaling from "../hooks/useDisplayScale";
import CancelButton from "./CancelButton";

const NotificationDetails = ({ message, time, index, onSeeDetails }) => {
  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  useEffect(() => {
    setScale(displayScale * 100);
  }, [displayScale]);

  return (
    <div /* key={index} — key should be added by the parent where it maps */ className="">
      <table
        className={`min-w-full text-white bg-[#071627]/70 rounded-[10px] overflow-hidden ${
          scale <= 100
            ? "xl:rounded-2xl"
            : scale <= 125
            ? "xl:rounded-[8px]"
            : "xl:rounded-[10px]"
        }`}
      >
        <tbody>
          <tr className="border-b border-white/10">
            <td className="px-1 py-1 align-top w-4">
              <div className="w-2 h-2 bg-red-600 rounded-full mt-1" />
            </td>

            <td
              className={`px-4 py-3 text-gray-300 align-top whitespace-nowrap w-20 text-[8px] sm:text-[10px] ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[9px]"
                  : "xl:text-[7px]"
              }`}
            >
              {time}
            </td>

            <td
              className={`px-1 xl:px-6 py-3 font-medium align-top text-left text-[8px] sm:text-[10px] w-44 sm:w-70 lg:w-[50vw] xl:w-[50vw] ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[9px]"
                  : "xl:text-[7px]"
              }`}
            >
              <div className="font-medium leading-snug">{message}</div>
            </td>

            <td className="px-4 py-3 text-right align-top">
              <CancelButton
                label={"See Detail"}
                color={"bg-[#DB425C]"}
                rounded={"rounded-[6px] lg:rounded-[6px] xl:rounded-[6px]"}
                inset={"-inset-2"}
                extraClasess={"!py-[1px] sm:w-16 lg:w-20 px-[6px] xl:px-6 xl:py-1"}
                labelClass={`text-[8px] sm:text-[10px] ${
                  scale <= 100
                    ? "xl:text-[10px]"
                    : scale <= 125
                    ? "xl:text-[9px]"
                    : "xl:text-[7px]"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSeeDetails?.();
                }}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default NotificationDetails;
