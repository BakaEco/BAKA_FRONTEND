import BackGround2 from "../components/Background2";
import Header from "../components/Header";
import VsBattleCard from "../components/VsBattleCard";
import soulSociety from "../assets/images/soulSociety.png";
import BattleFieldCard from "../components/BattleFieldCard";
import PlayerStatusCard from "../components/PlayerStatusCard";
import LeaderBoardBar from "../components/LeaderBoardBar";
import { useEffect, useMemo, useState, useRef } from "react";
import SoulSocietyModal from "../components/SoulSocietyModal";
import LiveBattleModal from "../components/LiveBattleModal";
import LeaderboardModal from "../components/LeaderBoardModal";
import useDisplayScaling from "../hooks/useDisplayScale";
import { FaSearch } from "react-icons/fa";
import AttackCard from "./AttackCard";
import { useAccount, useReadContract } from "wagmi";
import api from "../lib/api";
import VOTING_ABI from "../ABI/votingContract.json";


//const PHASE = 1;

// --- small, themed skeleton for battle cards (keeps shape, no UI change) ---
function BattleSkeleton({ windowSize, scale }) {
  return (
    <div
      className={`flex max-w-5xl h-9 sm:h-15 rounded-[10px] relative w-[24vh] sm:w-[35vh] lg:h-[7vh] lg:w-[36vh] animate-pulse ${
        scale <= 100
          ? "xl:h-20 xl:w-[26vw]"
          : scale <= 125
          ? "xl:h-[9vh] xl:w-[28vw]"
          : "xl:h-[9.5vh] xl:w-[28vw]"
      }`}
      style={{
        background: "linear-gradient(to bottom, #ffffff 10%, #e6eefc 95%)",
        boxShadow: "inset 0 4px 12px rgba(0,0,0,0.08)",
      }}
    />
  );
}

const BakaPhase2 = () => {

  const VOTING_ADDRESS = VOTING_ABI.address;
  const VOTING = VOTING_ABI.abi;
  const { data: currentPhaseRaw } = useReadContract({
    address: VOTING_ADDRESS,
    abi: VOTING,
    functionName: "currentPhase",
    query: { refetchInterval: 10000 },
  });
  const PHASE = useMemo(() => {
    const n = Number(currentPhaseRaw || 0);
    return n > 0 ? n - 1 : 0;
  }, [currentPhaseRaw]);

  // ---- existing UI state (unchanged) ----
  const [modal, setModal] = useState(false);
  const [liveModal, setLiveModal] = useState(false);
  const [leaderBoardModal, setLeaderBoardModal] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  useEffect(() => {
    setScale(displayScale * 100);
  }, [displayScale]);

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ---- NEW: data states ----
  const [players, setPlayers] = useState([]); // "PLAYER LIST"
  const [search, setSearch] = useState(""); // search by player name
  const [myBattles, setMyBattles] = useState([]); // "MY ACTIVE BATTLEFIELD"
  const [leaders, setLeaders] = useState([]); // LeaderBoardBar
  const [loading, setLoading] = useState(false);
  const [loadingBattles, setLoadingBattles] = useState(true); // loader just for MY ACTIVE BATTLEFIELD
  const { address: connected } = useAccount();
  const [allVsBattles, setAllVsBattles] = useState([]);   // all battles from API (enriched)
  const [vsCards, setVsCards] = useState([]);             // exactly 6 battles to render
  const [selectedVsBattle, setSelectedVsBattle] = useState(null);

  // ---- helpers: resilient GETs ----
  const tryGet = async (url, config) => {
    try {
      const { data } = await api.get(url, config);
      return data;
    } catch {
      return null;
    }
  };

  const toLower = (a) => (a || "").toLowerCase();

const weiToWhole18 = (weiStr) => {
  try {
    const v = BigInt(weiStr || "0");
    return (v / 10n ** 18n).toString(); // whole tokens only (no decimals)
  } catch {
    return "0";
  }
};

const shuffleCopy = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pickOrDuplicateSix = (arr) => {
  const n = arr.length;
  if (n === 0) return Array.from({ length: 6 }, () => null);

  if (n >= 6) return shuffleCopy(arr).slice(0, 6);

  // n < 6 => keep all, then randomly duplicate until 6
  const out = [...arr];
  while (out.length < 6) {
    out.push(arr[Math.floor(Math.random() * n)]);
  }
  return out;
};


  // ---- fetchers ----
  useEffect(() => {
    let cancelled = false;
  
    const load = async () => {
      setLoading(true);
      setLoadingBattles(true);
  
      try {
        // =====================================================
        // 1) FETCH PLAYERS (Winning Bundle)
        // =====================================================
        const p1 = await tryGet(`/phase/getWinningBundle`, {
          params: { pid: PHASE },
        });
  
        const usersRaw = Array.isArray(p1?.users) ? p1.users : [];
  
        // =====================================================
        // 2) FETCH GLOBAL PLAYER STATS (✔ FIXED PART)
        // =====================================================
        const statsResp = await api.get("/user/getAllUsersWithBattleDetials", {
          params: { phase: PHASE },
        });
  
        const statsList = statsResp?.data?.users || [];
  
        // Create lookup: address -> stats
        const statsMap = new Map();
        for (const s of statsList) {
          const addr = (s.address || "").toLowerCase();
          const ps = s.playerStats || {};
  
          statsMap.set(addr, {
            battles: Number(ps.battles ?? 0),
            wins: Number(ps.wins ?? 0),
            losses: Number(ps.losses ?? 0),
            ties: Number(ps.ties ?? 0),
            score: Number(ps.score ?? 0),
          });
        }
  
        // =====================================================
        // 3) BUILD enrichedPlayers (✔ FIX APPLIED HERE)
        // =====================================================
        const enrichedPlayers = [];
        for (const [i, u] of usersRaw.entries()) {
          const address = (u.address || "").toLowerCase();
  
          // Load profile for avatar/name
          let profile = null;
          try {
            const { data } = await api.get("/user/profile", {
              params: { address },
            });
            profile = data?.user || data;
          } catch {}
  
          const nft = u.nfts?.[0];
          const s = statsMap.get(address) || {
            battles: 0,
            wins: 0,
            losses: 0,
            ties: 0,
            score: 0,
          };
  
          enrichedPlayers.push({
            address,
            name: profile?.name || nft?.name || `Player #${i + 1}`,
            avatar: profile?.avatar?.imageUrl || nft?.uri || "",
            description: nft?.description || "",
            battles: s.battles,
            wins: s.wins,
            losses: s.losses,
            ties: s.ties,
            score: s.score,
            tokenIds: u.tokenIds || [],
          });
        }
  
        // =====================================================
        // 4) MY ACTIVE BATTLES — enriched with opponent profile
        // =====================================================
        const b = await tryGet(`/leaderboard/battles/${PHASE}`);
        const battlesRaw = b?.battles || b?.data || [];
  
        // Cache profiles for later use
        const profileCacheRef =
          (BakaPhase2.__profileCacheRef ||= new Map());
  
        const getProfile = async (addr) => {
          const key = toLower(addr);
          if (!key) return null;
          if (profileCacheRef.has(key)) return profileCacheRef.get(key);
  
          const data = await tryGet("/user/profile", {
            params: { address: key },
          });
  
          const user = data?.user || null;
          profileCacheRef.set(key, user);
          return user;
        };
  
        // Prefetch profiles
        const uniq = new Set();
        for (const x of battlesRaw || []) {
          if (x?.attacker) uniq.add(toLower(x.attacker));
          if (x?.defender) uniq.add(toLower(x.defender));
        }
  
        await Promise.all([...uniq].map(getProfile));
  
        // Enriched ALL battles (bottom vs-cards)
        const enrichedAll = (battlesRaw || []).map((x) => {
          const attackerAddr = toLower(x?.attacker);
          const defenderAddr = toLower(x?.defender);
  
          const attackerUser = attackerAddr
            ? profileCacheRef.get(attackerAddr)
            : null;
          const defenderUser = defenderAddr
            ? profileCacheRef.get(defenderAddr)
            : null;
  
          const totalWei =
            (BigInt(x?.attackerStake || "0") +
              BigInt(x?.defenderStake || "0")).toString();
  
          return {
            raw: x,
            battleId: x?.battleId,
            attacker: attackerAddr,
            defender: defenderAddr,
            attackerName: attackerUser?.name || "Nickname",
            defenderName: defenderUser?.name || "Nickname",
            totalStake: weiToWhole18(totalWei),
          };
        });
  
        // Build VsCard list (keep 6)
        const six = pickOrDuplicateSix(enrichedAll);
  
        // =====================================================
        // 5) MAP battles of logged-in player only
        // =====================================================
        const mappedBattles = [];
        const currentAddress = connected;
  
        for (const x of battlesRaw || []) {
          if (
            x.attacker?.toLowerCase() !== currentAddress.toLowerCase() &&
            x.defender?.toLowerCase() !== currentAddress.toLowerCase()
          ) {
            continue;
          }
  
          const isAttacker =
            currentAddress &&
            x.attacker?.toLowerCase() === currentAddress.toLowerCase();
          const isDefender =
            currentAddress &&
            x.defender?.toLowerCase() === currentAddress.toLowerCase();
  
          let status = "waiting";
          if (isAttacker && x?.clock?.attackerTurn) status = "defend";
          else if (isDefender && x?.clock?.attackerTurn == false)
            status = "defend";
  
          if (
            [
              "complete",
              "completed",
              "finished",
              "DefenderWin",
              "AttackerWin",
              "Tie",
            ].includes(x?.result)
          )
            status = "complete";
  
          const opponentAddress = isAttacker
            ? x.defender
            : isDefender
            ? x.attacker
            : null;
  
          let opponentProfile = null;
          try {
            if (opponentAddress) {
              const { data } = await api.get("/user/profile", {
                params: { address: opponentAddress.toLowerCase() },
              });
              opponentProfile = data?.user || data;
            }
          } catch {}
  
          mappedBattles.push({
            id:
              x.id ||
              x._id ||
              `${x.attacker}-${x.defender}-${x.startedAt || Date.now()}`,
            status,
            battleId: x.battleId,
            avatarUrl:
              opponentProfile?.avatar?.imageUrl ||
              x.opponentAvatar ||
              x.opponent?.avatar ||
              "",
            opponentName:
              opponentProfile?.name ||
              x.opponentName ||
              x.opponent?.name ||
              "Unknown Opponent",
            count: Number(x.power || x.amount || x.stake || 0),
          });
        }
  
        // =====================================================
        // 6) Leaderboard
        // =====================================================
        const l = await tryGet(`/leaderboard/getallleaders`, {
          params: { limit: 6 },
        });
  
        const list = l?.leaderboard || l?.top || l?.data || [];
        const mappedLeaders = (list || []).slice(0, 6).map((row, idx) => ({
          rank: row.rank || idx + 1,
          avatar: row.avatar || row.imgUrl || "",
        }));
  
        // =====================================================
        // 7) FINAL SETTERS
        // =====================================================
        if (!cancelled) {
          setPlayers(enrichedPlayers);
          setMyBattles(mappedBattles);
          setLeaders(mappedLeaders);
          setAllVsBattles(enrichedAll);
          setVsCards(six);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingBattles(false);
        }
      }
    };
  
    load();
    return () => {
      cancelled = true;
    };
  }, [PHASE]);
  
  

  // ---- search filter ----
  const filteredPlayers = useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.address?.toLowerCase().includes(q)
    );
  }, [players, search]);

  // skeleton/disabled fallbacks to keep UI populated
  const playerList = filteredPlayers.length
    ? filteredPlayers
    : Array.from({ length: 8 }, () => null);

  // ----- BATTLE VIEWPORT LOGIC -----
  const battleList = myBattles || [];

  // fixed-height classes for the viewport (max 3 visible; scroll for more)
  const battleViewportH = `
    h-[9.5rem] sm:h-[12.5rem] lg:h-[22vh]
    ${scale <= 100 ? "xl:h-[32vh]" : scale <= 125 ? "xl:h-[30vh]" : "xl:h-[28vh]"}
  `;

  return (
    <BackGround2>
      <div
        className={`absolute lg:top-4 ${
          scale <= 125 ? "xl:-top-12" : "top-0 xl:-top-12"
        }  left-0 w-full`}
      >
        <Header />
      </div>

      <div
        className={`w-full  h-[calc(100vw-25vw)]  flex flex-col top-14 sm:top-36 lg:top-44 ${
          scale <= 100
            ? "absolute xl:top-52 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-230px)] "
            : scale <= 125
            ? "absolute xl:top-34 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-230px)] "
            : "absolute  xl:top-27 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-230px)]"
        } `}
      >
        <div className="flex-1 flex justify-between items-center">
          <div className="h-[100%] flex gap-6">
            <div className="w-fit pl-4 sm:pl-10">
              {/* dynamic leaders (unchanged UI) */}
              <LeaderBoardBar
                setModal={setLeaderBoardModal}
                scale={scale}
                leaders={leaders}
                phase={PHASE}
              />
            </div>

            <div
              className={`flex flex-col gap-2 sm:gap-5 lg:gap-8 ${
                scale <= 100
                  ? "xl:gap-6"
                  : scale <= 125
                  ? "xl:gap-5"
                  : "xl:gap-4"
              }`}
            >
              {/* ===== MY ACTIVE BATTLEFIELD (dynamic) ===== */}
              <div
                className={`flex flex-col justify-start gap-1 sm:gap-3 lg:gap-4 ${
                  scale <= 100
                    ? "xl:gap-4"
                    : scale <= 125
                    ? "xl:gap-3"
                    : "xl:gap-3"
                }`}
              >
                <div
                  className={` sm:text-[9px] lg:text-[0.8rem] text-[4px] font-medium sm:p-2 p-[2px] text-white rounded-[2px] sm:rounded-[6px] lg:rounded-[10px] ${
                    scale <= 100
                      ? "xl:text-[12px]"
                      : scale <= 125
                      ? "xl:text-[8px]"
                      : "xl:text-[6px]"
                  }`}
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, black, rgba(0,0,0,0))",
                  }}
                >
                  MY ACTIVE BATTLEFIELD
                </div>
                {/* Fixed-height viewport: shows up to 3; scroll for more */}
                <div
                  className={`w-full overflow-y-auto ${battleViewportH} pr-1`}
                  style={{ scrollbarGutter: "stable" }}
                >
                  {/* Loader while fetching battles */}
                  {loadingBattles ? (
                    <div className="flex flex-col gap-2 sm:gap-4 lg:gap-5">
                      <BattleSkeleton windowSize={windowSize} scale={scale} />
                      <BattleSkeleton windowSize={windowSize} scale={scale} />
                      <BattleSkeleton windowSize={windowSize} scale={scale} />
                    </div>
                  ) : (
                    // Render battles (scrollable). If fewer than 3, pad with disabled cards to keep height.
                    <div className="flex flex-col gap-2 sm:gap-4 lg:gap-5">
                      {battleList.map((b, idx) => (
                        <div
                          key={`battle-${idx}-${b?.id || "x"}`}
                          className={`${b ? "" : "opacity-60 pointer-events-none"}`}
                        >
                          <BattleFieldCard
                            windowSize={windowSize}
                            scale={scale}
                            defend={b?.status === "defend"}
                            status={b?.status}
                            disabled={!b}
                            avatarUrl={b?.avatarUrl}
                            countVal={b?.count}
                            battleId={b?.battleId}
                          />
                        </div>
                      ))}
                      {battleList.length < 3 &&
                        Array.from({ length: 3 - battleList.length }).map(
                          (_, i) => (
                            <div
                              key={`pad-${i}`}
                              className="opacity-60 pointer-events-none"
                            >
                              <BattleFieldCard
                                windowSize={windowSize}
                                scale={scale}
                                defend={false}
                                status={"complete"}
                                disabled={true}
                                avatarUrl={""}
                                countVal={0}
                              />
                            </div>
                          )
                        )}
                    </div>
                  )}
                </div>
              </div>

              {/* ===== PLAYER LIST (dynamic + search) ===== */}
              <div
                className={`flex flex-col gap-1 lg:gap-3 ${
                  scale <= 100
                    ? "xl:gap-4"
                    : scale <= 125
                    ? "xl:gap-3"
                    : "xl:gap-2"
                }`}
              >
                <div
                  className={` sm:text-[9px] lg:text-[0.8rem] text-[4px] font-medium sm:p-2 p-[2px] text-white rounded-[2px] sm:rounded-[6px] lg:rounded-[10px] ${
                    scale <= 100
                      ? "xl:text-[12px]"
                      : scale <= 125
                      ? "xl:text-[8px]"
                      : "xl:text-[6px]"
                  }`}
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, black, rgba(0,0,0,0))",
                  }}
                >
                  PLAYER LIST
                </div>

                {/* Search box (exact UI retained, tighter mobile padding) */}
                {console.log("playerList",playerList)}
                <div
                  className="p-[1.5px] rounded-lg bg-gradient-to-r gradient-border w-[50%]"
                  style={{
                    boxShadow: "4px 4px 10px rgba(0, 0, 0, .3)",
                  }}
                >
                  <div
                    className={` h-3 sm:h-4 lg:h-5 p-[2px] sm:p-[4px] rounded-lg relative overflow-hidden bg-white flex items-center justify-center ${
                      scale <= 100
                        ? "xl:h-4"
                        : scale <= 125
                        ? "xl:h-5"
                        : "xl:h-4"
                    } `}
                    style={{
                      boxShadow:
                        "inset 4px 0px 4px -2px rgba(0, 0, 0, 0.5), inset 0px 4px 4px -2px rgba(0, 0, 0, 0.5)",
                    }}
                  >
                    <FaSearch className=" w-2 h-2 text-[#4483FF]  lg:w-3 lg:h-3" />
                    <input
                      className={`w-full h-full  sm:text-[8px] lg:text-[0.5rem] text-[4px] text-black bg-transparent border-none outline-none px-2 ${
                        scale <= 100
                          ? "xl:text-[10px]"
                          : scale <= 125
                          ? "xl:text-[8px]"
                          : "xl:text-[6px]"
                      }`}
                      placeholder="Type..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div
                  className={`${
                    scale <= 100
                      ? "xl:h-[18vh] xl:w-[31vw]"
                      : scale <= 125
                      ? "xl:h-[17.2vh] xl:w-[30vw]"
                      : "xl:h-[13vh] xl:w-[32vw]"
                  } ${
                    windowSize.width < 400
                      ? "h-8"
                      : windowSize.width < 750
                      ? "h-[12vw]"
                      : "sm:h-[25vw] sm:w-[43vh] lg:h-[22vw]"
                  } overflow-scroll xl:custom-scrollbar2 custom-scrollbar2-mobile flex flex-col gap-2 w-full`}
                >
                  {playerList.map((p, i) => (
                    <PlayerStatusCard
                      key={i}
                      windowSize={windowSize}
                      scale={scale}
                      avatar1={p?.avatar}
                      name1={p?.name || "Unknown"}
                      address1={p?.address}
                      rank1={i + 1}
                      battles1={p?.battles ?? 0}
                      wins1={p?.wins ?? 0}
                      losses1={p?.losses ?? 0}
                      ties1={p?.ties ?? 0}
                      score1={p?.score ?? 0}
                      disabled={!p}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ---- Middle: Attack Card (unchanged) ---- */}
          <div className="flex justify-center items-center w-full xl:w-[30%] h-full overflow-hidden">
            <div className="relative flex justify-center items-center w-full h-full">
              <div
                className="
                  w-[85vw]
                  sm:w-[70vw]
                  md:w-[55vw]
                  lg:w-[45vw]
                  xl:w-[100%]
                  aspect-[4/3]
                  max-h-[26vh]
                  flex
                  justify-center
                  items-center
                  overflow-hidden
                  scale-[0.8] sm:scale-[0.9] md:scale-[0.95] xl:scale-[1]
                  transition-transform duration-300
                "
                style={{ transformOrigin: "center" }}
              >
                <AttackCard pid={PHASE} wallet={connected}/>
              </div>
            </div>
          </div>

          <div
            className={`"w-1/2  sm:h-55 h-35 lg:h-[32vw] relative  flex items-center justify-end" ${
              scale <= 100
                ? "xl:h-80"
                : scale <= 125
                ? "xl:h-[36vh]"
                : "xl:h-[36vh]"
            }`}
          >
            <img
              src={soulSociety}
              alt="Soul Society"
              className="h-full object-contain cursor-pointer"
              onClick={() => setModal(true)}
            />
          </div>
        </div>

        <div className="relative overflow-visible flex justify-center items-center gap-2 sm:gap-4 px-2 py-2 sm:px-4 sm:py-4">
  {(vsCards.length ? vsCards : Array.from({ length: 6 }, () => null)).map((b, i) => (
    <VsBattleCard
      key={`vs-${i}-${b?.battleId || "x"}`}
      setModal={setLiveModal}
      windowSize={windowSize}
      scale={scale}
      battle={b}
      onSelect={setSelectedVsBattle}
    />
  ))}
</div>

      </div>

      <SoulSocietyModal
        open={modal}
        setModal={setModal}
        tab={""}
        windowSize={windowSize}
        scale={scale}
        phase={PHASE}
      />
      <LiveBattleModal
  open={liveModal}
  setModal={setLiveModal}
  tab={"Active Battle"}
  windowSize={windowSize}
  scale={scale}
  battles={allVsBattles}
  selectedBattle={selectedVsBattle}
/>

      <LeaderboardModal
        isOpen={leaderBoardModal}
        setModal={setLeaderBoardModal}
        windowSize={windowSize}
        scale={scale}
      />
    </BackGround2>
  );
};

export default BakaPhase2;
