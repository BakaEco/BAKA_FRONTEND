// LeaderboardModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import pattern from "../assets/images/patern.png";
import CountDiv from "./CountDiv";
import UserCard from "./UserCard";
import user2 from "../assets/images/user2.png";
import rank from "../assets/images/rank.png";
import ep1 from "../assets/images/episode1.png";
import rank1 from "../assets/images/1st.png";
import rank2 from "../assets/images/2nd.png";
import rank3 from "../assets/images/3rd.png";
import crown from "../assets/images/crown.png";
import count from "../assets/images/count.png";
import { FaTimes } from "react-icons/fa";

import api from "../lib/api"; // ✅ shared axios instance

export default function LeaderboardModal({
  tab,
  setModal,
  setActiveTab,
  isOpen,
  windowSize,
  scale,
}) {
  const [leaders, setLeaders] = useState([]); // leaderboard stats (max 20)
  const [profiles, setProfiles] = useState({}); // address -> { name, avatar, status }

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    (async () => {
      try {
        // 1) Fetch leaderboard (max 20)
        const { data } = await api.get(`/leaderboard/getallleaders`, {
          params: { limit: 20 },
        });

        const lb = Array.isArray(data?.leaderboard) ? data.leaderboard : [];
        const list = lb.slice(0, 20);

        if (cancelled) return;
        setLeaders(list);

        // 2) Fetch profiles from /user/profile for each address (nickname/avatar/status)
        //    NOTE: your API expects: /user/profile?address=0x...
        const uniq = Array.from(
          new Set(
            list
              .map((x) => String(x?.address || x?._id || "").toLowerCase())
              .filter(Boolean)
          )
        );

        const results = await Promise.all(
          uniq.map(async (addr) => {
            try {
              const resp = await api.get(`/user/profile`, {
                params: { address: addr },
              });

              // supports either {user:{...}} or direct object response
              const u = resp?.data?.user || resp?.data || null;
              return [
                addr,
                {
                  name: u?.name || "",
                  status: u?.status || "",
                  avatar:
                    u?.avatar?.imageUrl ||
                    u?.avatar?.image ||
                    u?.avatar ||
                    null,
                },
              ];
            } catch (e) {
              return [addr, { name: "", status: "", avatar: null }];
            }
          })
        );

        if (cancelled) return;
        setProfiles(Object.fromEntries(results));
      } catch (e) {
        console.error("❌ leaderboard/profile load error", e);
        if (!cancelled) {
          setLeaders([]);
          setProfiles({});
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const top3 = useMemo(() => leaders.slice(0, 3), [leaders]);
  const rest = useMemo(() => leaders.slice(0, 20), [leaders]);

  const getAddr = (u) => String(u?.address || u?._id || "").toLowerCase();
  const getAvatar = (u) => {
    const p = profiles[getAddr(u)];
    return p?.avatar || user2;
  };
  const getName = (u) => {
    const p = profiles[getAddr(u)];
    return p?.name || u?.name || "Unknown Player";
  };
  const getStatus = (u) => {
    const p = profiles[getAddr(u)];
    return p?.status || "Status quo";
  };
  const getCardImage = (u) => u?.featuredImage || u?.image || ep1;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div
        className={`relative w-[500px] h-[300px]  sm:w-[650px] sm:h-[460px] lg:w-[810px] lg:h-[620px]  z-10   overflow-y-visible shadow-lg p-6 border-[4px] bg-[#23313a] border-yellow-50 mt-8 xl:mt-0  rounded-none ${
          scale <= 100
            ? "xl:w-[900px] xl:max-h-[68vh]"
            : scale <= 125
            ? "xl:w-[54vw] xl:max-h-[70vh]"
            : "xl:w-[50vw] xl:max-h-[70vh]"
        }`}
        style={{
          boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          backgroundImage: `url(${pattern})`,
          backgroundRepeat: "no-repeat, no-repeat",
          backgroundPosition: "top left, bottom right",
          backgroundSize: "cover",
          backgroundBlendMode: "multiply",
        }}
      >
        <button
          onClick={() => {
            setModal(false);
          }}
          className={`absolute -top-7 sm:-top-7  lg:-top-9 right-0 text-white bg-red-600 rounded-full  cursor-pointer p-1  flex items-center justify-center  ${
            scale <= 100
              ? "xl:-top-9 "
              : scale <= 125
              ? "xl:-top-9"
              : "xl:-top-7"
          }`}
          style={{
            boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
          }}
        >
          <FaTimes
            className={` w-2 h-2  ${
              scale <= 100
                ? "xl:h-4 xl:w-4"
                : scale <= 125
                ? "xl:h-3 xl:w-3"
                : "xl:h-2 xl:w-2"
            } `}
          />
        </button>

        <div
          className={`flex justify-start absolute -left-1 sm:-top-7.5 xl:-top-10 -top-5 ${
            scale <= 100 ? "" : scale <= 125 ? "" : ""
          }`}
        >
          <div
            className={`relative xl:w-[220px] sm:w-[140px] sm:h-[30px] w-[80px] h-[20px] xl:h-[40px] cursor-pointer ${
              scale <= 100 ? "" : scale <= 125 ? "" : ""
            }`}
            onClick={() => setActiveTab(tab)}
          >
            <div
              className={`absolute inset-0 z-0  bg-yellow-50 tab1-border tab1`}
            ></div>
            <div
              className={`absolute z-10 top-[3px] right-[4px] -bottom-[1px] left-[4px] text-[6px] sm:text-[10px] xl:text-[14px] tab1 bg-[#23313a] text-white flex items-center justify-start px-3 sm:px-5 ${
                scale <= 100 ? "" : scale <= 125 ? "" : ""
              }`}
              style={{
                boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)",
                backgroundImage: `url(${pattern})`,
                backgroundRepeat: "no-repeat, no-repeat",
                backgroundPosition: "top left, bottom right",
                backgroundSize: "400%, 200%",
                backgroundBlendMode: "multiply",
              }}
            >
              LEADER BOARD
            </div>
          </div>
        </div>

        <div
          className={`sm:mt-2 flex flex-col gap-3 xl:h-[60vh] h-[255px] sm:h-[400px] lg:h-[570px]   overflow-y-auto ${
            windowSize.width < 1280
              ? "custom-scrollbar-mobile"
              : "custom-scrollbar"
          } p-6 text-white font-sans ${
            scale <= 100 ? "xl:mt-4" : scale <= 125 ? "xl:mt-0" : "xl:mt-0"
          }`}
        >
          {/* ✅ TOP 3 (show only 1/2/3 if available) */}
          <div className="flex justify-center items-end gap-2 mb-4 sm:mb-10">
            {/* 2nd */}
            {top3?.[1] && (
              <div
                className={`relative  sm:w-36 w-20 rounded-xl sm:p-3 p-1 border-2 sm:border-4 text-white border-white flex flex-col  shadow-lg scale-[0.95] -mb-6 z-0 ${
                  scale <= 100 ? "xl:w-44" : scale <= 125 ? "xl:w-36" : "xl:w-28"
                }`}
                style={{
                  background: `linear-gradient(
                    to right,
                    #0d0d0d 0%,
                    #181818 8%,
                    #333333 20%,
                    #3a3a3a 33%,
                    #4e4e4e 55%,
                    #565656 69%,
                    #515151 76%,
                    #444444 83%,
                    #2f2f2f 91%,
                    #111111 99%,
                    #0d0d0d 100%
                  )`,
                }}
              >
                <p
                  className={` font-semibold  sm:text-[10px] text-[6px] py-0.5 sm:py-1 ${
                    scale <= 100
                      ? "xl:text-sm"
                      : scale <= 125
                      ? "xl:text-[12px]"
                      : "xl:text-[10px]"
                  }`}
                >
                  {getName(top3[1])}
                </p>
                <p
                  className={` sm:text-[7px] text-[4px] pb-1 sm:pb-2   ${
                    scale <= 100
                      ? "xl:text-[8px]"
                      : scale <= 125
                      ? "xl:text-[8px]"
                      : "xl:text-[6px]"
                  }`}
                >
                  {getStatus(top3[1])}
                </p>

                <div className="relative w-full flex items-center justify-center ">
                  <div className={`p-[1px] gradient-border !rounded-[10px] sm:!rounded-[30px] relative`}>
                    <div
                      className={` sm:w-28 sm:h-28 w-14 h-14 border-white rounded-[2px] sm:rounded-[10px] bg-center bg-cover bg-no-repeat relative overflow-hidden ${
                        scale <= 100
                          ? "xl:w-40 xl:h-40"
                          : scale <= 125
                          ? "xl:w-32 xl:h-32"
                          : "xl:w-24 xl:h-24"
                      }`}
                      style={{
                        backgroundImage: `url(${getCardImage(top3[1])})`,
                        backgroundSize: windowSize.width < 640 ? "57px 57px" : "",
                      }}
                    ></div>
                  </div>

                  <img
                    src={rank2}
                    className={`absolute -bottom-4  sm:-left-5 -left-2   sm:w-[42px] sm:h-[50px] w-[26px] h-[32px] ${
                      scale <= 100
                        ? "xl:-left-6 xl:w-[58px] xl:h-[68px]"
                        : scale <= 125
                        ? "xl:-left-6 xl:w-[38px] xl:h-[45px]"
                        : "xl:-left-6 xl:w-[30px] xl:h-[36px]"
                    }`}
                    alt=""
                  />
                </div>

                <div className={`flex !justify-end py-1 sm:py-2`}>
                  <CountDiv
                    width={` sm:w-4 w-3 ${
                      scale <= 100
                        ? "xl:w-6"
                        : scale <= 125
                        ? "xl:w-4"
                        : "xl:w-3.5"
                    }`}
                    height={` sm:h-4 h-3 ${
                      scale <= 100
                        ? "xl:h-6"
                        : scale <= 125
                        ? "xl:h-4"
                        : "xl:h-3.5"
                    }`}
                    count={String(top3[1]?.score ?? 0)}
                    countClass={` sm:text-[6px] text-[4px] ${
                      scale <= 100
                        ? "xl:text-[8px]"
                        : scale <= 125
                        ? "xl:text-[6px]"
                        : "xl:text-[5px]"
                    }`}
                    extraClasses={`!bg-black  sm:!min-w-8 !min-w-5 !py-[2px] !px-1  ${
                      scale <= 100
                        ? "xl:!min-w-12"
                        : scale <= 125
                        ? "xl:!min-w-10"
                        : "xl:!min-w-8"
                    }`}
                    rounded={"rounded-[4px]"}
                    border={` p-[1px] ${
                      scale <= 100
                        ? "xl:p-[2px]"
                        : scale <= 125
                        ? "xl:p-[2px]"
                        : "xl:p-[2px]"
                    }`}
                    bgImageSize={
                      windowSize.width < 620
                        ? "8px 8px"
                        : windowSize.width < 1280
                        ? "10px 10px"
                        : `${
                            scale <= 100
                              ? "16px 16px"
                              : scale <= 125
                              ? "14px 14px"
                              : "10px 10px"
                          }`
                    }
                    backgroundPosition={
                      windowSize.width < 620
                        ? "2px 2px"
                        : windowSize.width < 1280
                        ? "3px 3px"
                        : `${
                            scale <= 100
                              ? "4px 4px"
                              : scale <= 125
                              ? "2px 2px"
                              : "2px 2px"
                          }`
                    }
                    image={count}
                  />
                </div>

                <div
                  className={` sm:text-[8px] text-[5px]  text-center flex justify-center items-center gap-1 sm:gap-2 py-1  ${
                    scale <= 100
                      ? "xl:text-xs"
                      : scale <= 125
                      ? "xl:text-[8px]"
                      : "xl:text-[6px]"
                  } `}
                >
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>WIN</span>
                    <span>{top3[1]?.wins ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>LOSE</span>
                    <span>{top3[1]?.losses ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>DRAW</span>
                    <span>{top3[1]?.ties ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2  font-bold`}>
                    <span>BATTLE</span>
                    <span>{top3[1]?.battles ?? 0}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 1st */}
            {top3?.[0] && (
              <div
                className={`relative sm:w-36 w-20 rounded-xl sm:p-3 p-1 border-2 sm:border-4 text-white border-white flex flex-col  shadow-lg scale-[0.95]  z-0   ${
                  scale <= 100 ? "xl:w-44" : scale <= 125 ? "xl:w-36" : "xl:w-28"
                }`}
                style={{
                  background: `linear-gradient(
                    to right,
                    #7E1716 0%,
                    #861F18 4%,
                    #9F351E 18%,
                    #B04623 33%,
                    #BA4F26 50%,
                    #BE5327 69%,
                    #7E1716 100%
                  )`,
                }}
              >
                <img
                  src={crown}
                  alt="Crown"
                  className={`absolute -top-6 sm:-top-10 left-1 sm:left-2 transform -translate-x-1/2 w-[36px] sm:w-[60px]`}
                />
                <p className={` font-semibold  sm:text-[10px] text-[6px] py-0.5 sm:py-1 ${
                  scale <= 100 ? "xl:text-sm" : scale <= 125 ? "xl:text-[12px]" : "xl:text-[10px]"
                }`}>
                  {getName(top3[0])}
                </p>
                <p className={` sm:text-[7px] text-[4px] pb-1 sm:pb-2   ${
                  scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                }`}>
                  {getStatus(top3[0])}
                </p>

                <div className="relative w-full flex items-center justify-center ">
                  <div className={`p-[1px] gradient-border !rounded-[10px] sm:!rounded-[30px] relative`}>
                    <div
                      className={` sm:w-28 sm:h-28 w-14 h-14 border-white rounded-[2px] sm:rounded-[10px] bg-center bg-cover bg-no-repeat relative overflow-hidden ${
                        scale <= 100
                          ? "xl:w-40 xl:h-40"
                          : scale <= 125
                          ? "xl:w-32 xl:h-32"
                          : "xl:w-24 xl:h-24"
                      }`}
                      style={{
                        backgroundImage: `url(${getCardImage(top3[0])})`,
                        backgroundSize: windowSize.width < 640 ? "57px 57px" : "",
                      }}
                    ></div>
                  </div>

                  <img
                    src={rank1}
                    className={`absolute -bottom-4  sm:-left-5 -left-2   sm:w-[42px] sm:h-[50px] w-[26px] h-[32px] ${
                      scale <= 100
                        ? "xl:-left-6 xl:w-[58px] xl:h-[68px]"
                        : scale <= 125
                        ? "xl:-left-6 xl:w-[38px] xl:h-[45px]"
                        : "xl:-left-6 xl:w-[30px] xl:h-[36px]"
                    }`}
                    alt=""
                  />
                </div>

                <div className={`flex !justify-end py-1 sm:py-2`}>
                  <CountDiv
                    width={` sm:w-4 w-3 ${
                      scale <= 100 ? "xl:w-6" : scale <= 125 ? "xl:w-4" : "xl:w-3.5"
                    }`}
                    height={` sm:h-4 h-3 ${
                      scale <= 100 ? "xl:h-6" : scale <= 125 ? "xl:h-4" : "xl:h-3.5"
                    }`}
                    count={String(top3[0]?.score ?? 0)}
                    countClass={` sm:text-[6px] text-[4px] ${
                      scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[6px]" : "xl:text-[5px]"
                    }`}
                    extraClasses={`!bg-black  sm:!min-w-8 !min-w-5 !py-[2px] !px-1  ${
                      scale <= 100 ? "xl:!min-w-12" : scale <= 125 ? "xl:!min-w-10" : "xl:!min-w-8"
                    }`}
                    rounded={"rounded-[4px]"}
                    border={` p-[1px] ${
                      scale <= 100 ? "xl:p-[2px]" : scale <= 125 ? "xl:p-[2px]" : "xl:p-[2px]"
                    }`}
                    bgImageSize={
                      windowSize.width < 620
                        ? "8px 8px"
                        : windowSize.width < 1280
                        ? "10px 10px"
                        : `${scale <= 100 ? "16px 16px" : scale <= 125 ? "14px 14px" : "10px 10px"}`
                    }
                    backgroundPosition={
                      windowSize.width < 620
                        ? "2px 2px"
                        : windowSize.width < 1280
                        ? "3px 3px"
                        : `${scale <= 100 ? "4px 4px" : scale <= 125 ? "2px 2px" : "2px 2px"}`
                    }
                    image={count}
                  />
                </div>

                <div className={` sm:text-[8px] text-[5px]  text-center flex justify-center items-center gap-1 sm:gap-2 py-1  ${
                  scale <= 100 ? "xl:text-xs" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                } `}>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>WIN</span>
                    <span>{top3[0]?.wins ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>LOSE</span>
                    <span>{top3[0]?.losses ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>DRAW</span>
                    <span>{top3[0]?.ties ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2  font-bold`}>
                    <span>BATTLE</span>
                    <span>{top3[0]?.battles ?? 0}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 3rd */}
            {top3?.[2] && (
              <div
                className={`relative  sm:w-36 w-20 rounded-xl sm:p-3 p-1 border-2 sm:border-4 text-white border-white flex flex-col  shadow-lg scale-[0.95] -mb-6 z-0 ${
                  scale <= 100 ? "xl:w-44" : scale <= 125 ? "xl:w-36" : "xl:w-28"
                }`}
                style={{
                  background: `linear-gradient(
                    to right,
                    #5A3815 0%,
                    #734A1C 18%,
                    #845721 35%,
                    #8F5E24 54%,
                    #936126 76%,
                    #8E5D24 82%,
                    #815420 88%,
                    #6B4419 95%,
                    #533412 100%
                  )`,
                }}
              >
                <p className={` font-semibold  sm:text-[10px] text-[6px] py-0.5 sm:py-1 ${
                  scale <= 100 ? "xl:text-sm" : scale <= 125 ? "xl:text-[12px]" : "xl:text-[10px]"
                }`}>
                  {getName(top3[2])}
                </p>
                <p className={` sm:text-[7px] text-[4px] pb-1 sm:pb-2   ${
                  scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                }`}>
                  {getStatus(top3[2])}
                </p>

                <div className="relative w-full flex items-center justify-center ">
                  <div className={`p-[1px] gradient-border !rounded-[10px] sm:!rounded-[30px] relative`}>
                    <div
                      className={` sm:w-28 sm:h-28 w-14 h-14 border-white rounded-[2px] sm:rounded-[10px] bg-center bg-cover bg-no-repeat relative overflow-hidden ${
                        scale <= 100
                          ? "xl:w-40 xl:h-40"
                          : scale <= 125
                          ? "xl:w-32 xl:h-32"
                          : "xl:w-24 xl:h-24"
                      }`}
                      style={{
                        backgroundImage: `url(${getCardImage(top3[2])})`,
                        backgroundSize: windowSize.width < 640 ? "57px 57px" : "",
                      }}
                    ></div>
                  </div>

                  <img
                    src={rank3}
                    className={`absolute -bottom-4  sm:-left-5 -left-2   sm:w-[42px] sm:h-[50px] w-[26px] h-[32px] ${
                      scale <= 100
                        ? "xl:-left-6 xl:w-[58px] xl:h-[68px]"
                        : scale <= 125
                        ? "xl:-left-6 xl:w-[38px] xl:h-[45px]"
                        : "xl:-left-6 xl:w-[30px] xl:h-[36px]"
                    }`}
                    alt=""
                  />
                </div>

                <div className={`flex !justify-end py-1 sm:py-2`}>
                  <CountDiv
                    width={` sm:w-4 w-3 ${
                      scale <= 100 ? "xl:w-6" : scale <= 125 ? "xl:w-4" : "xl:w-3.5"
                    }`}
                    height={` sm:h-4 h-3 ${
                      scale <= 100 ? "xl:h-6" : scale <= 125 ? "xl:h-4" : "xl:h-3.5"
                    }`}
                    count={String(top3[2]?.score ?? 0)}
                    countClass={` sm:text-[6px] text-[4px] ${
                      scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[6px]" : "xl:text-[5px]"
                    }`}
                    extraClasses={`!bg-black  sm:!min-w-8 !min-w-5 !py-[2px] !px-1  ${
                      scale <= 100 ? "xl:!min-w-12" : scale <= 125 ? "xl:!min-w-10" : "xl:!min-w-8"
                    }`}
                    rounded={"rounded-[4px]"}
                    border={` p-[1px] ${
                      scale <= 100 ? "xl:p-[2px]" : scale <= 125 ? "xl:p-[2px]" : "xl:p-[2px]"
                    }`}
                    bgImageSize={
                      windowSize.width < 620
                        ? "8px 8px"
                        : windowSize.width < 1280
                        ? "10px 10px"
                        : `${scale <= 100 ? "16px 16px" : scale <= 125 ? "14px 14px" : "10px 10px"}`
                    }
                    backgroundPosition={
                      windowSize.width < 620
                        ? "2px 2px"
                        : windowSize.width < 1280
                        ? "3px 3px"
                        : `${scale <= 100 ? "4px 4px" : scale <= 125 ? "2px 2px" : "2px 2px"}`
                    }
                    image={count}
                  />
                </div>

                <div className={` sm:text-[8px] text-[5px]  text-center flex justify-center items-center gap-1 sm:gap-2 py-1  ${
                  scale <= 100 ? "xl:text-xs" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                } `}>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>WIN</span>
                    <span>{top3[2]?.wins ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>LOSE</span>
                    <span>{top3[2]?.losses ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2`}>
                    <span>DRAW</span>
                    <span>{top3[2]?.ties ?? 0}</span>
                  </div>
                  <div className={`flex flex-col justify-between gap-1 sm:gap-2  font-bold`}>
                    <span>BATTLE</span>
                    <span>{top3[2]?.battles ?? 0}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ✅ ROWS (include top3 also) */}
          <div className="">
            {rest.map((user) => (
              <div
                key={user?.rank || user?._id || user?.address}
                className="flex justify-center items-center flex-1"
              >
                <div
                  className={` sm:w-22 sm:h-14 w-16 h-8  mt-1 ${
                    scale <= 100
                      ? "xl:w-28 xl:h-16"
                      : scale <= 125
                      ? "xl:w-26 xl:h-14"
                      : "xl:w-20 xl:h-12"
                  }`}
                >
                  <div className="relative w-full h-full">
                    <img
                      src={rank}
                      alt="Badge"
                      className={`absolute inset-0  sm:w-22 sm:h-14 w-16 h-8 object-cover z-0 ${
                        scale <= 100
                          ? "xl:w-28 xl:h-16"
                          : scale <= 125
                          ? "xl:w-26 xl:h-14"
                          : "xl:w-20 xl:h-12"
                      }`}
                    />

                    <div className={`absolute inset-0 flex items-center justify-center z-10`}>
                      <div
                        className={`px-3 py-1 sm:text-sm text-[6px] font-bold text-yellow-300 shadow-md ${
                          scale <= 100
                            ? "xl:text-sm"
                            : scale <= 125
                            ? "xl:text-[12px]"
                            : "xl:text-[10px]"
                        }`}
                      >
                        {user?.rank ?? ""}ᵗʰ
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between bg-gradient-to-r from-blue-800 to-blue-500 px-1 py-1 rounded-lg shadow-md border-[1px] border-white w-full ${
                    scale <= 100
                      ? "xl:px-1"
                      : scale <= 125
                      ? "xl:px-1"
                      : "xl:px-1"
                  }`}
                >
                  <div className="flex items-center gap-4">
                  <UserCard
  gradientBorder={"!p-[2px]"}
  height={` sm:h-8 h-4  ${
    scale <= 100
      ? "xl:h-10"
      : scale <= 125
      ? "xl:h-9"
      : "xl:h-7"
  }`}
  width={` sm:w-8 w-4 ${
    scale <= 100
      ? "xl:w-10"
      : scale <= 125
      ? "xl:w-9"
      : "xl:w-7"
  }`}
  image={getAvatar(user)}
  bgColor={"bg-blue-600"}
  rounded={"!rounded-[4px]"}

  // ✅ add these 2 lines (fix avatar fit)
  imageFit="cover"
  imagePosition="center center"

  imageSize={
    windowSize > 640
      ? "12px 12px"
      : windowSize > 1280
      ? "26px 26px"
      : `${
          scale <= 100
            ? "36px 36px"
            : scale <= 125
            ? "32px 32px"
            : "22px 22px"
        }`
  }
/>

                    <div>
                      <p
                        className={` sm:text-[10px] text-[5px] ${
                          scale <= 100
                            ? "xl:text-sm"
                            : scale <= 125
                            ? "xl:text-[14px]"
                            : "xl:text-[12px]"
                        }`}
                      >
                        {getName(user)}
                      </p>
                      <p
                        className={` sm:text-[8px] text-[3px] text-gray-300 ${
                          scale <= 100
                            ? "xl:text-xs"
                            : scale <= 125
                            ? "xl:text-[12px]"
                            : "xl:text-[10px]"
                        }`}
                      >
                        {getStatus(user)}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`flex gap-10  sm:text-[10px] text-[5px] font-medium text-white items-center min-w-0 ${
                      scale <= 100
                        ? "xl:text-sm xl:gap-10 "
                        : scale <= 125
                        ? "xl:text-[12px] xl:gap-10"
                        : "xl:text-[10px] xl:gap-4"
                    }`}
                  >
                    <div className="text-center">
                      <p className={` sm:text-[6px] text-[4px] ${
                        scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                      }`}>WIN</p>
                      <p>{user?.wins ?? 0}</p>
                    </div>
                    <div className="text-center">
                      <p className={` sm:text-[6px] text-[4px] ${
                        scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                      }`}>LOSE</p>
                      <p>{user?.losses ?? 0}</p>
                    </div>
                    <div className="text-center">
                      <p className={` sm:text-[6px] text-[4px] ${
                        scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                      }`}>DRAW</p>
                      <p>{user?.ties ?? 0}</p>
                    </div>
                    <div className="text-center">
                      <p className={` sm:text-[6px] text-[4px] ${
                        scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[8px]" : "xl:text-[6px]"
                      }`}>BATTLE</p>
                      <p>{user?.battles ?? 0}</p>
                    </div>

                    <div
                      className={` sm:ml-10 ${
                        scale <= 100 ? "xl:ml-30" : scale <= 125 ? "xl:ml-30" : "xl:ml-30"
                      }`}
                    >
                      <CountDiv
                        width={` sm:w-4 w-3 ${
                          scale <= 100 ? "xl:w-6" : scale <= 125 ? "xl:w-4" : "xl:w-3.5"
                        }`}
                        height={` sm:h-4 h-3 ${
                          scale <= 100 ? "xl:h-6" : scale <= 125 ? "xl:h-4" : "xl:h-3.5"
                        }`}
                        count={String(user?.score ?? 0)}
                        countClass={` sm:text-[6px] text-[4px] ${
                          scale <= 100 ? "xl:text-[8px]" : scale <= 125 ? "xl:text-[6px]" : "xl:text-[5px]"
                        }`}
                        extraClasses={`!bg-black  sm:!min-w-8 !min-w-5 !py-[2px] !px-1  ${
                          scale <= 100 ? "xl:!min-w-12" : scale <= 125 ? "xl:!min-w-10" : "xl:!min-w-8"
                        }`}
                        rounded={"rounded-[4px]"}
                        border={` p-[1px] ${
                          scale <= 100 ? "xl:p-[2px]" : scale <= 125 ? "xl:p-[2px]" : "xl:p-[2px]"
                        }`}
                        bgImageSize={
                          windowSize.width < 620
                            ? "8px 8px"
                            : windowSize.width < 1280
                            ? "10px 10px"
                            : `${scale <= 100 ? "16px 16px" : scale <= 125 ? "14px 14px" : "10px 10px"}`
                        }
                        backgroundPosition={
                          windowSize.width < 620
                            ? "2px 2px"
                            : windowSize.width < 1280
                            ? "3px 3px"
                            : `${scale <= 100 ? "4px 4px" : scale <= 125 ? "2px 2px" : "2px 2px"}`
                        }
                        image={count}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`absolute w-[520px] h-[315px] sm:w-[670px] sm:h-[475px] lg:w-[840px] lg:h-[650px] top-1/2 -translate-y-[45%] lg:-translate-y-[48%] sm:-translate-y-[46%]  xl:top-38 rounded-b-lg z-0  shadow-lg  bg-[#000000]   ${
          scale <= 100
            ? "xl:w-[930px] xl:max-h-[69vh] xl:translate-y-[0%] "
            : scale <= 125
            ? "xl:w-[55.5vw] xl:max-h-[73vh] xl:-translate-y-[11%]"
            : "xl:w-[52vw] xl:max-h-[74vh] xl:-translate-y-[19%]"
        }`}
        style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
      >
        <div
          className={`absolute z-10 bg-[#000000]  modal-overlay  h-13 w-13 -top-6 right-0 rounded-t-[10px] rounded-tl-[15px]  ${
            scale <= 100
              ? "xl:h-18 xl:w-18 xl:-top-12 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : scale <= 125
              ? "xl:h-15 xl:w-16 xl:-top-8 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : "xl:h-13 xl:w-13 xl:-top-6 right-0 xl:rounded-t-[10px] xl:rounded-tl-[15px]"
          }`}
        ></div>
        <div
          className={`absolute -z-10 bg-[#000000]  h-8 w-8 -top-6 right-0 rounded-t-[10px] rounded-tl-[10px]  ${
            scale <= 100
              ? "xl:h-14 xl:w-14 xl:-top-12 right-0 xl:rounded-t-[10px]"
              : scale <= 125
              ? "xl:h-12 xl:w-12 xl:-top-8 right-0 xl:rounded-t-[10px] xl:rounded-tl-[20px]"
              : "xl:h-8 xl:w-8 xl:-top-6 right-0 xl:rounded-t-[10px] xl:rounded-tl-[10px]"
          }`}
          style={{ boxShadow: "0 0 12px 2px rgba(254, 252, 232, 0.55)" }}
        ></div>
      </div>
    </div>
  );
}
