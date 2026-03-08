// src/components/Bribes.jsx
import CancelButton from "./CancelButton";
import { FaUserLarge } from "react-icons/fa6";

const Bribes = ({
  index,
  // legacy fallbacks
  type = "Corruption",
  offer = "700 Token Name",
  votes = null,
  status,
  button = false,
  windowSize,
  scale,

  // dynamic
  item,
  wallet,
  onAccept,
  onDecline,
}) => {
  // -------- helpers --------
  const toNum = (v) => {
    try {
      if (typeof v === "bigint") return Number(v);
      if (typeof v === "string") {
        if (v.startsWith("0x")) return Number(BigInt(v));
        return Number(v);
      }
      return Number(v ?? 0);
    } catch {
      return 0;
    }
  };

  const format18 = (wei) => {
    const n = toNum(wei);
    if (!isFinite(n) || n === 0) return "0";
    const val = n / 1e18;
    if (windowSize?.width < 640) return val.toLocaleString(undefined, { maximumFractionDigits: 4 });
    return val.toLocaleString(undefined, { maximumFractionDigits: 6 });
  };

  // -------- status --------
  const statusStr = (item?.status || "").toString().toLowerCase();
  const computedStatus = statusStr
    ? statusStr
    : item
    ? item.active
      ? item.anyAccepted
        ? "accepted"
        : "open"
      : "closed"
    : (status || "");

  const isOpen = computedStatus === "open";

  // -------- roles --------
  const briberAddr =
    item?.briber?.toLowerCase?.() ||
    item?.briberAddress?.toLowerCase?.() ||
    item?.creator?.toLowerCase?.() ||
    "";

  const accepterAddr =
    item?.accepter?.toLowerCase?.() ||
    item?.accepterAddress?.toLowerCase?.() ||
    item?.receiver?.toLowerCase?.() ||
    "";

  const me = wallet?.toLowerCase?.() || "";

  const canAccept = !!item && isOpen && me && accepterAddr === me;
  const canDecline = !!item && isOpen && me && (briberAddr === me || accepterAddr === me);
  const showButtons = button || canAccept || canDecline;

  // -------- type / offer --------
  const derivedType = item ? (item.isBribeDirectionalType ? "Voting Direction" : "Corruption") : type;

  const derivedOffer = item
    ? (Array.isArray(item.amounts) && item.amounts.length > 0
        ? `${format18(item.amounts[0])} Honey`
        : offer)
    : offer;

  // -------- dynamic votes rendering --------
  // Accepts multiple shapes from API:
  // 1) item.choiceIds: number[] (option ids), optional counts: item.choiceCounts | item.counts
  // 2) item.votes: {choiceId, count}[]
  // 3) legacy "votes" object: { a: 1, b: 2, ... }
  let voteEntries = [];

  if (Array.isArray(item?.choiceIds) && item.choiceIds.length) {
    const ids = item.choiceIds;
    const counts =
      (Array.isArray(item?.choiceCounts) && item.choiceCounts.length === ids.length && item.choiceCounts) ||
      (Array.isArray(item?.counts) && item.counts.length === ids.length && item.counts) ||
      Array(ids.length).fill(1);

    voteEntries = ids.map((cid, i) => ({
      label: `Choice ${cid}`,
      value: counts[i] ?? 1,
    }));
  } else if (Array.isArray(item?.votes) && item.votes.length) {
    voteEntries = item.votes.map((v, i) => ({
      label: `Choice ${v?.choiceId ?? i + 1}`,
      value: v?.count ?? v?.value ?? 1,
    }));
  } else if (votes && typeof votes === "object") {
    // legacy object -> entries
    voteEntries = Object.entries(votes).map(([k, v], i) => ({
      label: `Vote ${/^[A-Za-z]$/.test(k) ? k.toUpperCase() : k}`,
      value: v,
    }));
  } else if (Array.isArray(item?.choiceIds) && item.choiceIds.length === 1) {
    // Single choiceId without counts
    voteEntries = [{ label: `Choice ${item.choiceIds[0]}`, value: 1 }];
  }

  return (
    <div key={index} className="mb-4">
      <table className="w-full text-sm text-white bg-[#071627]/70 rounded-2xl overflow-hidden shadow-md table-fixed">
        <tbody>
          <tr className="h-12 lg:h-20">
            <td className="w-[70px] px-4 align-middle">
              <div
                className={`w-6 lg:w-12 h-6 lg:h-12 rounded-full flex items-center justify-center ${
                  index % 2 === 1
                    ? "bg-gradient-to-br from-[#94C2BD] to-[#87DBD0]"
                    : "bg-gradient-to-br from-[#a075f0e1] to-[#905bf1cb]"
                }`}
              >
                <FaUserLarge
                  size={
                    windowSize?.width < 640
                      ? 14
                      : windowSize?.width < 1280
                      ? 16
                      : 30
                  }
                />
              </div>
            </td>

            <td className="w-[20%] px-3 align-middle text-[8px] lg:text-[13px]">
              <div className="text-white font-medium">Type</div>
              <div className="font-light break-words">{derivedType}</div>
            </td>

            <td className="w-[20%] px-3 align-middle text-[8px] lg:text-[13px]">
              <div className="text-white font-medium">Your Offer</div>
              <div className="font-light break-all">{derivedOffer}</div>
            </td>

            {/* ---- DYNAMIC VOTES ---- */}
            <td className="w-[30%] px-3 align-middle text-[8px] lg:text-[13px]">
              {voteEntries.length ? (
                <div className="flex flex-wrap gap-3">
                  {voteEntries.map((e, i) => (
                    <div key={i} className="min-w-[64px]">
                      <div className="text-white font-medium truncate">{e.label}</div>
                      <div className="font-light break-all">{e.value}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full" />
              )}
            </td>

            <td className="w-[15%] px-3 align-middle text-[8px] lg:text-[13px] text-left">
              <div className="text-white font-medium">Status</div>
              <div className="font-light">{computedStatus}</div>
            </td>

            <td className="w-[15%] px-3 align-middle text-[8px] lg:text-[13px] text-left">
              {showButtons && (
                <div className="flex flex-col gap-1 mt-1">
                  {(button || canAccept) && (
                    <CancelButton
                      label={"Accept"}
                      extraClasess={`py-[1px] !px-2 lg:!px-6 w-full`}
                      color={"bg-green-500"}
                      labelClass={`!text-[6px]  lg:!text-[10px]`}
                      rounded={` !rounded-[4px] sm:!rounded-[4px] lg:!rounded-[6px] ${
                        scale <= 100
                          ? "xl:!rounded-[6px]"
                          : scale <= 125
                          ? "xl:!rounded-[6px]"
                          : "xl:!rounded-[6px]"
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onAccept?.(item);
                      }}
                    />
                  )}

                  {(button || canDecline) && (
                    <CancelButton
                      label={"Decline"}
                      extraClasess={`py-[1px] !px-2 lg:!px-6 w-full`}
                      color={"bg-red-500"}
                      labelClass={`!text-[6px] lg:!text-[10px]`}
                      rounded={` !rounded-[4px] sm:!rounded-[4px] lg:!rounded-[6px] ${
                        scale <= 100
                          ? "xl:!rounded-[6px]"
                          : scale <= 125
                          ? "xl:!rounded-[6px]"
                          : "xl:!rounded-[6px]"
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDecline?.(item);
                      }}
                    />
                  )}
                </div>
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default Bribes;
