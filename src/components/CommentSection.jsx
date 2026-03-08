import { useState, useEffect, useCallback, useMemo } from "react";
import { FaHeart } from "react-icons/fa";
import grid from "../assets/images/grid.png";
import { BiChevronDown, BiChevronUp } from "react-icons/bi";
import { FaUser } from "react-icons/fa6";
import api from "../lib/api";
import { useAccount } from "wagmi";
import { toast } from "react-toastify";

const UserIcon = ({ windowSize, extraclass, iconClass, scale }) => {
  return (
    <div className={`p-[2px] flex justify-center items-center !rounded-full bg-gradient-to-r  gradient-border`}>
      <div className={`${extraclass} bg-white rounded-full`}>
        <FaUser className={`${iconClass} text-[#4483FF] rounded-full`} />
      </div>
    </div>
  );
};

function nestComments(flat = []) {
  const byId = new Map();
  const roots = [];

  for (const c of flat) {
    byId.set(String(c._id), { ...c, replies: [] });
  }

  for (const c of byId.values()) {
    const pid = c.parentId ? String(c.parentId) : null;
    if (pid && byId.has(pid)) byId.get(pid).replies.push(c);
    else roots.push(c);
  }

  // keep order
  roots.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  for (const r of roots) {
    r.replies.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }
  return roots;
}

export default function CommentSection({ scale, windowSize, submissionId, onCounts }) {
  const { address } = useAccount();

  const [comment, setComment] = useState("");
  const [replySections, setReplySections] = useState({});
  const [replyText, setReplyText] = useState({});
  const [flatComments, setFlatComments] = useState([]);

  const maxChars = 99;

  const toggleReplySection = (commentId) => {
    setReplySections((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const handleReplyChange = (commentId, text) => {
    setReplyText((prev) => ({
      ...prev,
      [commentId]: text,
    }));
  };

  const loadComments = useCallback(async () => {
    try {
      if (!submissionId) return;
      const { data } = await api.get(`/submissions/submissions/${submissionId}/comments`);
      setFlatComments(data?.comments || []);
    } catch (e) {
      console.error(e);
      setFlatComments([]);
    }
  }, [submissionId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const comments = useMemo(() => nestComments(flatComments), [flatComments]);

  const postComment = useCallback(async () => {
    try {
      if (!address) return toast.error("Connect wallet");
      if (!submissionId) return;

      const text = String(comment || "").trim();
      if (!text) return;

      const { data } = await api.post(`/submissions/submissions/${submissionId}/comments`, {
        authorAddress: address,
        text,
      });

      setComment("");
      await loadComments();
      onCounts?.(data?.counts);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Comment failed");
    }
  }, [address, submissionId, comment, loadComments, onCounts]);

  const postReply = useCallback(
    async (parentId) => {
      try {
        if (!address) return toast.error("Connect wallet");
        if (!submissionId) return;

        const text = String(replyText[parentId] || "").trim();
        if (!text) return;

        const { data } = await api.post(`/submissions/submissions/${submissionId}/comments`, {
          authorAddress: address,
          text,
          parentId,
        });

        setReplyText((prev) => ({ ...prev, [parentId]: "" }));
        await loadComments();
        onCounts?.(data?.counts);
      } catch (e) {
        toast.error(e?.response?.data?.message || "Reply failed");
      }
    },
    [address, submissionId, replyText, loadComments, onCounts]
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 mb-4">
        <div
          className={`flex flex-col relative w-full p-2 sm:p-2 ${
            scale <= 100 ? "xl:p-4" : scale <= 125 ? "xl:p-3" : "xl:p-2"
          }`}
        >
          <div
            className="absolute inset-0 rounded-[13px] z-0"
            style={{
              backgroundColor: "#010f2b",
            }}
          ></div>

          <div
            className="absolute inset-0 rounded-[10px] z-0"
            style={{
              backgroundImage: `url(${grid})`,
              backgroundSize: "200% 200%",
              backgroundPosition: "center",
              opacity: 0.2,
            }}
          ></div>

          <div className="relative z-10 flex flex-col">
            <textarea
              maxLength={maxChars}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Insert comment"
              className={`"w-full h-6 sm:h-8 border-none text-white text-[0.5rem]  rounded-lg bg-transparent resize-none font-medium focus:outline-none custom-scrollbar-mobile focus:ring-0 sm:text-[0.7rem] ${
                scale <= 100
                  ? "xl:text-[0.9rem] xl:h-12 "
                  : scale <= 125
                  ? "xl:text-[0.7rem] xl:h-10 "
                  : "xl:text-[0.6rem] xl:h-8 "
              }`}
            />
            <div className="flex justify-end items-center text-white mt-2 gap-2">
              <span
                className={`text-[0.4rem] sm:text-[0.5rem] ${
                  scale <= 100
                    ? "xl:text-xs"
                    : scale <= 125
                    ? "xl:text-[0.6rem]"
                    : "xl:text-[0.4rem]"
                }`}
              >
                {comment.length}/{maxChars}
              </span>
              <button
                className={` px-3 sm:px-4 py-0.5 sm:py-1 border border-white rounded-md hover:bg-white hover:text-black transition text-[0.4rem] sm:text-[0.5rem] ${
                  scale <= 100
                    ? "xl:text-[0.7rem]"
                    : scale <= 125
                    ? "xl:text-[0.6rem]"
                    : "xl:text-[0.4rem]"
                }`}
                onClick={postComment}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-gradient-to-b from-[#fdf9ec] to-[#fff8e5] px-2">
        <div
          className={`h-[42.5vw] sm:h-[35vw]  flex-grow overflow-y-auto ${
            windowSize?.width > 1280 ? "custom-scrollbar3 " : ""
          } pr-2 ${
            scale <= 100
              ? "xl:h-[42vh]"
              : scale <= 125
              ? "xl:h-[42vh]"
              : "xl:h-[42vh]"
          } `}
        >
          {comments.map((c) => (
            <div key={c._id} className=" sm:px-3">
              <div
                className={`py-4 flex gap-3 sm:gap-3 ${
                  scale <= 100
                    ? "xl:gap-3"
                    : scale <= 125
                    ? "xl:gap-2"
                    : "xl:gap-3"
                }`}
              >
                <div>
                  <UserIcon
                    scale={scale}
                    extraclass={`w-4.5 h-4.5 sm:w-6 sm:h-6 flex justify-center items-end ${
                      scale <= 100
                        ? "xl:h-10 xl:w-10"
                        : scale <= 125
                        ? "xl:h-8 xl:w-8"
                        : "xl:h-6 xl:w-6"
                    }`}
                    iconClass={`w-3.5 h-3.5 sm:w-5 sm:h-5 ${
                      scale <= 100
                        ? "xl:h-8 xl:w-8"
                        : scale <= 125
                        ? "xl:h-7 xl:w-7"
                        : "xl:h-5 xl:w-5"
                    }`}
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-1 sm:gap-3">
                    <div
                      className={`font-bold text-gray-900 text-[0.5rem] sm:text-[0.7rem] ${
                        scale <= 100
                          ? "xl:text-[1rem]"
                          : scale <= 125
                          ? "xl:text-[0.8rem]"
                          : "xl:text-[0.7rem]"
                      }`}
                    >
                      {String(c.authorAddress || "User Name").slice(0, 6)}...
                    </div>
                    <div
                      className={`text-[0.3rem] sm:text-[0.4rem] ${
                        scale <= 100
                          ? "xl:text-[0.6rem]"
                          : scale <= 125
                          ? "xl:text-[0.5rem]"
                          : "xl:text-[0.4rem]"
                      } text-gray-500`}
                    >
                      {c.createdAt ? new Date(c.createdAt).toLocaleString() : ""}
                    </div>
                  </div>

                  <p
                    className={`mt-1 sm:mt-1  text-gray-800 text-[0.4rem] sm:text-[0.5rem] ${
                      scale <= 100
                        ? "xl:text-[0.7rem] xl:mt-2"
                        : scale <= 125
                        ? "xl:text-[0.6rem] xl:mt-1"
                        : "xl:text-[0.5rem] xl:mt-1"
                    }`}
                  >
                    {c.text}
                  </p>

                  <div
                    className={`flex items-center gap-4 mt-1 sm:mt-2 xl:mt-2 text-[0.4rem] sm:text-[0.5rem] ${
                      scale <= 100
                        ? "xl:text-[0.7rem] xl:mt-2"
                        : scale <= 125
                        ? "xl:text-[0.6rem] xl:mt-1"
                        : "xl:text-[0.5rem] xl:mt-2"
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <FaHeart className="text-red-500" /> {0}
                    </span>
                    <button
                      className="text-blue-500 hover:underline flex items-center gap-1 cursor-pointer"
                      onClick={() => toggleReplySection(c._id)}
                    >
                      Reply
                    </button>
                  </div>

                  {c.replies?.length > 0 && (
                    <div
                      className={`mt-2 sm:mt-1 flex items-center gap-1 text-blue-600 text-[0.4rem] sm:text-[0.5rem] ${
                        scale <= 100
                          ? "xl:text-[0.7rem]"
                          : scale <= 125
                          ? "xl:text-[0.6rem]"
                          : "xl:text-[0.5rem]"
                      } cursor-pointer`}
                      onClick={() => toggleReplySection(c._id)}
                    >
                      {replySections[c._id] ? (
                        <BiChevronUp size={20} />
                      ) : (
                        <BiChevronDown size={20} />
                      )}
                      <span className="flex items-center gap-1">
                        <UserIcon
                          scale={scale}
                          extraclass={`w-2 h-2 sm:w-3 sm:h-3 flex justify-center items-end ${
                            scale <= 100
                              ? "xl:h-6 xl:w-6"
                              : scale <= 125
                              ? "xl:h-5 xl:w-5"
                              : "xl:h-3 xl:w-3"
                          }`}
                          iconClass={`w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 ${
                            scale <= 100
                              ? "xl:h-5 xl:w-5"
                              : scale <= 125
                              ? "xl:h-4 xl:w-4"
                              : "xl:h-2.5 xl:w-2.5"
                          }`}
                        />
                        {c.replies.length} {c.replies.length === 1 ? "Reply" : "Replies"}
                      </span>
                    </div>
                  )}

                  {replySections[c._id] && (
                    <div
                      className={`mt-0 sm:mt-0  border-gray-300 ${
                        scale <= 100
                          ? "xl:mt-3 "
                          : scale <= 125
                          ? "xl:mt-1"
                          : "xl:mt-3 "
                      }`}
                    >
                      {(c.replies || []).map((reply) => (
                        <div key={reply._id} className="py-3 flex gap-3">
                          <div>
                            <UserIcon
                              scale={scale}
                              extraclass={`w-3 h-3 sm:w-5 sm:h-5 flex justify-center items-end ${
                                scale <= 100
                                  ? "xl:h-7.5 xl:w-7.5"
                                  : scale <= 125
                                  ? "xl:h-6 xl:w-6"
                                  : "xl:h-4.5 xl:w-4.5"
                              }`}
                              iconClass={`w-2 h-2 sm:w-4 sm:h-4 ${
                                scale <= 100
                                  ? "xl:h-6 xl:w-6"
                                  : scale <= 125
                                  ? "xl:h-5 xl:w-5"
                                  : "xl:h-4 xl:w-4"
                              }`}
                            />
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-[3px] sm:gap-2">
                              <div
                                className={`font-bold text-gray-900  text-[0.4rem] sm:text-[0.5rem] ${
                                  scale <= 100
                                    ? "xl:text-[0.8rem]"
                                    : scale <= 125
                                    ? "xl:text-[0.7rem]"
                                    : "xl:text-[0.5rem]"
                                }`}
                              >
                                {String(reply.authorAddress || "Reply User").slice(0, 6)}...
                              </div>
                              <div
                                className={`text-[0.2rem] sm:text-[0.3rem] ${
                                  scale <= 100
                                    ? "xl:text-[0.6rem]"
                                    : scale <= 125
                                    ? "xl:text-[0.4rem]"
                                    : "xl:text-[0.3rem]"
                                } text-gray-500`}
                              >
                                {reply.createdAt ? new Date(reply.createdAt).toLocaleString() : ""}
                              </div>
                            </div>

                            <p
                              className={`mt-1 text-gray-800 text-[0.35rem] sm:text-[0.45rem] ${
                                scale <= 100
                                  ? "xl:text-[0.7rem]"
                                  : scale <= 125
                                  ? "xl:text-[0.6rem]"
                                  : "xl:text-[0.4rem]"
                              }`}
                            >
                              {reply.text}
                            </p>

                            <div
                              className={`flex items-center gap-3 mt-1 text-[0.35rem] sm:text-[0.45rem] ${
                                scale <= 100
                                  ? "xl:text-[0.7rem]"
                                  : scale <= 125
                                  ? "xl:text-[0.6rem]"
                                  : "xl:text-[0.5rem]"
                              }`}
                            >
                              <span className="flex items-center gap-1">
                                <FaHeart className="text-red-500 " /> {0}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div className=" mt-0 sm:mt-2 flex items-center gap-2">
                        <div className="flex justify-center items-center">
                          <UserIcon
                            scale={scale}
                            extraclass={`w-3 h-3 sm:w-5 sm:h-5 flex justify-center items-end ${
                              scale <= 100
                                ? "xl:h-7.5 xl:w-7.5"
                                : scale <= 125
                                ? "xl:h-6 xl:w-6"
                                : "xl:h-4.5 xl:w-4.5"
                            }`}
                            iconClass={`w-2 h-2 sm:w-4 sm:h-4 ${
                              scale <= 100
                                ? "xl:h-6 xl:w-6"
                                : scale <= 125
                                ? "xl:h-5 xl:w-5"
                                : "xl:h-4 xl:w-4"
                            }`}
                          />
                        </div>

                        <div className="flex-1 relative mb-2 sm:mb-0">
                          <input
                            type="text"
                            value={replyText[c._id] || ""}
                            onChange={(e) => handleReplyChange(c._id, e.target.value)}
                            placeholder="Add a reply..."
                            className={`w-full border border-gray-300 rounded-full px-1 sm:px-2 xl:px-4 py-[2px] sm:py-1 text-[0.35rem] focus:outline-none focus:ring-2 focus:ring-blue-300   sm:text-[0.45rem] ${
                              scale <= 100
                                ? "xl:text-[0.7rem]"
                                : scale <= 125
                                ? "xl:text-[0.6rem]"
                                : "xl:text-[0.4rem]"
                            }`}
                          />
                          {(replyText[c._id] || "").length > 0 && (
                            <button
                              className={`absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-500 font-medium text-[0.35rem] sm:text-[0.45rem] ${
                                scale <= 100
                                  ? "xl:text-[0.7rem]"
                                  : scale <= 125
                                  ? "xl:text-[0.6rem]"
                                  : "xl:text-[0.4rem] top-4"
                              }`}
                              onClick={() => postReply(c._id)}
                            >
                              Post
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <hr className={`text-[#4483FF] mx-3`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
