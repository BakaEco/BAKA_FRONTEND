import { useState, useMemo, memo, useEffect, useCallback, useRef } from "react";
import pattern from "../assets/images/patern.png";
import UserCard from "./UserCard";
import user2 from "../assets/images/user2.png";
import CommentSection from "./CommentSection";
import { FaArrowDown, FaArrowUp, FaTimes } from "react-icons/fa";
import { BiPencil, BiCheck } from "react-icons/bi";
import { useAccount } from "wagmi";
import api from "../lib/api";
import { getProfile } from "../lib/profile";
import { toast } from "react-toastify";

const ModalContent = memo(({ isLarge, scale, windowSize, onClose, submissionId }) => {
  const { address } = useAccount();

  const [isEditing, setIsEditing] = useState(false);

  const [submission, setSubmission] = useState(null);
  const [profile, setProfile] = useState(null);

  const [text, setText] = useState("");
  const [backupText, setBackupText] = useState("");

  const [counts, setCounts] = useState({
    upvotes: 0,
    downvotes: 0,
    comments: 0,
    score: 0,
  });

  // ✅ Same pattern as BribesPage: cache + track blob urls for cleanup
  const createdUrlsRef = useRef(new Set());
  const mediaCache = useRef(new Map());

  // ✅ submission media resolved to blob URL (image/video)
  const [safeSubmissionMedia, setSafeSubmissionMedia] = useState("");
  const [safeAvatar, setSafeAvatar] = useState("");

  const loadSafeMedia = useCallback(async (url, fallback = "") => {
    const key = url || fallback;
    if (!key) return "";

    // already cached?
    if (mediaCache.current.has(key)) {
      return mediaCache.current.get(key);
    }

    try {
      let src = key;

      // if it's already a blob url, keep it
      if (!src.startsWith("blob:")) {
        const res = await fetch(src);
        const blob = await res.blob();
        src = URL.createObjectURL(blob);
        createdUrlsRef.current.add(src); // ✅ track for cleanup
      }

      mediaCache.current.set(key, src);
      return src;
    } catch (e) {
      // fallback to original url (same as your BribesPage)
      return key;
    }
  }, []);

  // ✅ Cleanup blobs on unmount
  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
      createdUrlsRef.current.clear();
      mediaCache.current.clear();
    };
  }, []);

  // Fetch submission + profile + resolve media like BribesPage
  useEffect(() => {
    let dead = false;

    (async () => {
      try {
        if (!submissionId) return;

        const { data } = await api.get(`/submissions/submissions/${submissionId}`);
        const item = data?.item || data?.submission || null;
        if (dead) return;

        setSubmission(item);
        setText(item?.text || "");
        setBackupText(item?.text || "");
        setCounts({
          upvotes: Number(item?.upvotesCount ?? 0),
          downvotes: Number(item?.downvotesCount ?? 0),
          comments: Number(item?.commentsCount ?? 0),
          score: Number(item?.score ?? 0),
        });

        // ✅ Resolve submission imageUrl to blob url (same way)
        const resolvedSubmissionMedia = await loadSafeMedia(item?.imageUrl || "", "");
        if (!dead) setSafeSubmissionMedia(resolvedSubmissionMedia || "");

        // profile
        const p = await getProfile(item?.createdByAddress);

        if (!dead) setProfile(p);

        // ✅ Optional: resolve avatar to blob too (if avatar is on 8100)
        const resolvedAvatar = await loadSafeMedia((p?.avatarUrl || "").trim(), "");
        if (!dead) setSafeAvatar(resolvedAvatar || "");
      } catch (e) {
        console.error(e);
      }
    })();

    return () => {
      dead = true;
    };
  }, [submissionId, loadSafeMedia]);

  const handleEdit = () => {
    setBackupText(text);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setText(backupText);
    setIsEditing(false);
  };

  const handleSave = () => {
    setBackupText(text);
    setIsEditing(false);
  };

  const onVote = useCallback(
    async (value) => {
      try {
        if (!address) return toast.error("Connect wallet");
        if (!submissionId) return;

        const { data } = await api.post(`/submissions/submissions/${submissionId}/vote`, {
          voterAddress: address,
          value,
        });

        const c = data?.counts || {};
        setCounts((prev) => ({
          upvotes: c.upvotes ?? prev.upvotes,
          downvotes: c.downvotes ?? prev.downvotes,
          comments: c.comments ?? prev.comments,
          score: c.score ?? prev.score,
        }));
      } catch (e) {
        toast.error(e?.response?.data?.message || "Vote failed");
      }
    },
    [address, submissionId]
  );

  const iconSize =
    windowSize?.width < 640
      ? 5
      : windowSize?.width < 1024
      ? 8
      : windowSize?.width < 1280
      ? 12
      : scale <= 100
      ? 18
      : scale <= 125
      ? 15
      : 10;

  const messageIcon = {
    width:
      windowSize?.width < 640
        ? "12"
        : windowSize?.width < 1024
        ? "15"
        : windowSize?.width < 1280
        ? "20"
        : `${scale <= 100 ? "24" : scale <= 125 ? "20" : "15"}`,
    height:
      windowSize?.width < 640
        ? "12"
        : windowSize?.width < 1024
        ? "20"
        : windowSize?.width < 1280
        ? "15"
        : `${scale <= 100 ? "24" : scale <= 125 ? "20" : "15"}`,
  };

  const modalStyle = useMemo(
    () =>
      scale <= 100
        ? "w-[65vw] h-[60vh]"
        : scale <= 125
        ? "w-[67vw] h-[65vh]"
        : "w-[62vw] h-[65vh]",
    [scale]
  );

  const creator = String(submission?.createdByAddress || "").toLowerCase();
  const me = String(address || "").toLowerCase();
  const canEdit = creator && me && creator === me;

  // ✅ Use safe avatar first; fallback to original; fallback to static
  const avatarUrl =
    safeAvatar ||
    ((profile?.avatarUrl || "").trim() ? profile.avatarUrl : "") ||
    user2;

  const name = profile?.name || "USER NICKNAME";
  const status = profile?.status || "Status Quo";

  return (
    <div
      className={` relative ${
        isLarge ? modalStyle : "w-[60vh] sm:w-[75vh] sm:h-[52vw] lg:w-[900px] lg:h-[420px] h-[70vw]"
      } flex flex-col`}
    >
      <button
        onClick={onClose}
        className="mt-2 z-20 text-white hover:text-red-400 hover:bg-transparent p-1 bg-red-500 cursor-pointer rounded-full transition-colors self-center absolute -top-5 -right-3"
        title="close modal"
      >
        <FaTimes className=" w-2 h-2 xl:w-4 xl:h-4" />
      </button>

      <div className="grid grid-cols-3 gap-3 flex-grow">
        <div className="description col-span-2 flex flex-col">
          <div className="flex-grow relative">
            <div
              className="absolute inset-0 rounded-lg z-0"
              style={{
                background: `linear-gradient(to bottom,
                  #FFFFFF 0%,
                  #FEFCF8 11%,
                  #FEF5E7 26%,
                  #FDE9CB 100%)`,
              }}
            />
            <div
              className="absolute inset-0 rounded-lg z-0"
              style={{
                backgroundImage: `url(${pattern})`,
                backgroundSize: "60% 50%",
                backgroundPosition: "center",
                opacity: 0.5,
              }}
            />

            <div
              className={`absolute inset-0 w-full h-full flex gap-2 p-2 sm:p-3 ${
                scale <= 100 ? "xl:p-4" : scale <= 125 ? "xl:p-3" : "xl:p-2"
              }`}
            >
              <div
                className={`w-[35vh] pl-4 pr-2 sm:pr-6 xl:pr-6 py-6 sm:w-[40vh] ${
                  scale <= 100 ? "xl:w-[32vw]" : scale <= 125 ? "xl:w-[37vw]" : "xl:w-[32vw]"
                }`}
              >
                <div
                  className={`flex items-center gap-3 sm:gap-4  relative pl-2 ${
                    scale <= 100 ? "xl:gap-6" : scale <= 125 ? "xl:gap-6" : "xl:gap-3"
                  } `}
                >
                  <UserCard
                    image={avatarUrl}
                    imageFit="cover"
                    customShadow
                    bgColor={"bg-[#4483FF]"}
                    height={`${
                      scale <= 100 ? "xl:h-20" : scale <= 125 ? "xl:h-16" : "xl:h-11"
                    } sm:h-10 h-8 lg:h-15`}
                    width={`${
                      scale <= 100 ? "xl:w-20" : scale <= 125 ? "xl:w-16" : "xl:w-11"
                    }  sm:w-10 w-8 lg:w-15`}
                    imageSize={
                      windowSize?.width < 640
                        ? "25px 25px"
                        : windowSize?.width < 1024
                        ? "30px 30px"
                        : windowSize?.width < 1280
                        ? "48px 48px"
                        : `${
                            scale <= 100 ? "66px 66px" : scale <= 125 ? "52px 52px" : "35px 35px"
                          }`
                    }
                    rounded={"!rounded-[8px]"}
                    gradientBorder={`p-[1.5px] sm:p-[2px]  ${
                      scale <= 100 ? "xl:p-[3px]" : scale <= 125 ? "xl:p-[3px]" : "xl:p-[2px]"
                    }`}
                  />
                  <div className="flex flex-col gap-2">
                    <div>
                      <h2
                        className={`${
                          scale <= 100
                            ? "xl:text-[1.4rem]"
                            : scale <= 125
                            ? "xl:text-[1.2rem]"
                            : "xl:text-[0.9rem]"
                        } font-bold  sm:text-[0.9rem] lg:text-[1.1rem] text-[0.6rem] text-[#4483FF]`}
                      >
                        {name}
                      </h2>
                      <p
                        className={` flex items-center gap-0.5  ${
                          scale <= 100
                            ? "xl:text-[0.9rem]"
                            : scale <= 125
                            ? "xl:text-[0.7rem]"
                            : "xl:text-[0.5rem]"
                        } sm:text-[0.5rem] text-[0.4rem] lg:text-[0.6rem] text-[#4483FF] `}
                      >
                        {status}{" "}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className={`flex flex-col text-[#4483FF] gap-1.5 sm:gap-2  pl-2 py-2 ${
                    scale <= 100 ? "xl:gap-3" : scale <= 125 ? "xl:gap-3" : "xl:gap-1"
                  }`}
                >
                  <h4
                    className={`text-[0.5rem] sm:text-[0.8rem] lg:text-[0.9rem] font-bold  ${
                      scale <= 100
                        ? "xl:text-[1.4rem]"
                        : scale <= 125
                        ? "xl:text-[1.1rem]"
                        : "xl:text-[0.9rem]"
                    }`}
                  >
                    {submission?.title || "Title"}
                  </h4>
                  <p
                    className={`text-[0.4rem] sm:text-[0.6rem] lg:text-[0.7rem] font-bold  ${
                      scale <= 100 ? "xl:text-[0.9rem]" : scale <= 125 ? "xl:text-[0.7rem]" : "xl:text-[0.5rem]"
                    }`}
                  >
                    {submission?.type ? `Type of Proposal: ${submission.type}` : "Type of Proposal"}
                  </p>
                  <div
                    className={` flex justify-start items-center text-[0.4rem] sm:text-[0.6rem] gap-3 lg:text-[0.7rem] sm:gap-4 font-bold  ${
                      scale <= 100
                        ? "xl:text-[0.8rem] xl:gap-10"
                        : scale <= 125
                        ? "xl:text-[0.7rem] xl:gap-6"
                        : "xl:text-[0.5rem] xl:gap-4 "
                    }`}
                  >
                    <p>Baka Scores</p>
                    <p>{counts.score}</p>
                  </div>
                </div>

                {/* ✅ Submission media (blob style like BribesPage) */}
                <div
                  className={`flex justify-center items-center my-6 sm:my-10  ${
                    scale <= 100 ? "xl:my-12" : scale <= 125 ? "xl:my-8" : "xl:my-6"
                  } `}
                >
                  <div
                    className={`flex justify-center items-center bg-[#4483FF] w-28 h-20 sm:w-36 sm:h-30 rounded-[6px] lg:h-36 lg:w-48 sm:rounded-[10px] ${
                      scale <= 100
                        ? "xl:w-58 xl:h-38 xl:rounded-[10px]"
                        : scale <= 125
                        ? "xl:w-42 xl:h-32 xl:rounded-[10px]"
                        : "xl:w-36 xl:h-28 xl:rounded-[10px]"
                    }`}
                  >
                    {safeSubmissionMedia ? (
                      <img
                        src={safeSubmissionMedia}
                        alt="submission"
                        className="w-full h-full object-cover rounded-[6px] sm:rounded-[10px]"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <p
                        className={` text-white font-semibold text-[0.6rem] sm:text-[0.7rem]  ${
                          scale <= 100
                            ? "xl:text-[1.2rem]"
                            : scale <= 125
                            ? "xl:text-[1rem]"
                            : "xl:text-[0.8rem]"
                        }`}
                      >
                        IMAGE
                      </p>
                    )}
                  </div>
                </div>

                <div className=" flex justify-start items-center gap-0 ">
                  <div className="flex items-center gap-2 text-[#4483FF]">
                    <div className="bg-[#4483FF] rounded-[4px] p-1" onClick={() => onVote(-1)}>
                      <FaArrowDown size={iconSize} className="text-white" />
                    </div>
                    <span
                      className={`text-[0.5rem] sm:text-[0.6rem] lg:text-[0.7rem]  font-semibold ${
                        scale <= 100 ? "xl:text-[0.9rem]" : scale <= 125 ? "xl:text-[0.7rem]" : "xl:text-[0.5rem]"
                      }`}
                    >
                      {counts.upvotes - counts.downvotes}
                    </span>
                    <div className="bg-[#4483FF] rounded-[4px] p-1" onClick={() => onVote(1)}>
                      <FaArrowUp size={iconSize} className="text-white" />
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-gray-800">
                    <span
                      className={`text-[0.5rem] sm:text-[0.6rem] lg:text-[0.7rem] text-[#4483FF] ml-2  font-semibold ${
                        scale <= 100 ? "xl:text-[0.9rem]" : scale <= 125 ? "xl:text-[0.7rem]" : "xl:text-[0.5rem]"
                      }`}
                    >
                      {counts.comments}
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={messageIcon?.width}
                      height={messageIcon?.height}
                      viewBox="0 0 16 14"
                      fill="#4483FF"
                    >
                      <path
                        d="M2.50518 0.291875L12.1163 0.291019C13.993 0.290164 15.1336 0.44539 15.1391 2.52084L15.1396 8.32143C15.1396 9.49135 15.0126 10.587 13.5213 10.9379C12.9982 11.061 12.3974 11.0075 11.8591 11.0073L9.71352 11.0054H7.14372C6.60182 11.2939 2.95394 13.8066 2.81874 13.8176C2.35227 13.8555 2.50332 12.9568 2.50336 12.7019L2.50518 11.0054C-0.00528453 11.1396 0.0284752 9.36065 0.0294768 7.56907L0.028809 3.10148C0.0283397 1.31656 0.436536 0.382821 2.50518 0.291875Z"
                        fill="#4483FF"
                      />
                      <path
                        d="M3.7809 4.76265C4.80198 4.70359 4.88933 6.03394 3.94532 6.19301C2.97634 6.27592 2.79183 4.95378 3.7809 4.76265Z"
                        fill="#4483FF"
                      />
                      <path
                        d="M7.38675 4.76299C8.51648 4.74137 8.62756 5.90718 7.7293 6.19335C6.73439 6.30524 6.456 5.19875 7.38675 4.76299Z"
                        fill="#4483FF"
                      />
                      <path
                        d="M11.3029 4.762C12.2457 4.6567 12.4309 5.93636 11.5011 6.19237C10.4579 6.26442 10.306 4.8933 11.3029 4.762Z"
                        fill="#4483FF"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="p-[4px] rounded-xl bg-gradient-to-r gradient-border h-full w-full" style={{ boxShadow: "none" }}>
                <div className="flex flex-col relative w-full h-full">
                  <div className="absolute inset-0 rounded-[10px] sm:rounded-lg xl:rounded-xl z-0" style={{ backgroundColor: "#4483FF" }} />
                  <div
                    className="absolute inset-0  rounded-[10px] sm:rounded-lg xl:rounded-xl z-0"
                    style={{
                      backgroundImage: `url(${pattern})`,
                      backgroundSize: "70% 70%",
                      backgroundPosition: "center",
                      opacity: 0.2,
                    }}
                  />

                  <div className={`flex justify-end gap-3 z-1 p-3 sm:p-3 ${scale <= 100 ? "xl:p-3" : scale <= 125 ? "xl:p-3" : "xl:p-3"}`}>
                    {!isEditing ? (
                      <div
                        className={`p-1.5 bg-black/50 hover:bg-black/30 rounded-full cursor-pointer`}
                        onClick={() => (canEdit ? handleEdit() : toast.error("Not allowed"))}
                      >
                        <BiPencil
                          className={`w-2 h-2 sm:w-3 sm:h-3 text-white ${
                            scale <= 100 ? "xl:w-5 xl:h-5" : scale <= 125 ? "xl:w-4 xl:h-4" : "xl:w-3 xl:h-3"
                          }`}
                        />
                      </div>
                    ) : (
                      <>
                        <div className={`p-1.5 bg-black/50 hover:bg-black/30 rounded-full cursor-pointer`} onClick={handleCancel}>
                          <FaTimes
                            className={`w-2 h-2 sm:w-3 sm:h-3 text-red-500 ${
                              scale <= 100 ? "xl:w-5 xl:h-5" : scale <= 125 ? "xl:w-4 xl:h-4" : "xl:w-3 xl:h-3"
                            }`}
                          />
                        </div>
                        <div className={`p-1.5 bg-black/50 hover:bg-black/30 rounded-full cursor-pointer`} onClick={handleSave}>
                          <BiCheck
                            className={`w-2 h-2 sm:w-3 sm:h-3 text-white ${
                              scale <= 100 ? "xl:w-5 xl:h-5" : scale <= 125 ? "xl:w-4 xl:h-4" : "xl:w-3 xl:h-3"
                            }`}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {isEditing ? (
                    <textarea
                      className={`w-full h-full rounded-lg px-4 py-2 sm:py-3 text-white placeholder-white/50 outline-none border-none focus:ring-blue-500 resize-none relative z-10 bg-transparent text-[0.4rem] sm:text-[0.6rem] ${
                        scale <= 100 ? "xl:text-[0.8rem] xl:rounded-xl" : scale <= 125 ? "xl:text-[0.7rem]" : "xl:text-[0.55rem]"
                      }`}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                    />
                  ) : (
                    <div
                      className={`whitespace-pre-line w-full h-full rounded-lg px-4 py-2 sm:py-3 text-white relative z-10 bg-transparent text-[0.4rem] sm:text-[0.6rem] overflow-y-auto custom-scrollbar-mobile ${
                        scale <= 100 ? "xl:text-[0.8rem] xl:rounded-xl" : scale <= 125 ? "xl:text-[0.7rem]" : "xl:text-[0.55rem]"
                      }`}
                    >
                      {text}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="comment col-span-1 flex flex-col">
          <div className="p-[4px] rounded-xl bg-gradient-to-r gradient-border h-full" style={{ boxShadow: "none" }}>
            <div className="flex flex-col relative w-full h-full">
              <div className="absolute inset-0 rounded-[13px] z-0" style={{ backgroundColor: "#4483FF" }} />
              <div
                className="absolute inset-0 rounded-[10px] z-0"
                style={{
                  backgroundImage: `url(${pattern})`,
                  backgroundSize: "150% 70%",
                  backgroundPosition: "center",
                  opacity: 0.2,
                }}
              />
              <div className="relative z-10 h-full p-3">
                <CommentSection
                  scale={scale}
                  windowSize={windowSize}
                  submissionId={submissionId}
                  onCounts={(c) => setCounts((prev) => ({ ...prev, comments: c?.comments ?? prev.comments }))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ModalContent.displayName = "ModalContent";

const SubmissionPostModal = ({ scale, windowSize, onClose, submissionId }) => {
  return (
    <>
      {windowSize?.width > 1280 ? (
        <ModalContent isLarge={true} scale={scale} windowSize={windowSize} onClose={onClose} submissionId={submissionId} />
      ) : (
        <ModalContent scale={scale} windowSize={windowSize} onClose={onClose} submissionId={submissionId} />
      )}
    </>
  );
};

export default memo(SubmissionPostModal);
