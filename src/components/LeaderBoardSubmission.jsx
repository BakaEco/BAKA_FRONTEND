import user2 from "../assets/images/user2.png";
import rank from "../assets/images/rank.png";
import rank1 from "../assets/images/1st.png";
import rank2 from "../assets/images/2nd.png";
import rank3 from "../assets/images/3rd.png";
import UserCard from "./UserCard";
import { FaArrowDown, FaArrowUp } from "react-icons/fa6";
import { useEffect, useMemo, useState } from "react";
import { getProfile } from "../lib/profile";

const shortText = (s = "", n = 140) => {
  const text = String(s || "").trim();
  if (!text) return "";
  return text.length > n ? text.slice(0, n).trimEnd() + "..." : text;
};

const asLower = (x) => String(x || "").toLowerCase();

const LeaderBoardSubmission = ({
  scale,
  windowSize,
  leaders = [],
  metric = "upvotes", // "upvotes" | "downvotes" | "comments" | "scores"
  onOpenSubmission,   // (submissionId) => void
}) => {
  const [profiles, setProfiles] = useState({});

  // ✅ Fetch profiles in parallel (based on leaders[].address)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const addrs = Array.from(
        new Set((leaders || []).map((x) => asLower(x?.address)).filter(Boolean))
      );

      const results = await Promise.all(
        addrs.map(async (addr) => {
          try {
            const p = await getProfile(addr);
            return [addr, p];
          } catch {
            return [addr, null];
          }
        })
      );

      if (!cancelled) {
        const map = {};
        for (const [addr, p] of results) map[addr] = p;
        setProfiles(map);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [leaders]);

  // ✅ Convert API response -> UI rows
  const rows = useMemo(() => {
    const m = String(metric || "upvotes").toLowerCase();

    return (leaders || []).map((x, i) => {
      const addr = asLower(x?.address);
      const p = profiles[addr];

      const top = x?.topSubmission || {};
      const rankNo = Number(x?.rank || i + 1);

      const totalUp = Number(x?.totalUpvotes ?? 0);
      const totalDown = Number(x?.totalDownvotes ?? 0);
      const totalCom = Number(x?.totalComments ?? 0);
      const totalScore = Number(x?.totalScore ?? 0);

      const scoreValue =
        m === "downvotes" ? totalDown :
        m === "comments" ? totalCom :
        m === "scores" ? totalScore :
        totalUp;

      return {
        rank: rankNo,
        address: addr,
        name: p?.name || "USER NICKNAME",
        status: p?.status || "Staking data",
        avatarUrl: p?.avatarUrl || "",
        // ✅ from topSubmission
        submissionId: top?._id || "",
        title: top?.title || "—",
        type: (top?.type || "—").toString(),
        text: top?.text || "",
        // ✅ totals
        upvotes: totalUp,
        downvotes: totalDown,
        comments: totalCom,
        score: scoreValue,
      };
    });
  }, [leaders, profiles, metric]);

  const iconSize =
    windowSize?.width < 640
      ? 5
      : windowSize?.width < 1280
      ? 6
      : scale <= 100
      ? 12
      : scale <= 125
      ? 10
      : 8;

  const LeaderBoardStats = ({ user }) => {
    const bg =
      user?.rank === 1
        ? "bg-[linear-gradient(to_bottom,_#7E1716_0%,_#861F18_4%,_#9F351E_18%,_#B04623_33%,_#BA4F26_50%,_#BE5327_69%,_#7E1716_100%)]"
        : user.rank === 2
        ? "bg-[linear-gradient(to_bottom,_#000000_0%,_#181818_8%,_#343434_33%,_#454E4E_55%,_#565656_69%,_#515151_76%,_#444444_83%,_#252F2F_91%,_#111111_99%,_#000000_100%)]"
        : user.rank === 3
        ? "bg-[linear-gradient(to_bottom,_#5A3815_0%,_#773A1C_18%,_#845721_35%,_#8F5E24_54%,_#936126_76%,_#8E5D24_82%,_#815420_88%,_#684419_95%,_#533412_100%)]"
        : "bg-gradient-to-t from-blue-800 to-blue-500 border-white border-[1px]";

    return (
      <div
        className={`w-full h-full ${bg} rounded-2xl ${
          scale <= 100 ? "xl:px-2" : "xl:px-1"
        }`}
      >
        <table className="w-full border-collapse">
          <tbody>
            <tr>
              {/* Profile */}
              <td className="px-3 py-2">
                <div className="flex items-center gap-3">
                  <UserCard
                    gradientBorder={"!p-[2px]"}
                    height={`sm:h-11 h-8 ${
                      scale <= 100 ? "xl:h-12" : "xl:h-10"
                    }`}
                    width={`sm:w-11 w-8 ${
                      scale <= 100 ? "xl:w-12" : "xl:w-10"
                    }`}
                    image={user.avatarUrl ? user.avatarUrl : user2}
                    imageFit="cover"
                    bgColor={"bg-blue-600"}
                    rounded={`!rounded-[4px] ${
                      scale <= 125 ? "xl:!rounded-[6px]" : "xl:!rounded-[4px]"
                    }`}
                    imageSize={
                      windowSize?.width < 640
                        ? "22px 22px"
                        : windowSize?.width < 1280
                        ? "32px 32px"
                        : `${scale <= 100 ? "36px 36px" : "30px 30px"}`
                    }
                  />

                  <div>
                    <p
                      className={`text-white text-[10px] sm:text-[14px] font-medium ${
                        scale <= 100
                          ? "xl:text-[20px]"
                          : scale <= 125
                          ? "xl:text-[18px]"
                          : "xl:text-[14px]"
                      }`}
                    >
                      {user.name}
                    </p>

                    <p
                      className={`text-blue-100 text-[5px] sm:text-[8px] ${
                        scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                      }`}
                    >
                      {user.status}
                    </p>

                    <p
                      className={`text-white font-medium flex items-center gap-2 mt-1 text-[6px] sm:text-[8px] ${
                        scale <= 125 ? "xl:text-[10px]" : "xl:text-[8px]"
                      }`}
                    >
                      <span>
                        {metric === "scores"
                          ? "Score"
                          : metric === "comments"
                          ? "Comments"
                          : metric === "downvotes"
                          ? "Downvotes"
                          : "Upvotes"}
                      </span>
                      <span className="px-2 py-0.5 rounded-md">{user.score}</span>
                    </p>
                  </div>
                </div>
              </td>

              {/* Title */}
              <td className="px-2 py-4 text-center align-top">
                <div className="flex justify-center items-center h-full">
                  <p
                    className={`text-white text-[7px] sm:text-[10px] font-medium ${
                      scale <= 100
                        ? "xl:text-[10px]"
                        : scale <= 125
                        ? "xl:text-[9px]"
                        : "xl:text-[8px]"
                    }`}
                    title={user.title}
                  >
                    {user.title}
                  </p>
                </div>
              </td>

              {/* Type */}
              <td className="px-2 py-4 text-center align-top">
                <div className="flex justify-center items-center h-full">
                  <p
                    className={`text-white text-[7px] sm:text-[10px] font-medium ${
                      scale <= 100
                        ? "xl:text-[10px]"
                        : scale <= 125
                        ? "xl:text-[9px]"
                        : "xl:text-[8px]"
                    }`}
                  >
                    {user.type}
                  </p>
                </div>
              </td>

              {/* Fragment label */}
              <td className="px-2 py-2 text-center align-middle">
                <div className="flex justify-center items-center h-full">
                  <p
                    className={`text-white text-[8px] sm:text-[10px] font-medium ${
                      scale <= 100 ? "xl:text-sm" : "xl:text-[9px]"
                    }`}
                  >
                    Story Fragment
                  </p>
                </div>
              </td>

              {/* Fragment text */}
              <td className="px-2 py-2 align-middle">
                <div className="flex justify-center items-center h-full">
                  <p
                    className={`w-24 sm:w-30 text-white text-justify text-[6px] sm:text-[8px] ${
                      scale <= 100
                        ? "xl:text-[10px] xl:w-48"
                        : scale <= 125
                        ? "xl:text-[8px] xl:w-40"
                        : "xl:text-[6px] xl:w-26"
                    }`}
                    title={user.text}
                  >
                    {shortText(user.text, 160) || "—"}
                  </p>
                </div>
              </td>

              {/* Actions */}
              <td className="px-2 py-2 align-middle">
                <div className="flex justify-end items-center">
                  <div
                    className={`${
                      user?.rank === 1
                        ? "border-[#B04623]"
                        : user.rank === 2
                        ? "border-[#8E8C89]"
                        : user.rank === 3
                        ? "border-[#936126]"
                        : "border-blue-200/60"
                    } bg-[linear-gradient(to_bottom,_rgba(1,8,97,0.4)_18%,_rgba(0,0,0,0.2)_70%)] border-[1px] rounded-[10px] px-3 py-2 flex items-center gap-4`}
                  >
                    <div className="flex items-center gap-1">
                      <div
                        className="rounded-[2px] sm:rounded-[3px] xl:rounded-[4px] p-[2px] sm:p-1 xl:p-1"
                        style={{
                          background:
                            "linear-gradient(to bottom, white 60%, #d8d8d8 99%)",
                        }}
                        title="Downvotes"
                      >
                        <FaArrowDown size={iconSize} className="text-[#4483FF]" />
                      </div>

                      <div
                        className="rounded-[2px] sm:rounded-[3px] xl:rounded-[4px] p-[2px] sm:p-1 xl:p-1"
                        style={{
                          background:
                            "linear-gradient(to bottom, white 60%, #d8d8d8 99%)",
                        }}
                        title="Upvotes"
                      >
                        <FaArrowUp size={iconSize} className="text-[#4483FF]" />
                      </div>

                      <span
                        className={`font-semibold ml-2 text-[8px] text-white sm:text-[8px] ${
                          scale <= 100
                            ? "xl:text-sm"
                            : scale <= 125
                            ? "xl:text-xs"
                            : "xl:text-[8px]"
                        }`}
                      >
                        {user.upvotes}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-white" title="Comments">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={scale <= 100 ? 16 : scale <= 125 ? 14 : 12}
                        height={scale <= 100 ? 14 : scale <= 125 ? 12 : 10}
                        viewBox="0 0 16 14"
                        fill="white"
                      >
                        <path d="M2.50518 0.291875L12.1163 0.291019C13.993 0.290164 15.1336 0.44539 15.1391 2.52084L15.1396 8.32143C15.1396 9.49135 15.0126 10.587 13.5213 10.9379C12.9982 11.061 12.3974 11.0075 11.8591 11.0073L9.71352 11.0054H7.14372C6.60182 11.2939 2.95394 13.8066 2.81874 13.8176C2.35227 13.8555 2.50332 12.9568 2.50336 12.7019L2.50518 11.0054C-0.00528453 11.1396 0.0284752 9.36065 0.0294768 7.56907L0.028809 3.10148C0.0283397 1.31656 0.436536 0.382821 2.50518 0.291875Z" />
                      </svg>

                      <span
                        className={`font-semibold text-[8px] ml-1 sm:text-[8px] ${
                          scale <= 100
                            ? "xl:text-sm"
                            : scale <= 125
                            ? "xl:text-xs"
                            : "xl:text-[8px]"
                        }`}
                      >
                        {user.comments}
                      </span>
                    </div>

                    {!!user.submissionId && typeof onOpenSubmission === "function" && (
                      <button
                        onClick={() => onOpenSubmission(user.submissionId)}
                        className="text-white text-[8px] sm:text-[10px] font-semibold underline underline-offset-2"
                      >
                        View
                      </button>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div
      className={`flex flex-col gap-3 sm:gap-4 p-4 sm:p-6 lg:py-10 lg:px-20 ${
        scale <= 100
          ? "xl:py-10 xl:px-40 xl:gap-6"
          : "xl:py-10 xl:px-28 xl:gap-6"
      }`}
    >
      {rows.map((user) => (
        <div key={`${user.rank}-${user.address}`} className="flex justify-center items-center flex-1">
          {/* Badge */}
          <div
            className={`sm:w-22 sm:h-14 w-18 h-10 relative mt-1 ${
              scale <= 100 ? "xl:w-28 xl:h-16" : scale <= 125 ? "xl:w-26 xl:h-14" : "xl:w-24 xl:h-16"
            }`}
          >
            <div className="relative w-full h-full">
              {user.rank === 1 ? (
                <img
                  src={rank1}
                  alt="Badge"
                  className={`absolute inset-0 -top-2 sm:w-18 sm:h-18 w-14 h-14 object-contain z-0 ${
                    scale <= 125 ? "xl:w-32 xl:h-20" : "xl:w-16 xl:h-16"
                  }`}
                />
              ) : user.rank === 2 ? (
                <img
                  src={rank2}
                  alt="Badge"
                  className={`absolute inset-0 -top-2 sm:w-18 sm:h-18 w-14 h-14 object-contain z-0 ${
                    scale <= 125 ? "xl:w-32 xl:h-20" : "xl:w-16 xl:h-16"
                  }`}
                />
              ) : user.rank === 3 ? (
                <img
                  src={rank3}
                  alt="Badge"
                  className={`absolute inset-0 -top-2 sm:w-18 sm:h-18 w-14 h-14 object-contain z-0 ${
                    scale <= 125 ? "xl:w-32 xl:h-20" : "xl:w-16 xl:h-16"
                  }`}
                />
              ) : (
                <img
                  src={rank}
                  alt="Badge"
                  className={`absolute inset-0 sm:w-22 sm:h-14 w-18 h-10 object-cover z-0 ${
                    scale <= 100 ? "xl:w-28 xl:h-16" : scale <= 125 ? "xl:w-26 xl:h-14" : "xl:w-24 xl:h-16"
                  }`}
                />
              )}

              {user.rank > 3 && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div
                    className={`px-3 py-1 text-[8px] font-bold text-yellow-300 shadow-md ${
                      scale <= 100 ? "xl:text-sm" : scale <= 125 ? "xl:text-[12px]" : "xl:text-[10px]"
                    }`}
                  >
                    {user.rank}ᵗʰ
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ✅ FIX: className (not class) */}
          <div
            className={`p-[4px] sm:p-[6px] ${
              scale <= 100 ? "xl:p-2" : scale <= 125 ? "xl:p-[5px]" : "xl:p-[3.5px]"
            } rounded-2xl w-full ${
              user.rank === 1
                ? "bg-gradient-to-b from-[#FFFCF1] via-[#fdecb8] via-[#E1A61E_82%] to-[#E1A61E]"
                : user.rank === 2
                ? "bg-gradient-to-b from-[#FFFFFF] from-47% via-[#757373] via-95% to-[#6b6969]"
                : user.rank === 3
                ? "bg-gradient-to-b from-[#FFFCF1] via-[#fdecb8] via-[#E1A61E_82%] to-[#E1A61E]"
                : ""
            }`}
          >
            <LeaderBoardStats user={user} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LeaderBoardSubmission;
