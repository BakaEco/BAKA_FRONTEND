// hooks/useVoting.js
import { useEffect, useMemo, useState } from "react";
import { usePublicClient, useReadContract } from "wagmi";
import VOTING_ABI from "../ABI/votingContract.json";

// your deployed voting address
export const VOTING_ADDRESS = VOTING_ABI.address;
const ABI = VOTING_ABI.abi;

// tiny helper
const asBN = (x) => (typeof x === "bigint" ? x : BigInt(x ?? 0));

/**
 * Read proposal tuple (desc,start,end,phase,tallied,cancelled,winning)
 */
export function useProposal(pid) {
  const { data, isLoading, error } = useReadContract({
    abi: ABI,
    address: VOTING_ADDRESS,
    functionName: "proposals",
    args: [BigInt(pid)],
    query: { refetchInterval: 10_000 }, // refresh every 10s
  });

  // viem returns an array/struct — normalize
  const proposal = useMemo(() => {
    if (!data) return null;
    const [desc, start, end, phase, tallied, cancelled, winning] = data;
    return {
      desc,
      start: Number(start),
      end: Number(end),
      phase: Number(phase),
      tallied: Boolean(tallied),
      cancelled: Boolean(cancelled),
      winning: Number(winning),
    };
  }, [data]);

  return { proposal, isLoading, error };
}

/**
 * Batch read votes(pid, optionId) for optionIds = [0..count-1]
 */
export function useVotes(pid, count) {
  const client = usePublicClient();
  const [totals, setTotals] = useState(() => Array(count).fill(0));

  useEffect(() => {
    let aborted = false;
    async function run() {
      try {
        const contracts = Array.from({ length: count }, (_, i) => ({
          abi: ABI,
          address: VOTING_ADDRESS,
          functionName: "votes", // public mapping getter
          args: [BigInt(pid), BigInt(i)],
        }));
        const res = await client.multicall({ contracts });
        if (aborted) return;

        setTotals(res.map((r) => Number(asBN(r.result || 0))));
      } catch (e) {
        console.error("useVotes multicall error:", e);
      }
    }
    run();
    const id = setInterval(run, 12_000);
    return () => {
      aborted = true;
      clearInterval(id);
    };
  }, [client, pid, count]);

  return totals;
}

/**
 * Remaining time string from epoch `end`
 */
export function useRemaining(endEpochSec) {
  const [left, setLeft] = useState("--:--:--");
  useEffect(() => {
    if (!endEpochSec) return;
    const endMs = endEpochSec * 1000;
    const pad = (n) => String(n).padStart(2, "0");

    const tick = () => {
      const now = Date.now();
      let diff = Math.max(0, endMs - now);

      const dd = Math.floor(diff / 86400000);
      diff %= 86400000;
      const hh = Math.floor(diff / 3600000);
      diff %= 3600000;
      const mm = Math.floor(diff / 60000);
      diff %= 60000;
      const ss = Math.floor(diff / 1000);
      setLeft(`${pad(dd)}:${pad(hh)}:${pad(mm)}:${pad(ss)}`);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endEpochSec]);

  const isOver = useMemo(() => {
    if (!endEpochSec) return false;
    return Date.now() >= endEpochSec * 1000;
  }, [endEpochSec]);

  return { left, isOver };
}
