import React, { useEffect } from "react";

/**
 * Dark-only NotificationDetailsModal
 *
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - data: { notification, details }
 * - explorerBaseUrl?: string (e.g. 'https://basescan.org/tx/')
 *
 * Visual notes:
 * - Panel: bg-[#071627]/95 (matches your list rows) with subtle glow & yellow-ish rim to blend with your header modal
 * - Chips/badges use type-aware tints but stay in dark theme
 * - No light/system logic (always dark)
 */
const NotificationDetailsModal = ({
  open,
  onClose,
  data,
  explorerBaseUrl,
}) => {
  if (!open) return null;

  const notif = data?.notification || {};
  const details = data?.details || {};
  const created = notif?.createdAt
    ? new Date(notif.createdAt).toLocaleString()
    : "";

  // close on ESC
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose?.();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // style helpers
  const subBorder = "border-white/10";
  const subtleText = "text-white/60";
  const heavyText = "text-white";

  // type -> chip color
  const typeStyles = {
    bribe_offered:  "text-amber-300 border-amber-400/30",
    bribe_accepted: "text-emerald-300 border-emerald-400/30",
    bribe_cancelled:"text-rose-300 border-rose-400/30",
    voted:          "text-sky-300 border-sky-400/30",
    bribe_vote:     "text-violet-300 border-violet-400/30",
    bribe_vote_removed: "text-rose-300 border-rose-400/30",
  };
  const chipCls = typeStyles[notif?.type] || "text-violet-300 border-violet-400/30";

  const shortHash = (h) =>
    typeof h === "string" && h.length > 14 ? `${h.slice(0, 10)}…${h.slice(-8)}` : h || "-";

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`
          w-[92%] max-w-lg rounded-2xl
          bg-[#071627]/95 text-white backdrop-blur-sm
          ring-1 ring-yellow-50/20
          shadow-[0_0_25px_0_rgba(254,252,232,0.15)]
          border border-white/5
        `}
        style={{ transition: "transform 160ms ease, opacity 160ms ease" }}
      >
        {/* header */}
        <div className={`px-5 py-4 flex items-center justify-between border-b ${subBorder}`}>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[10px] ${chipCls}`}
            >
              <span className="w-[6px] h-[6px] rounded-full bg-current/70" />
              {notif?.type || "notification"}
            </span>

            {typeof notif?.pid === "number" && (
              <span className={`text-xs ${subtleText}`}>Proposal #{notif.pid}</span>
            )}
          </div>

          <button
            onClick={onClose}
            className="rounded-md px-2 py-1 text-xs bg-[#FF0D56]/15 hover:bg-[#FF0D56]/25 transition border border-[#FF0D56]/30"
            aria-label="Close"
          >
            Close
          </button>
        </div>

        {/* body */}
        <div className="px-5 py-4 space-y-4 text-[13px]">
          {/* message */}
          {notif?.message && (
            <div>
              <div className={`${subtleText} mb-1 text-[12px]`}>Message</div>
              <div className={`${heavyText} leading-relaxed`}>{notif.message}</div>
            </div>
          )}

          {/* tx */}
          {notif?.txHash && (
            <div>
              <div className={`${subtleText} mb-1 text-[12px]`}>Transaction</div>
              <div className="flex items-center gap-2">
                <span className={`${heavyText} break-all`}>
                  {explorerBaseUrl ? (
                    <a
                      href={`${explorerBaseUrl}${notif.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-dotted underline-offset-2 hover:opacity-90"
                    >
                      {shortHash(notif.txHash)}
                    </a>
                  ) : (
                    shortHash(notif.txHash)
                  )}
                </span>
                <button
                  onClick={() => navigator.clipboard?.writeText(notif.txHash)}
                  className={`text-xs px-2 py-[2px] rounded border ${subBorder} hover:bg-white/5 transition`}
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {/* time */}
          {created && (
            <div className="flex justify-between">
              <span className={`${subtleText}`}>Time</span>
              <span className={`${heavyText}`}>{created}</span>
            </div>
          )}

          {/* enrichment */}
          {(details?.offer || details?.vote) && (
            <div className={`pt-2 border-t ${subBorder}`}>
              <div className={`${subtleText} mb-2 text-[12px]`}>Linked data</div>

              {details.offer && (
                <div className="mb-3">
                  <div className={`${subtleText} mb-1 text-[12px]`}>Offer</div>
                  <KV
                    items={[
                      ["offerId", details.offer.offerId],
                      ["proposalId", details.offer.proposalId],
                      ["briber", details.offer.briber],
                      ["accepter", details.offer.accepter],
                      ["status", details.offer.status],
                    ]}
                  />
                </div>
              )}

              {details.vote && (
                <div>
                  <div className={`${subtleText} mb-1 text-[12px]`}>Vote</div>
                  <KV
                    items={[
                      ["voteId", details.vote.voteId],
                      ["pid", details.vote.pid ?? details.vote.proposalId],
                      ["voter", details.vote.voter],
                      ["choice", details.vote.choice],
                    ]}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* footer */}
        <div className={`px-5 py-4 border-t ${subBorder} flex justify-end gap-2`}>
          <button
            onClick={onClose}
            className="text-xs px-3 py-1.5 rounded-md bg-[#FF0D56]/15 hover:bg-[#FF0D56]/25 transition border border-[#FF0D56]/30"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

/** Key/Value grid used in enrichment */
function KV({ items = [] }) {
  const keyCls = "text-white/60 text-[12px]";
  const valCls = "text-white text-[13px] font-medium break-all";
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-1">
      {items
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => (
          <React.Fragment key={k}>
            <div className={keyCls}>{k}</div>
            <div className="col-span-2">
              <div className={valCls}>{String(v)}</div>
            </div>
          </React.Fragment>
        ))}
    </div>
  );
}

export default NotificationDetailsModal;
