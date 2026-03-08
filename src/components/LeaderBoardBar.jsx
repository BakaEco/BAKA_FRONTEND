import React from "react";
import crown from "../assets/images/crown.png";
import ep1 from "../assets/images/episode1.png";
import rank1 from "../assets/images/1rank.png";
import rank2 from "../assets/images/2rank.png";
import rank3 from "../assets/images/3rank.png";

// fallback visuals if API empty
const fallback = [
  { rank: 1 }, { rank: 2 }, { rank: 3 },
  { rank: 4 }, { rank: 5 }, { rank: 6 },
];

const LeaderBoardBar = ({ setModal, scale, leaders = [] }) => {
  const isEmpty = !leaders || leaders.length === 0;
  const data = (isEmpty ? fallback : leaders).slice(0, 6);

  return (
    <div
      className={`relative gradient-border !w-fit !rounded-[7px] sm:p-[3px] lg:p-[4px] lg:!rounded-[15px] p-[2px] ${
        scale <= 100
          ? "xl:!rounded-[15px] xl:p-1"
          : scale <= 125
          ? "xl:!rounded-[10px] xl:p-1"
          : "xl:!rounded-[10px] xl:p-[3px]"
      } ${isEmpty ? "opacity-40 pointer-events-none grayscale" : ""}`} // ✅ visually disabled
      title={isEmpty ? "Leaderboard unavailable" : ""}
    >
      {/* 🏆 Crown icon */}
      <img
        src={crown}
        alt="Crown"
        className={`absolute sm:-top-8 -top-6 left-2 transform -translate-x-1/2 sm:w-[50px] w-[40px] ${
          scale <= 100
            ? "xl:-top-10 xl:w-[60px]"
            : scale <= 125
            ? "xl:-top-10 xl:w-[60px]"
            : "xl:-top-8 xl:w-[60px]"
        }`}
      />

      <div
        className={`bg-black !rounded-[7px] lg:!rounded-[15px] p-1 ${
          scale <= 100
            ? "xl:!rounded-[15px]"
            : scale <= 125
            ? "xl:!rounded-[10px]"
            : "xl:!rounded-[10px] xl:p-1"
        }`}
      >
        {data.map((player, idx) => {
          const r = player.rank || idx + 1;
          const avatar = player.avatar || ep1;
          const name = player.name || `Player #${r}`;
          const score = player.score || 0;
          const wins = player.wins || 0;

          return (
            <div
              key={idx}
              title={
                isEmpty
                  ? ""
                  : `${name} — Wins: ${wins}, Score: ${score}`
              }
              className={`relative w-full flex items-center justify-center lg:mb-4 lg:last:mb-0 xl:last:mb-0 mb-2 last:mb-0 ${
                scale <= 100
                  ? "xl:mb-6"
                  : scale <= 125
                  ? "xl:mb-4"
                  : "xl:mb-2.5"
              }`}
            >
              <div
                className={`p-[1px] gradient-border !rounded-[8px] lg:!rounded-[10px] relative ${
                  scale <= 100
                    ? "xl:!rounded-[10px]"
                    : scale <= 125
                    ? "xl:!rounded-[8px]"
                    : "xl:!rounded-[6px]"
                }`}
              >
                {/* 🧑‍ Player avatar */}
                <div
                  className={`sm:h-10 sm:w-10 lg:w-14 lg:h-14 w-6 h-6 border-white lg:!rounded-[10px] rounded-[4px] bg-center bg-cover bg-no-repeat relative overflow-hidden cursor-pointer ${
                    scale <= 100
                      ? "xl:w-12 xl:h-12 xl:rounded-[10px]"
                      : scale <= 125
                      ? "xl:w-10 xl:h-10 xl:rounded-[8px]"
                      : "xl:w-8 xl:h-8 xl:rounded-[6px]"
                  }`}
                  onClick={() => !isEmpty && setModal(true)} // ✅ disabled click
                  style={{ backgroundImage: `url(${avatar})` }}
                >
                  {r > 3 && (
                    <div
                      className={`absolute inset-0 bg-black opacity-60 rounded-[8px] ${
                        scale <= 100
                          ? "xl:rounded-[10px]"
                          : scale <= 125
                          ? "xl:rounded-[8px]"
                          : "xl:rounded-[6px]"
                      }`}
                    />
                  )}
                </div>
              </div>

              {/* 🥇 Rank badges */}
              {r <= 3 && (
                <img
                  src={r === 1 ? rank1 : r === 2 ? rank2 : rank3}
                  alt={`Rank ${r}`}
                  className={`absolute -bottom-1 left-0 sm:h-[20px] sm:w-[16px] lg:h-[30px] lg:w-[26px] lg:-bottom-3 w-[16px] h-[16px] ${
                    scale <= 100
                      ? "xl:-bottom-4 xl:w-[30px] xl:h-[32px]"
                      : scale <= 125
                      ? "xl:-bottom-3 xl:w-[22px] xl:h-[26px]"
                      : "xl:-bottom-2 xl:w-[15px] xl:h-[16px]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeaderBoardBar;
