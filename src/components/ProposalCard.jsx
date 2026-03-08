import user2 from "../assets/images/user2.png";
import UserCard from "./UserCard";
import { FaArrowDown } from "react-icons/fa";
import { FaArrowUp } from "react-icons/fa";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useAccount } from "wagmi";
import api from "../lib/api";
import { getProfile } from "../lib/profile";
import { toast } from "react-toastify";

export default function ProposalCard({
  windowSize,
  gradientBorder,
  gradientHeight,
  gradientWidth,
  rounded,
  outerShadow,
  scale,
  submission,
  onOpen,
}) {
  const { address } = useAccount();

  const [profile, setProfile] = useState(null);
  const [localCounts, setLocalCounts] = useState({
    upvotes: Number(submission?.upvotesCount ?? 0),
    downvotes: Number(submission?.downvotesCount ?? 0),
    comments: Number(submission?.commentsCount ?? 0),
    score: Number(submission?.score ?? 0),
  });

  useEffect(() => {
    setLocalCounts({
      upvotes: Number(submission?.upvotesCount ?? 0),
      downvotes: Number(submission?.downvotesCount ?? 0),
      comments: Number(submission?.commentsCount ?? 0),
      score: Number(submission?.score ?? 0),
    });
  }, [submission]);

  useEffect(() => {
    let dead = false;
    (async () => {
      const p = await getProfile(submission?.createdByAddress);
      if (!dead) setProfile(p);
    })();
    return () => {
      dead = true;
    };
  }, [submission?.createdByAddress]);

  const iconSize =
    windowSize?.width < 640
      ? 3
      : windowSize?.width < 1024
      ? 6
      : windowSize?.width < 1280
      ? 8
      : 6;

  const messageIcon = {
    width: `${
      windowSize?.width < 640
        ? "10"
        : windowSize?.width < 1024
        ? "10"
        : windowSize?.width < 1280
        ? "16"
        : `${scale <= 100 ? "10" : scale <= 125 ? "10" : "10"}`
    }`,
    height: `${
      windowSize?.width < 640
        ? "10"
        : windowSize?.width < 1024
        ? "10"
        : windowSize?.width < 1280
        ? "16"
        : `${scale <= 100 ? "10" : scale <= 125 ? "10" : "10"}`
    }`,
  };

  const avatarUrl = useMemo(() => {
    const url = String(profile?.avatarUrl || "").trim();
    return url ? url : user2;
  }, [profile]);

  const name = profile?.name || "USER NICK NAME";
  const status = profile?.status || "Status Quo";

  const onVote = useCallback(
    async (value, e) => {
      e?.stopPropagation();
      try {
        if (!address) return toast.error("Connect wallet");

        const { data } = await api.post(`/submissions/submissions/${submission?._id}/vote`, {
          voterAddress: address,
          value, // 1 or -1
        });

        const counts = data?.counts || {};
        setLocalCounts((prev) => ({
          upvotes: counts.upvotes ?? prev.upvotes,
          downvotes: counts.downvotes ?? prev.downvotes,
          comments: counts.comments ?? prev.comments,
          score: counts.score ?? prev.score,
        }));
      } catch (err) {
        toast.error(err?.response?.data?.message || "Vote failed");
      }
    },
    [address, submission?._id]
  );

  return (
    <div
      className={`${gradientBorder ? gradientBorder : "p-[2px]"} ${
        rounded ? rounded : "!rounded-[22px]"
      } bg-gradient-to-r ${gradientWidth ? gradientWidth : ""} ${
        gradientHeight ? gradientHeight : ""
      } gradient-border `}
      style={{
        boxShadow: outerShadow ? "4px 4px 10px rgba(0, 0, 0, 1)" : "none",
      }}
      onClick={onOpen}
    >
      <div
        className={` rounded-[22px] p-3 sm:p-4   relative overflow-hidden ${
          scale <= 100 ? "xl:p-6" : scale <= 125 ? " xl:p-6" : " xl:p-3"
        } `}
        style={{
          background: "linear-gradient(to bottom, white 60%, #d8d8d8 99%)",
        }}
      >
        <div
          className={`flex items-center gap-4 mb-2 sm:mb-4  ${
            scale <= 100 ? "xl:mb-6" : scale <= 125 ? "xl:mb-4" : "xl:mb-6"
          } `}
        >
          <UserCard
            image={avatarUrl}
            imageFit="cover"
            bgColor={"bg-[#00563f]"}
            outerShadow
            rounded={`!rounded-[6px] sm:!rounded-[4px] lg:!rounded-[6px] ${
              scale <= 100
                ? "xl:!rounded-xl"
                : scale <= 125
                ? "xl:!rounded-[6px]"
                : "xl:!rounded-[10px]"
            }`}
            gradientBorder={`p-[1px] sm:p-[1.5px] ${
              scale <= 100
                ? "xl:p-[4px]"
                : scale <= 125
                ? "xl:p-[3px]"
                : "xl:p-[2px]"
            }`}
            height={` h-[10vw] sm:h-7  lg:h-12  ${
              scale <= 100 ? "xl:h-16" : scale <= 125 ? "xl:h-12" : "xl:h-10"
            }`}
            width={` w-[10vw] sm:w-7  lg:w-12 ${
              scale <= 100 ? "xl:w-16" : scale <= 125 ? "xl:w-12" : "xl:w-10"
            }`}
            imageSize={
              windowSize?.width < 620
                ? "8vw 8vw"
                : windowSize?.width < 1024
                ? "22px 22px"
                : windowSize?.width < 1280
                ? "4vw 4vw"
                : `${
                    scale <= 100
                      ? "52px 52px"
                      : scale <= 125
                      ? "40px 40px"
                      : "32px 32px"
                  }`
            }
          />
          <div>
            <h1
              className={`text-[10px] sm:text-[10px] font-bold leading-tight lg:text-[14px] ${
                scale <= 100
                  ? " xl:text-xl"
                  : scale <= 125
                  ? " xl:text-[14px]"
                  : " xl:text-[10px]"
              } `}
            >
              {name}
            </h1>
            <p
              className={`text-[6px] sm:text-[6px]  text-gray-600/80 lg:text-[10px] ${
                scale <= 100
                  ? "xl:text-sm"
                  : scale <= 125
                  ? "xl:text-[8px]"
                  : "xl:text-[8px]"
              }`}
            >
              {status}
            </p>
          </div>
        </div>

        <h2
          className={`text-[8px] sm:text-[8px]  font-bold mb-2  lg:text-[12px] ${
            scale <= 100
              ? "xl:text-lg"
              : scale <= 125
              ? "xl:text-[12px]"
              : "xl:text-[10px]"
          }`}
        >
          {submission?.title || "Tittle"}
        </h2>

        <p
          className={`text-[4px] sm:text-[5px]  text-black mb-1 leading-relaxed lg:text-[6px] ${
            scale <= 100
              ? "xl:text-[10px]"
              : scale <= 125
              ? "xl:text-[8px]"
              : "xl:text-[6px]"
          } `}
        >
          {submission?.text ||
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur......."}
        </p>

        <div
          className={` mb-2 sm:mb-4 flex flex-col gap-2  ${
            scale <= 100
              ? "xl:gap-6 xl:mb-6 "
              : scale <= 125
              ? "xl:gap-3 xl:mb-3 "
              : "xl:gap-2 xl:mb-2 "
          } `}
        >
          <p
            className={`text-[8px]  font-semibold lg:text-[10px] ${
              scale <= 100
                ? "xl:text-[12px]"
                : scale <= 125
                ? "xl:text-[10px]"
                : "xl:text-[8px]"
            }`}
          >
            Type of Proposal
          </p>
          <div
            className={`flex justify-start gap-6 mt-2 text-[8px] lg:text-[10px]  font-semibold ${
              scale <= 100
                ? "xl:text-[12px]"
                : scale <= 125
                ? "xl:text-[10px]"
                : "xl:text-[8px]"
            }`}
          >
            <span>Baka Score</span>
            <span>{Number(localCounts?.score ?? 0)}</span>
          </div>
        </div>

        <div className="bg-gray-500/40  rounded-[10px] px-2 py-1 sm:px-4 sm:py-2 xl:px-4 xl:py-2 flex justify-start items-center gap-6 ">
          <div className="flex items-center gap-1 text-gray-800">
            <div className="bg-green-800 rounded-[4px] p-1" onClick={(e) => onVote(-1, e)}>
              <FaArrowDown size={iconSize} className="text-white" />
            </div>
            <div className="bg-green-800 rounded-[4px] p-1" onClick={(e) => onVote(1, e)}>
              <FaArrowUp size={iconSize} className="text-white" />
            </div>
            <div></div>
            <span
              className={`text-[6px] sm:text-[8px]  font-semibold lg:text-[10px] ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[8px]"
                  : "xl:text-[6px]"
              }`}
            >
              {Number(localCounts?.upvotes ?? 0) - Number(localCounts?.downvotes ?? 0)}
            </span>
          </div>

          <div className="flex items-center gap-1 text-gray-800">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={messageIcon?.width}
              height={messageIcon?.height}
              viewBox="0 0 16 14"
              fill="none"
            >
              <path
                d="M2.50518 0.291875L12.1163 0.291019C13.993 0.290164 15.1336 0.44539 15.1391 2.52084L15.1396 8.32143C15.1396 9.49135 15.0126 10.587 13.5213 10.9379C12.9982 11.061 12.3974 11.0075 11.8591 11.0073L9.71352 11.0054H7.14372C6.60182 11.2939 2.95394 13.8066 2.81874 13.8176C2.35227 13.8555 2.50332 12.9568 2.50336 12.7019L2.50518 11.0054C-0.00528453 11.1396 0.0284752 9.36065 0.0294768 7.56907L0.028809 3.10148C0.0283397 1.31656 0.436536 0.382821 2.50518 0.291875ZM2.02623 0.885506C0.473617 1.15869 0.631232 2.35655 0.630781 3.49518L0.631025 7.94995C0.631268 8.39853 0.585886 8.88933 0.679917 9.3292C1.03846 11.0065 2.98204 10.0731 3.08816 10.6755C3.12095 10.8615 3.09388 11.0979 3.09496 11.2882L3.09577 12.928L5.34116 11.4658C6.77021 10.5194 6.39996 10.4259 8.15181 10.4262L10.5735 10.4272L12.1319 10.4286C13.9381 10.4288 14.5294 10.2569 14.531 8.25903L14.5316 6.92124C14.532 5.47567 14.556 4.02556 14.5284 2.58042C14.4966 0.90226 13.7553 0.884992 12.224 0.885078L9.80494 0.885164C7.2133 0.885335 4.61742 0.855332 2.02623 0.885506Z"
                fill="black"
              />
              <path
                d="M3.7809 4.76265C4.80198 4.70359 4.88933 6.03394 3.94532 6.19301C2.97634 6.27592 2.79183 4.95378 3.7809 4.76265Z"
                fill="black"
              />
              <path
                d="M7.38675 4.76299C8.51648 4.74137 8.62756 5.90718 7.7293 6.19335C6.73439 6.30524 6.456 5.19875 7.38675 4.76299Z"
                fill="black"
              />
              <path
                d="M11.3029 4.762C12.2457 4.6567 12.4309 5.93636 11.5011 6.19237C10.4579 6.26442 10.306 4.8933 11.3029 4.762Z"
                fill="black"
              />
            </svg>
            <span
              className={`text-[6px] sm:text-[8px]  font-semibold lg:text-[10px] ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[8px]"
                  : "xl:text-[6px]"
              }`}
            >
              {Number(localCounts?.comments ?? 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
