import { useEffect, useState, memo } from "react";

const pad2 = (n) => String(n).padStart(2, "0");

function TimerDisplay({ end, label, scale }) {
  const [display, setDisplay] = useState("--:--:--:--");

  useEffect(() => {
    if (!end) return;
    const endMs = end * 1000;
    const update = () => {
      const now = Date.now();
      let diff = Math.max(0, endMs - now);
      const dd = Math.floor(diff / 86400000);
      diff %= 86400000;
      const hh = Math.floor(diff / 3600000);
      diff %= 3600000;
      const mm = Math.floor(diff / 60000);
      diff %= 60000;
      const ss = Math.floor(diff / 1000);
      setDisplay(`${pad2(dd)}:${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [end]);

  const textSize =
    scale <= 100 ? "text-[24px]" : scale <= 125 ? "text-[20px]" : "text-[16px]";
  const subTextSize =
    scale <= 100 ? "text-[12px]" : scale <= 125 ? "text-[10px]" : "text-[8px]";

  return (
    <div className="absolute -top-10 sm:-top-6 right-1/2 translate-x-18 m-10 z-10">
      <div className="p-[3px] sm:p-[6px] rounded-[50px] gradient-border max-w-[190px]">
        <div className="w-full bg-[#3D94F4] flex flex-col items-center justify-center py-2 px-4 rounded-[50px]">
          <h3
            className={`font-bold ${textSize} text-white`}
            style={{
              WebkitTextStroke: ".4px black",
              textShadow: `
                -.4px -.4px 0 black,
                .4px -.4px 0 black,
                -.4px .4px 0 black,
                .4px .4px 0 black
              `,
            }}
          >
            {display}
          </h3>
          <p className={`text-white ${subTextSize}`}>{label}</p>
        </div>
      </div>
    </div>
  );
}

export default memo(TimerDisplay);
