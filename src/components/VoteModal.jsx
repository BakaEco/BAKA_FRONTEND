// components/VoteModal.jsx
import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { erc721Abi } from "viem";
import { toast } from "react-toastify";
import MediaAsset from "./MediaAsset";
import AttentionPopOut from "./AttentionPopOut";
import api from "../lib/api";
import VOTING_ABI from "../ABI/votingContract.json";

const VOTING_ADDRESS = VOTING_ABI.address;
const VOTING_ABI_JSON = VOTING_ABI.abi;
const BAKE_NFT_STAKE = import.meta.env.VITE_BAKE_NFT_STAKE;

const CAP = 50;

// Pick accepted, corruption-type (isBribeDirectionalType=false) bribes for the user & pid
function pickBribedCorruptionAccepted(payload, wallet, pid) {
  const bribes = Array.isArray(payload?.bribes) ? payload.bribes : [];
  const wantAddr = (wallet || "").toLowerCase();
  const wantPid = Number(pid);
  const out = new Set();

  const toKey = (v) => {
    if (v === null || v === undefined) return null;
    if (typeof v === "string" && v.startsWith("0x")) {
      try {
        return BigInt(v).toString();
      } catch {
        return v;
      }
    }
    try {
      return String(v);
    } catch {
      return null;
    }
  };

  for (const b of bribes) {
    if ((b?.briber || "").toLowerCase() !== wantAddr) continue;
    if (Number(b?.proposalId) !== wantPid) continue;
    if (b?.status !== "accepted") continue;
    if (b?.isBribeDirectionalType !== false) continue;

    const ids = Array.isArray(b?.tokenIds)
      ? b.tokenIds
      : b?.tokenId !== undefined && b?.tokenId !== null
      ? [b.tokenId]
      : [];

    for (const id of ids) {
      const k = toKey(id);
      if (k) out.add(k);
    }
  }

  return Array.from(out);
}

/* ---------- helpers (robust to different API shapes) ---------- */

async function tryEndpoints(candidates, { params = {}, body = {} } = {}) {
  for (const c of candidates) {
    const method = (c.method || "get").toLowerCase();
    try {
      if (method === "get") {
        const res = await api.get(c.url, { params });
        if (res?.status >= 200 && res?.status < 300) return res.data;
      } else if (method === "post") {
        const res = await api.post(c.url, body);
        if (res?.status >= 200 && res?.status < 300) return res.data;
      }
    } catch (e) {
      const status = e?.response?.status;
      if (status !== 404 && status !== 400) {
        console.warn(
          `Endpoint ${c.method || "get"} ${c.url} failed:`,
          e?.message || e
        );
      }
    }
  }
  return null;
}

function normalizeNfts(payload) {
  if (!payload) return [];
  const list = payload.nfts || [];
  return (Array.isArray(list) ? list : []).map((it) => {
    const tokenId =
      it.tokenId ??
      it.id ??
      it.token_id ??
      it.tokenID ??
      it.token_id_dec ??
      "";
    const imageUrl = it.uri;
    return { tokenId: String(tokenId), imageUrl };
  });
}

// returns Set<string> of token ids from many shapes
function collectTokenIds(list) {
  if (!Array.isArray(list) || list.length === 0) return new Set();

  const toKey = (v) => {
    if (v === null || v === undefined) return null;
    if (typeof v === "string" && v.startsWith("0x")) {
      try {
        return BigInt(v).toString();
      } catch {
        return v;
      }
    }
    try {
      return String(v);
    } catch {
      return null;
    }
  };

  const ids = new Set();

  for (const it of list) {
    if (Array.isArray(it)) {
      for (const v of it) {
        const k = toKey(v);
        if (k) ids.add(k);
      }
      continue;
    }

    if (it && typeof it === "object") {
      if (Array.isArray(it.tokenIds)) {
        for (const v of it.tokenIds) {
          const k = toKey(v);
          if (k) ids.add(k);
        }
      }
      if (it.tokenId !== undefined && it.tokenId !== null) {
        const k = toKey(it.tokenId);
        if (k) ids.add(k);
      }
      if (it.id !== undefined && it.id !== null) {
        const k = toKey(it.id);
        if (k) ids.add(k);
      }
      continue;
    }

    const k = toKey(it);
    if (k) ids.add(k);
  }

  return ids;
}

function extractTokenIds(payload) {
  if (!payload) return new Set();
  const list = payload.votes || payload.bribes || payload.items || [];
  return collectTokenIds(list);
}

// Pull NFT metadata (image/name/price/…) for given ids using /nfts
async function fetchNftDetailsByIds(ids = []) {
  if (!ids.length) return [];
  try {
    const { data } = await api.post("/nfts", { ids }); // expects [{tokenId, uri, ...}]
    const arr = Array.isArray(data?.nfts)
      ? data.nfts
      : Array.isArray(data)
      ? data
      : [];
    return arr.map((it) => ({
      tokenId: String(it.tokenId),
      imageUrl: it.uri,
      name: it.name,
      floorAskPrice: it.floorAskPrice,
      description: it.description,
    }));
  } catch (e) {
    console.warn("/nfts fetch failed:", e?.message || e);
    // fallback to minimal objects if API fails
    return ids.map((id) => ({ tokenId: String(id), imageUrl: "", name: `#${id}` }));
  }
}

/* ---------------------------- component ---------------------------- */

export default function VoteModal({
  open,
  onClose,
  pid,
  choiceId,
  nftAddress, // ERC-721 address
}) {
  // Your note said keep pid fixed; hard-clamp as before
  const { address } = useAccount();

  const [tab, setTab] = useState("self"); // 'self' | 'bribed'
  const [loading, setLoading] = useState(false);
  const [selfNfts, setSelfNfts] = useState([]); // [{tokenId, imageUrl}]
  const [bribedNfts, setBribedNfts] = useState([]); // [{tokenId, imageUrl}]
  const [disabledIds, setDisabledIds] = useState(new Set()); // ONLY from /votes & bribes
  const [selected, setSelected] = useState(new Set());

  const [openAttention, setOpenAttention] = useState(false);
  const [approvedLocal, setApprovedLocal] = useState(false);

  const scrollAreaRef = useRef(null);

  // Read current approval
  const { data: approvedRead } = useReadContract({
    abi: erc721Abi,
    address: nftAddress,
    functionName: "isApprovedForAll",
    args: [
      address ?? "0x0000000000000000000000000000000000000000",
      BAKE_NFT_STAKE,
    ],
    query: { enabled: Boolean(address && nftAddress), refetchInterval: 5000 },
  });

  const isApproved = Boolean(approvedRead) || approvedLocal;

  // Writers
  const {
    writeContract: writeApprove,
    isPending: isApprovePending,
    error: approveErr,
  } = useWriteContract();

  const {
    writeContract: writeVote,
    isPending: isVotePending,
    error: voteErr,
  } = useWriteContract();

  // Waiters
  const {
    isLoading: confirmingApprove,
    isSuccess: okApprove,
    isError: isApproveError,
    error: approveTxErr,
  } = useWaitForTransactionReceipt({ hash: undefined });

  const {
    isLoading: confirmingVote,
    isSuccess: okVote,
    isError: isVoteError,
    error: voteTxErr,
  } = useWaitForTransactionReceipt({ hash: undefined });

  /* ---------------------- Lock page scroll & route events ---------------------- */
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleWheel = (e) => {
      // Allow scrolling only inside the NFT grid div
      if (
        scrollAreaRef.current &&
        scrollAreaRef.current.contains(e.target)
      ) {
        return; // let it scroll normally
      }
      e.preventDefault();
    };

    const handleTouchMove = (e) => {
      if (
        scrollAreaRef.current &&
        scrollAreaRef.current.contains(e.target)
      ) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [open]);

  /* ---------------------- Load NFTs & disable list ---------------------- */
  useEffect(() => {
    if (!open || !address) return;
    let mounted = true;

    (async () => {
      setLoading(true);
      try {
        // A) SELF NFTs
        const nftPayload =
          (await tryEndpoints(
            [{ method: "get", url: "/user/profile" }],
            { params: { address } }
          )) || {};
        const userNfts = normalizeNfts(nftPayload);

        // B) Already voted in this pid -> DISABLE
        const votedPayload =
          (await tryEndpoints(
            [{ method: "get", url: "/user/votes" }],
            { params: { wallet: address, pid, includeTokenIds: true } }
          )) || {};
        const votedTokenIds = extractTokenIds(votedPayload);

        // C) bribed/locked this pid
        const bribedPayload =
          (await tryEndpoints(
            [{ method: "get", url: "/bribe/accepted" }],
            { params: { wallet: address, pid } }
          )) || {};
        const bribedTokenIds = extractTokenIds(bribedPayload);
        const disabled = new Set([...votedTokenIds, ...bribedTokenIds]);

        // D) BRIBED NFTs (accepted, corruption type only)
        const minePayload =
          (await tryEndpoints(
            [{ method: "get", url: "/bribe/mine" }],
            { params: { wallet: address, pid } }
          )) || {};
        const bribedIds = pickBribedCorruptionAccepted(
          minePayload,
          address,
          pid
        );
        const bribedDetails = await fetchNftDetailsByIds(bribedIds);

        if (mounted) {
          setSelfNfts(userNfts);
          setBribedNfts(bribedDetails);
          setDisabledIds(disabled);
          setSelected(new Set());
        }
      } catch (e) {
        console.error("load vote modal:", e);
        toast.error("Failed to load NFTs.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [open, address, pid]);

  const nfts = tab === "self" ? selfNfts : bribedNfts;

  useEffect(() => {
    setSelected(new Set());
  }, [tab]);

  /* -------------------------- Selection logic -------------------------- */
  const toggle = useCallback(
    (id) => {
      id = String(id);
      if (disabledIds.has(id)) return;
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else {
          if (prev.size >= CAP) {
            toast.info(`You can select a maximum of ${CAP} NFTs.`);
            return prev;
          }
          next.add(id);
        }
        return next;
      });
    },
    [disabledIds]
  );

  /* --------------------------- Approve & Vote --------------------------- */
  const onApprove = () => {
    try {
      writeApprove({
        abi: erc721Abi,
        address: nftAddress,
        functionName: "setApprovalForAll",
        args: [BAKE_NFT_STAKE, true],
      });
    } catch (e) {
      console.error(e);
    }
  };

  const onVoteClick = () => {
    if (selected.size === 0) {
      toast.info("Select at least 1 NFT.");
      return;
    }
    setOpenAttention(true);
  };

  const sendVoteTx = () => {
    const tokenIds = Array.from(selected).map((s) => BigInt(s));
    try {
      writeVote({
        abi: VOTING_ABI_JSON,
        address: VOTING_ADDRESS,
        functionName: "batchVote",
        args: [BigInt(pid), BigInt(choiceId - 1), tokenIds],
      });
    } catch (e) {
      console.error(e);
    }
  };

  /* ------------------------------ Toasters ----------------------------- */
  useEffect(() => {
    if (approveErr) toast.error(approveErr.message || "Approve failed");
  }, [approveErr]);

  useEffect(() => {
    if (voteErr) toast.error(voteErr.message || "Vote failed");
  }, [voteErr]);

  useEffect(() => {
    if (okApprove) {
      setApprovedLocal(true);
      toast.success("Approved successfully!");
    }
    if (isApproveError && approveTxErr) {
      toast.error(approveTxErr.message || "Approve transaction failed");
    }
  }, [okApprove, isApproveError, approveTxErr]);

  useEffect(() => {
    if (okVote) {
      toast.success("Vote submitted!");
      setOpenAttention(false);
      onClose?.();
    }
    if (isVoteError && voteTxErr) {
      setOpenAttention(false);
      toast.error(voteTxErr.message || "Vote transaction failed");
    }
  }, [okVote, isVoteError, voteTxErr, onClose]);

  /* ------------------------------ Rendering ---------------------------- */

  if (!open) return null;

  const approvingBusy = isApprovePending || confirmingApprove;
  const votingBusy = isVotePending || confirmingVote;

  return (
    <>
      {/* Main modal */}
      <div
        className="
          fixed inset-0 z-[10000]
          flex items-stretch sm:items-center justify-center
          overflow-hidden
        "
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/70" onClick={onClose} />

        {/* Card */}
        <div
          className="
            relative w-[92vw] max-w-2xl lg:max-w-3xl
            h-full sm:h-auto sm:max-h-[90vh]
            bg-[#0f172a] rounded-2xl overflow-hidden shadow-2xl
            flex flex-col
          "
        >
          {/* Header */}
          <div
            className="
              bg-[#3D94F4] bg-center bg-cover
              px-3 sm:px-4 py-2 sm:py-3
              flex items-center justify-between
            "
            style={{
              boxShadow:
                "inset 0px 4px 4px -2px rgba(0,0,0,.5), inset 4px 0 4px -2px rgba(0,0,0,.5), inset -4px 0 4px -2px rgba(0,0,0,.5)",
            }}
          >
            <h3 className="text-white font-bold text-sm sm:text-base">
              Select NFTs to Vote (max {CAP})
            </h3>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setTab("self")}
                className={`text-white text-[10px] sm:text-xs font-semibold px-2 py-1 rounded-md ${
                  tab === "self"
                    ? "bg-black/50"
                    : "bg-black/30 hover:bg-black/40"
                }`}
              >
                Self NFTs
              </button>

              <button
                onClick={() => setTab("bribed")}
                className={`text-white text-[10px] sm:text-xs font-semibold px-2 py-1 rounded-md ${
                  tab === "bribed"
                    ? "bg-black/50"
                    : "bg-black/30 hover:bg-black/40"
                }`}
              >
                Bribed NFTs
              </button>

              <button
                onClick={onClose}
                className="ml-1 text-white/90 hover:text-white text-xs sm:text-sm"
              >
                Close
              </button>
            </div>
          </div>

          {/* Body – ONLY this part scrolls */}
          <div
            ref={scrollAreaRef}
            className="p-3 sm:p-4 md:p-5 flex-1 overflow-y-auto min-h-0"
          >
            {loading ? (
              <div className="text-white/80 text-sm">
                Loading your NFTs…
              </div>
            ) : (
              <div
                className="
                  grid gap-2 sm:gap-3
                  grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6
                "
              >
                {nfts.map((it) => {
                  const id = String(it.tokenId);
                  const disabled = disabledIds.has(id);
                  const isSel = selected.has(id);
                  return (
                    <div
                      key={`${tab}-${id}`}
                      className={`relative p-[1.5px] sm:p-[2px] rounded-xl gradient-border ${
                        disabled
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                      onClick={() => !disabled && toggle(id)}
                    >
                      <div className="rounded-xl bg-[#4483ff] p-1.5 sm:p-2">
                        <div className="w-full h-20 sm:h-24 md:h-24 bg-black rounded-md overflow-hidden flex items-center justify-center">
                          <MediaAsset url={it.imageUrl} controls={false} />
                        </div>
                        <div className="mt-1.5 text-white text-[10px] sm:text-[11px] text-center">
                          #{id}
                        </div>
                      </div>

                      {isSel && (
                        <div className="absolute top-1 right-1 text-[9px] sm:text-[10px] bg-emerald-500 text-white rounded px-1">
                          Selected
                        </div>
                      )}
                      {disabled && (
                        <div className="absolute top-1 left-1 text-[9px] sm:text-[10px] bg-yellow-500 text-black rounded px-1">
                          Locked
                        </div>
                      )}
                    </div>
                  );
                })}
                {!nfts.length && (
                  <div className="col-span-full text-white/80 text-xs">
                    No NFTs found in this tab.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer – always visible */}
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-t border-white/10 flex items-center justify-between">
            <div className="text-white/80 text-xs sm:text-sm">
              Selected:{" "}
              <span className="font-semibold text-white">
                {selected.size}
              </span>
            </div>

            {!isApproved ? (
              <button
                disabled={approvingBusy}
                onClick={onApprove}
                className="
                  inline-flex items-center justify-center
                  bg-indigo-500 hover:bg-indigo-600
                  text-white text-xs sm:text-sm font-semibold
                  rounded-lg px-3 sm:px-4 py-1.5 sm:py-2
                  disabled:opacity-60
                "
              >
                {approvingBusy ? "Approving…" : "Approve Contract"}
              </button>
            ) : (
              <button
                disabled={votingBusy || selected.size === 0}
                onClick={onVoteClick}
                className="
                  inline-flex items-center justify-center
                  bg-emerald-500 hover:bg-emerald-600
                  text-white text-xs sm:text-sm font-semibold
                  rounded-lg px-3 sm:px-4 py-1.5 sm:py-2
                  disabled:opacity-60
                "
              >
                {votingBusy ? "Submitting…" : "Vote"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Attention confirmation */}
      <AttentionPopOut
        isOpen={openAttention}
        onClose={() => setOpenAttention(false)}
        onConfirm={sendVoteTx}
      />
    </>
  );
}
