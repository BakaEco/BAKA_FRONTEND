import React, { useEffect, useMemo, useState, useCallback } from "react";
import api from "../lib/api";
import user from "../assets/vector.svg";
import BattleArenaModal from "./BattleArena"; // ✅ import modal

export default function AttackCard({ pid, wallet }) {
  const [battleOpen, setBattleOpen] = useState(false);
  const [currentOpponent, setCurrentOpponent] = useState(null);
  const [poolCount, setPoolCount] = useState(0); // opponents excluding self
  const [loadingInit, setLoadingInit] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [error, setError] = useState("");

  const self = (wallet || "").toLowerCase();

  // helpers to display avatar/name/status without changing UI structure
  const avatarSrc = useMemo(() => {
    if (!currentOpponent) return user;
    return (
      currentOpponent?.profile?.avatar?.imageUrl ||
      currentOpponent?.profile?.avatarUrl ||
      currentOpponent?.avatarUrl ||
      currentOpponent?.nfts?.[0]?.image ||
      user
    );
  }, [currentOpponent]);

  const displayName = useMemo(() => {
    if (!currentOpponent) return "No opponent";
    return (
      currentOpponent?.profile?.name ||
      currentOpponent?.nfts?.[0]?.name ||
      (currentOpponent?.tokenIds?.length
        ? `Baka Bear #${currentOpponent.tokenIds[0]}`
        : (currentOpponent?.address || "").slice(0, 6) +
          "…" +
          (currentOpponent?.address || "").slice(-4))
    );
  }, [currentOpponent]);

  const displayStatus = useMemo(() => {
    if (loadingInit || loadingNext) return "Loading…";
    return currentOpponent ? "Ready" : "—";
  }, [currentOpponent, loadingInit, loadingNext]);

  const hasOpponents = poolCount > 0;
  const nextDisabled = poolCount <= 1 || loadingInit || loadingNext;
  const attackDisabled = !hasOpponents || !currentOpponent || loadingInit || loadingNext;

  // 1) Get pool size (excluding self) from /phase/getWinningBundle
  const fetchPoolCount = useCallback(async () => {
    if (!pid) return;
    try {
      const { data } = await api.get("/phase/getWinningBundle", { params: { pid } });
      const all = Array.isArray(data?.users) ? data.users : [];
      const filtered = all.filter((u) => (u?.address || "").toLowerCase() !== self);
      setPoolCount(filtered.length);
    } catch (e) {
      setPoolCount(0);
    }
  }, [pid, self]);

  // 2) Fetch a random opponent from /phase/randomopponent
  const fetchRandomOpponent = useCallback(
    async (avoidAddressLower = "") => {
      if (!pid || !wallet) return null;
      const params = { pid, wallet }; // backend excludes self
      try {
        const { data } = await api.get("/phase/randomopponent", { params });
        const opp = data?.opponent || data; // support either payload
        const oppAddr = (opp?.address || "").toLowerCase();
        if (avoidAddressLower && oppAddr === avoidAddressLower) return null;
        return opp || null;
      } catch (e) {
        setError(e?.response?.data?.error || e?.message || "Failed to load opponent");
        return null;
      }
    },
    [pid, wallet]
  );

  // initial load: get pool count then first opponent
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingInit(true);
      setError("");
      await fetchPoolCount();
      const opp = await fetchRandomOpponent("");
      if (mounted) setCurrentOpponent(opp);
      setLoadingInit(false);
    })();
    return () => {
      mounted = false;
    };
  }, [fetchPoolCount, fetchRandomOpponent]);

  // NEXT: ensure we don’t return the same opponent immediately
  const handleNext = async () => {
    if (nextDisabled) return;
    setLoadingNext(true);
    setError("");
    try {
      const currentAddr = (currentOpponent?.address || "").toLowerCase();
      let nextOpp = await fetchRandomOpponent(currentAddr);

      // If API returns same user, retry a few times to skip it this click
      let attempts = 0;
      const MAX_ATTEMPTS = 5;
      while (!nextOpp && attempts < MAX_ATTEMPTS) {
        attempts++;
        nextOpp = await fetchRandomOpponent(currentAddr);
      }

      // If still null (e.g., pool 1), keep current (buttons already disabled when poolCount<=1)
      if (nextOpp) setCurrentOpponent(nextOpp);
    } finally {
      setLoadingNext(false);
    }
  };

  return (
    <>
      {/* Attack Card */}
      <div className="relative flex justify-center items-center w-full h-full">
        <div
          className="relative flex justify-between items-center w-full max-w-[520px] rounded-2xl overflow-hidden p-5 sm:p-6
          border-[1.5px] border-[#4483FF]/60 shadow-[0_0_25px_rgba(68,131,255,0.4)]
          bg-gradient-to-b from-[#0E1530] via-[#162A5C] to-[#101C3D]"
        >
          {/* Center loader overlay (only on NEXT click) */}
          {loadingNext && (
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <div className="w-6 h-6 rounded-full border-2 border-white/70 border-t-transparent animate-spin" />
            </div>
          )}

          {/* Avatar Side */}
          <div className="relative flex flex-col items-center justify-center z-10">
            <div
              className="relative w-[85px] h-[85px] sm:w-[100px] sm:h-[100px] p-[2px]
              bg-gradient-to-r from-[#F7941D] via-[#D36AAA] via-[#82CBFC] to-[#78DFFF]
              rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.2)]"
            >
              <div className="w-full h-full bg-[#26458B] flex items-center justify-center rounded-xl overflow-hidden">
                <img
                  src={avatarSrc}
                  alt="User"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="mt-2 text-center">
              <h2 className="text-white font-semibold text-sm sm:text-base leading-tight tracking-wide">
                {displayName}
              </h2>
              <p className="text-gray-300 text-[10px] sm:text-xs">
                {displayStatus}
              </p>
              {error && (
                <span className="block mt-1 text-[10px] sm:text-xs text-red-300">
                  {error}
                </span>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="absolute left-1/2 -translate-x-1/2 h-[65%] w-[1.5px] bg-gradient-to-b from-transparent via-[#4483FF] to-transparent opacity-70" />

          {/* Buttons */}
          <div className="relative flex flex-col items-center justify-center z-10 gap-3">
            {/* Attack */}
            <div className="p-[2px] rounded-full bg-gradient-to-r from-[#F7941D] via-[#C357EA] via-[#82CBFC] to-[#78DFFF] shadow-[0_0_15px_rgba(255,255,255,0.3)]">
              <button
                className="px-6 sm:px-8 py-2 sm:py-2 rounded-full bg-[#0E1530]
                text-white font-bold text-sm sm:text-base tracking-wide
                shadow-[0_0_12px_rgba(68,131,255,0.8)] hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
                onClick={() => setBattleOpen(true)}
                disabled={attackDisabled}
              >
                ATTACK
              </button>
            </div>

            {/* Next Player */}
            <div className="p-[2px] rounded-full bg-gradient-to-r from-[#4483FF] via-[#1C7CEB] via-[#1E9FFF] to-[#78DFFF] shadow-[0_0_12px_rgba(68,131,255,0.5)]">
              <button
                className="px-6 sm:px-8 py-2 sm:py-2 rounded-full bg-[#162A5C]
                text-white font-semibold text-sm sm:text-base tracking-wide
                hover:bg-[#26458B] transition-colors disabled:opacity-50 disabled:hover:bg-[#162A5C]"
                onClick={handleNext}
                disabled={nextDisabled}
              >
                NEXT PLAYER
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {battleOpen && currentOpponent && (
        <BattleArenaModal
          open={battleOpen}
          onClose={() => setBattleOpen(false)}
          userName={displayName}
          status={displayStatus}
          opponent={currentOpponent}
          pid={pid}
        />
      )}
    </>
  );
}
