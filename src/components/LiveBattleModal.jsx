import { FaTimes } from "react-icons/fa";
import pattern from "../assets/images/patern.png";
import VsBattleCard from "./VsBattleCard";

const chunk = (arr, size) => {
  const out = [];
  for (let i = 0; i < (arr?.length || 0); i += size) out.push(arr.slice(i, i + size));
  return out;
};

const Battles = ({ windowSize, scale, row, setModal, onSelect }) => {
  return (
    <div className="relative">
      <div className=" mb-4 w-full h-[3px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent z-10 "></div>

      <div className="flex gap-4 relative z-20">
        {(row || []).map((b, i) => (
          <VsBattleCard
            key={`row-card-${b?.battleId || b?._id || i}-${i}`}
            windowSize={windowSize}
            scale={scale}
            setModal={setModal}
            battle={b}
            onSelect={onSelect}
          />
        ))}
      </div>

      <div className=" mt-10 w-full h-[3px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent z-10 "></div>
    </div>
  );
};

const LiveBattleModal = ({
  tab,
  notifications,
  setActiveTab,
  activeTab,
  open,
  setModal,
  windowSize,
  scale,

  // ✅ NEW (from BakaPhase2)
  battles = [],
  selectedBattle,
}) => {
  if (!open) return null;

  // show all battles in rows of 3
  const rows = chunk(Array.isArray(battles) ? battles : [], 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div
        className={`relative w-[450px] h-[300px]  sm:w-[600px] sm:h-[460px] lg:w-[810px] lg:h-[620px]  z-10   overflow-y-visible shadow-lg p-6 border-[4px] bg-[#23313a] border-yellow-50 mt-8 xl:mt-0  rounded-none ${
          scale <= 100
            ? "xl:w-[900px] xl:max-h-[68vh]"
            : scale <= 125
            ? "xl:w-[47vw] xl:max-h-[70vh]"
            : "xl:w-[50vw] xl:max-h-[70vh]"
        }`}
        style={{
          boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          backgroundImage: `url(${pattern})`,
          backgroundRepeat: "no-repeat, no-repeat",
          backgroundPosition: "top left, bottom right",
          backgroundSize: "cover",
          backgroundBlendMode: "multiply",
        }}
      >
        <button
          onClick={() => {
            setModal(false);
          }}
          className={`absolute -top-7 sm:-top-7  lg:-top-9 right-0 text-white bg-red-600 rounded-full  cursor-pointer p-1  flex items-center justify-center  ${
            scale <= 100
              ? "xl:-top-9 "
              : scale <= 125
              ? "xl:-top-9"
              : "xl:-top-7"
          }`}
          style={{
            boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          }}
        >
          <FaTimes
            className={` w-2 h-2  ${
              scale <= 100
                ? "xl:h-4 xl:w-4"
                : scale <= 125
                ? "xl:h-3 xl:w-3"
                : "xl:h-2 xl:w-2"
            } `}
          />
        </button>

        <div
          className={`flex justify-start absolute -left-1 sm:-top-7.5 xl:-top-10 -top-5 ${
            scale <= 100 ? "" : scale <= 125 ? "" : ""
          }`}
        >
          <div
            className={`relative xl:w-[220px] sm:w-[140px] sm:h-[30px] w-[80px] h-[20px] xl:h-[40px] cursor-pointer ${
              scale <= 100 ? "" : scale <= 125 ? "" : ""
            }`}
            onClick={() => setActiveTab(tab)}
          >
            <div className={`absolute inset-0 z-0  bg-yellow-50 tab1-border tab1`}></div>
            <div
              className={`absolute z-10 top-[3px] right-[4px] -bottom-[1px] left-[4px] text-[6px] sm:text-[10px] xl:text-[14px] tab1 bg-[#23313a] text-white flex items-center justify-start px-3 sm:px-5 ${
                scale <= 100 ? "" : scale <= 125 ? "" : ""
              }`}
              style={{
                boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
                backgroundImage: `url(${pattern})`,
                backgroundRepeat: "no-repeat, no-repeat",
                backgroundPosition: "top left, bottom right",
                backgroundSize: "400%, 200%",
                backgroundBlendMode: "multiply",
              }}
            >
              {tab}
            </div>
          </div>
        </div>

        <div
          className={` mt-0 flex flex-col gap-3 h-[250px] sm:h-[420px] lg:h-[570px] overflow-y-auto ${
            windowSize.width < 1280 ? "custom-scrollbar-mobile" : "custom-scrollbar"
          } p-6 ${
            scale <= 100
              ? "xl:h-[60vh] xl:mt-4 "
              : scale <= 125
              ? "xl:h-[59vh] xl:mt-4"
              : "xl:h-[57vh] xl:mt-4"
          }`}
        >
          {/* ✅ Render ALL battles from API, 3 per row */}
          {rows.length ? (
            rows.map((row, idx) => (
              <Battles
                key={`battle-row-${idx}`}
                windowSize={windowSize}
                scale={scale}
                row={row}
                setModal={setModal}
                onSelect={() => {}}
              />
            ))
          ) : (
            // keep same look even when empty (3 placeholders)
            <Battles
              windowSize={windowSize}
              scale={scale}
              row={[null, null, null]}
              setModal={setModal}
              onSelect={() => {}}
            />
          )}
        </div>
      </div>

      <div
        className={`absolute w-[470px] h-[315px] sm:w-[625px] sm:h-[480px] lg:w-[840px] lg:h-[650px] top-1/2 -translate-y-[45%] lg:-translate-y-[48%] sm:-translate-y-[46%]  xl:top-38 rounded-b-lg z-0  shadow-lg  bg-[#000000]   ${
          scale <= 100
            ? "xl:w-[930px] xl:max-h-[69vh] xl:translate-y-[0%] "
            : scale <= 125
            ? "xl:w-[48.5vw] xl:max-h-[73vh] xl:-translate-y-[11%]"
            : "xl:w-[52vw] xl:max-h-[74vh] xl:-translate-y-[19%]"
        }`}
        style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
      >
        <div
          className={`absolute z-10 bg-[#000000]  modal-overlay  h-13 w-13 -top-6 right-0 rounded-t-[10px] rounded-tl-[15px]  ${
            scale <= 100
              ? "xl:h-18 xl:w-18 xl:-top-12 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : scale <= 125
              ? "xl:h-15 xl:w-16 xl:-top-8 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : "xl:h-13 xl:w-13 xl:-top-6 right-0 xl:rounded-t-[10px] xl:rounded-tl-[15px]"
          }`}
        ></div>
        <div
          className={`absolute -z-10 bg-[#000000]  h-8 w-8 -top-6 right-0 rounded-t-[10px] rounded-tl-[10px]  ${
            scale <= 100
              ? "xl:h-14 xl:w-14 xl:-top-12 right-0 xl:rounded-t-[10px]"
              : scale <= 125
              ? "xl:h-12 xl:w-12 xl:-top-8 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : "xl:h-8 xl:w-8 xl:-top-6 right-0 xl:rounded-t-[10px] xl:rounded-tl-[10px]"
          }`}
          style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
        ></div>
      </div>
    </div>
  );
};

export default LiveBattleModal;
