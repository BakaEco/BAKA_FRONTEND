import React, { useEffect, useState } from "react";
import user2 from "../assets/images/user2.png";
import UserCard from "./UserCard";
import grid from "../assets/images/grid.png";
import CountDiv from "./CountDiv";
import rank1 from "../assets/images/1st.png";
import rank2 from "../assets/images/2nd.png";
import rank3 from "../assets/images/3rd.png";
import rank from "../assets/images/rank.png";
import HeadingCard from "./HeadingCard";
import Token from "./Token";
import Polygon from "./Polygon";
import { HiOutlinePencil } from "react-icons/hi";
import UserDetailCard from "./UserDetailsCard";
import count from "../assets/images/count.png";
import useDisplayScaling from "../hooks/useDisplayScale";
import { HiX } from "react-icons/hi";
import wallet from "../assets/images/wallet.png";
import pattern from "../assets/images/patern.png";
import api from "../lib/api";

const NicknameModal = ({ isOpen, onClose, user, tokens, items, nfts }) => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [statusText, setStatusText] = useState(user?.status || "Status Quo");
  const [position, setPosition] = useState(0);

  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  useEffect(() => {
    if (!user?.address) return;
  
    const loadPosition = async () => {
      try {
        const resp = await api.get("/user/getAllUsersWithBattleDetials", {
          params: { phase: 1 },
        });
  
        const list = resp?.data?.users || [];
  
        // ⭐ KEEP ONLY USERS WHO PARTICIPATED IN AT LEAST 1 BATTLE
      const activeUsers = list.filter(
        (u) => Number(u.playerStats?.battles ?? 0) > 0
      );

      // ⭐ Build ranking based only on active participants
      const ranked = activeUsers
        .map((u) => ({
          address: u.address?.toLowerCase(),
          score: Number(u.playerStats?.score ?? 0),
        }))
        .sort(
          (a, b) =>
            b.score - a.score || a.address.localeCompare(b.address) // stable sorting
        );
  
        const idx = ranked.findIndex(
          (x) => x.address === user.address?.toLowerCase()
        );
  
        setPosition(idx >= 0 ? idx + 1 : 0);
      } catch (err) {
        console.error("Failed to calculate position:", err);
        setPosition(0);
      }
    };
  
    loadPosition();
  }, [user]);
  

  useEffect(() => {
    setStatusText(user?.status);
  }, [user]);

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

  if (!isOpen) return null;

  const isSmallScreen = windowSize.width < 620;
  const isMediumScreen = windowSize.width < 1280;

  const openStatusModal = () => setIsStatusModalOpen(true);
  const closeStatusModal = () => setIsStatusModalOpen(false);

  const saveStatus = async () => {
    try {
      await api.post("/user/setStatus", { status: statusText });
      closeStatusModal();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // ✅ wallet short format like 0x11aaa…rdse
  const shortAddr = (addr) =>
    addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "0x0000…0000";

  const UserProfileSection = () => (
    <div className="flex items-center gap-6">
      <UserCard
        image={user?.avatar?.imageUrl || user2}
        bgColor="bg-[#00563f]"
        bgImage={grid}
        outerShadow
        gradientBorder={`p-[3px] sm:p-[4px] lg:p-[4px] ${
          scale <= 100
            ? "xl:p-[6px]"
            : scale <= 125
            ? "xl:p-[4px]"
            : "xl:p-[3px]"
        }`}
        rounded={`!rounded-[6px] sm:!rounded-[6px] lg:!rounded-[12px] ${
          scale <= 100
            ? "xl:!rounded-[15px]"
            : scale <= 125
            ? "xl:!rounded-[6px]"
            : "xl:!rounded-[8px]"
        }`}
        height={
          isSmallScreen
            ? "h-16"
            : isMediumScreen
            ? "h-28"
            : `${scale <= 100 ? "h-32" : scale <= 125 ? "h-24" : "h-20"}`
        }
        width={
          isSmallScreen
            ? "w-16"
            : isMediumScreen
            ? "w-28"
            : `${scale <= 100 ? "w-32" : scale <= 125 ? "w-24" : "w-20"}`
        }
        imageSize={
          isSmallScreen
            ? "48px 48px"
            : isMediumScreen
            ? "85px 85px"
            : `${
                scale <= 100
                  ? "110px 110px"
                  : scale <= 125
                  ? "90px 90px"
                  : "70px 70px"
              }`
        }
        imageFit="cover"
        imagePosition="center"
      />
      <div className="flex flex-col items-start">
        <div className=" flex items-center gap-2">

          <CountDiv
            count={tokens.length > 0 ? tokens[1].amount: "0.00"}
            bgColor="bg-white"
            width={
              isSmallScreen
                ? "w-6"
                : isMediumScreen
                ? "w-11"
                : `${scale <= 100 ? "w-11" : scale <= 125 ? "w-7" : "w-6"}`
            }
            height={
              isSmallScreen
                ? "h-6"
                : isMediumScreen
                ? "h-11"
                : `${scale <= 100 ? "h-11" : scale <= 125 ? "h-7" : "h-6"}`
            }
            countClass={
              isSmallScreen
                ? "text-[10px]"
                : isMediumScreen
                ? "text-[14px]"
                : `${
                    scale <= 100
                      ? "text-[16px]"
                      : scale <= 125
                      ? "text-[8px]"
                      : "text-[7px]"
                  }`
            }
            rounded="rounded-[6px]"
            extraClasses={` !bg-[#3D94F4] ${
              isSmallScreen
                ? "!min-w-20 !py-[1px]"
                : isMediumScreen
                ? "!min-w-28 !py-[4px]"
                : `${
                    scale <= 100
                      ? "!min-w-34 !py-1"
                      : scale <= 125
                      ? "!min-w-22 !py-1"
                      : "!min-w-16 !py-1"
                  }`
            }`}
            bgImageSize={
              isSmallScreen
                ? "12px 10px"
                : isMediumScreen
                ? "22px 18px"
                : `${
                    scale <= 100
                      ? "30px 24px"
                      : scale <= 125
                      ? "20px 15px"
                      : "16px 11px"
                  }`
            }
            backgroundPosition={
              isSmallScreen
                ? "6px 7px"
                : isMediumScreen
                ? "12px 13px"
                : `${
                    scale <= 100
                      ? "7px 10px"
                      : scale <= 125
                      ? "4px 6px"
                      : "3.5px 6.5px"
                  }`
            }
            image={wallet}
            border={`p-[2px] sm:p-[4px] lg:p-[4px] ${
              scale <= 100
                ? "xl:p-[4px]"
                : scale <= 125
                ? "xl:p-[4px]"
                : "xl:p-[2px]"
            }`}
          />
          <div className="relative">
            {position < 4 ? (
              <div
                className={`px-2 rounded-md text-xs absolute -left-2 -top-4 sm:left-2 sm:-top-6 lg:left-0 w-10 h-10 sm:w-14 sm:h-14 lg:w-14 lg:h-14 object-contain ${
                  scale <= 100
                    ? "xl:w-16 xl:h-16 xl:left-2 xl:-top-8"
                    : scale <= 125
                    ? "xl:w-14 xl:h-14 xl:left-3 xl:-top-7"
                    : "xl:w-10 xl:h-10 xl:left-2 xl:-top-4"
                }  `}
              >
                <img
                  src={position == 1 ? rank1 : position === 2 ? rank2 : rank3}
                  alt="1st"
                  className={` `}
                />
              </div>
            ) : (
              <div
                className={`  absolute -left-4 -top-5 sm:-left-1 sm:-top-8 lg:-left-4 lg:-top-10   lg:w-24 lg:h-22  sm:w-22 sm:h-18 w-14  h-10 ${
                  scale <= 100
                    ? "xl:h-24 xl:w-28 xl:-left-1 xl:-top-14"
                    : scale <= 125
                    ? "xl:h-24 xl:w-24 xl:-left-1 xl:-top-12"
                    : "xl:h-16 xl:w-16 xl:-left-1 xl:-top-8"
                }`}
              >
                <div className="relative w-full h-full">
                  <img
                    src={rank}
                    alt="Badge"
                    className={`absolute inset-0 sm:w-22 sm:h-18 lg:w-24 lg:h-22 w-14  h-10 object-cover z-0 ${
                      scale <= 100
                        ? "xl:w-24 xl:h-28"
                        : scale <= 125
                        ? "xl:w-24 xl:h-24"
                        : "xl:w-16 xl:h-16"
                    } `}
                  />

                  <div
                    className={`absolute inset-0 flex items-center justify-center z-10 lg:w-24 lg:h-22 ${
                      scale <= 100
                        ? "xl:w-24 xl:h-28"
                        : scale <= 125
                        ? "xl:w-24 xl:h-24"
                        : "xl:w-16 xl:h-16"
                    }`}
                  >
                    <span
                      className={`text-transparent  sm:text-[14px] text-[10px] bg-gradient-to-r from-yellow-200 via-yellow-300 to-yellow-100 bg-clip-text font-bold  drop-shadow-[0_0_6px_rgba(255,215,0,0.8)] ${
                        scale <= 100
                          ? "xl:text-[16px]"
                          : scale <= 125
                          ? "xl:text-[12px]"
                          : "xl:text-[8px]"
                      }`}
                    >
                      {position}
                      <span
                        className={`xl:text-lg sm:text-[12px] text-[8px] ${
                          scale <= 100
                            ? "xl:text-[12px]"
                            : scale <= 125
                            ? "xl:text-[10px]"
                            : "xl:text-[6px]"
                        }`}
                      >
                        {position === 1 ? "st" : position === 2 ? "nd" : position === 3 ? "rd" : "th"}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* ✅ address + nickname wired from user */}
        <div className="flex flex-col mt-2">
          <span
            className={`${
              isSmallScreen
                ? "text-[5px]"
                : isMediumScreen
                ? "text-[12px]"
                : `${
                    scale <= 100
                      ? "text-[11px] mt-4 -mb-1"
                      : scale <= 125
                      ? "text-[10px]"
                      : "text-[8px] -mb-1"
                  }`
            }  `}
          >
            {shortAddr(user?.address)}
          </span>
          <span
            className={`font-bold ${
              isSmallScreen
                ? "text-[12px]"
                : isMediumScreen
                ? "text-[16px]"
                : `${
                    scale <= 100
                      ? "text-2xl"
                      : scale <= 125
                      ? "text-[16px]"
                      : "text-[15px]"
                  }`
            } `}
          >
            {user?.name || "USER NICK NAME"}
          </span>
          <div className="flex items-center gap-1">
          <span
              className={`${
                isSmallScreen
                  ? "text-[6px]"
                  : isMediumScreen
                  ? "text-[10px]"
                  : `${
                      scale <= 100
                        ? "text-sm"
                        : scale <= 125
                        ? "text-[12px]"
                        : "text-[10px]"
                    }`
              }`}
            >
              {statusText}
            </span>

            <HiOutlinePencil
              onClick={openStatusModal}
              className={`cursor-pointer text-gray-600 hover:text-black ${
                isSmallScreen
                  ? "w-2 h-2"
                  : isMediumScreen
                  ? "w-3 h-3"
                  : scale <= 100
                  ? "w-4 h-4"
                  : scale <= 125
                  ? "w-3 h-3"
                  : "w-2.5 h-2.5"
              }`}
            />
</div>

        </div>
      </div>
    </div>
  );

  const TokenSection = () => (
    <div className="flex flex-col items-start gap-2 mb-2">
      <HeadingCard
        image={grid}
        bgColor="bg-[#00563f]"
        rounded={`!rounded-[6px] sm:!rounded-[6px] lg:!rounded-[8px] ${
          scale <= 100
            ? "xl:!rounded-[10px]"
            : scale <= 125
            ? "xl:!rounded-[8px]"
            : "xl:!rounded-[6px] "
        }`}
        heading="Token"
        border={`p-[2px] sm:p-[2px] lg:p-[4px] ${
          scale <= 100
            ? "xl:p-[4px]"
            : scale <= 125
            ? "xl:p-[3px]"
            : "xl:p-[2px]"
        }`}
        width={
          isSmallScreen
            ? "w-16"
            : isMediumScreen
            ? "w-20"
            : `${scale <= 100 ? "w-28" : scale <= 125 ? "w-30" : "w-18"}`
        }
        textSize={
          isSmallScreen
            ? "text-[8px]"
            : isMediumScreen
            ? "text-[10px]"
            : `${
                scale <= 100
                  ? "text-[16px]"
                  : scale <= 125
                  ? "text-[14px]"
                  : "text-[10px]"
              }`
        }
      />
      <div
        className="flex justify-start gap-4"
        style={{
          background:
            "linear-gradient(to right, rgba(0, 0, 0, 0) 10%, rgba(32, 210, 201, 0.4) 30%, rgba(5, 142, 255, 0.4) 50%, rgba(32, 210, 201, 0.4) 70%, rgba(0, 0, 0, 0) 100%)",
        }}
      >
        {tokens.map((token, idx) => (
          <div
            key={idx}
            className={`text-center text-xs ${
              isSmallScreen
                ? "pt-[2px] pb-3"
                : isMediumScreen
                ? "pt-2 pb-8"
                : `${
                    scale <= 100
                      ? "pb-10 pt-2"
                      : scale <= 125
                      ? "pb-6 pt-2"
                      : "pb-6 pt-2"
                  }`
            }`}
          >
            <Token
              image={token.image}
              bgColor={token?.bgColor}
              height={
                isSmallScreen
                  ? "h-6"
                  : isMediumScreen
                  ? "h-9"
                  : `${scale <= 100 ? "h-10" : scale <= 125 ? "h-9" : "h-7.5"}`
              }
              width={
                isSmallScreen
                  ? "w-6"
                  : isMediumScreen
                  ? "w-9"
                  : `${scale <= 100 ? "w-10" : scale <= 125 ? "w-9" : "w-7.5"}`
              }
              bgPosition={
                token?.name?.toLowerCase() === "eth"
                  ? "center"
                  : isSmallScreen
                  ? "-1px 1px"
                  : isMediumScreen
                  ? "-2px 1px"
                  : `${
                      scale <= 100
                        ? "-4px -1px"
                        : scale <= 125
                        ? "-3px -0px"
                        : "-1px 1px"
                    }`
              }
              bgSize={
                isSmallScreen
                  ? "26px 26px"
                  : isMediumScreen
                  ? "40px 40px"
                  : `${
                      scale <= 100
                        ? "48px 48px"
                        : scale <= 125
                        ? "42px 42px"
                        : "32px 32px"
                    }`
              }
              border="p-[2px]"
              shadow
            />
            <div className="py-[2px]">
              <p
                className={` font-medium ${
                  isSmallScreen
                    ? "text-[8px]"
                    : isMediumScreen
                    ? "text-[14px]"
                    : `${
                        scale <= 100
                          ? "text-[12px]"
                          : scale <= 125
                          ? "text-[12px]"
                          : "text-[10px]"
                      }`
                }`}
              >
                {token.name}
              </p>
              <p
                className={
                  isSmallScreen
                    ? "text-[6px]"
                    : isMediumScreen
                    ? "text-[12px]"
                    : `${
                        scale <= 100
                          ? "text-[10px]"
                          : scale <= 125
                          ? "text-[10px]"
                          : "text-[8x]"
                      }`
                }
              >
                {token.amount}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ItemSection = () => (
    <div className="flex flex-col items-start gap-2 mb-2 w-full min-w-0">
      <HeadingCard
        image={grid}
        bgColor="bg-[#00563f]"
        border={`p-[2px] sm:p-[2px] lg:p-[4px] ${
          scale <= 100
            ? "xl:p-[4px]"
            : scale <= 125
            ? "xl:p-[3px]"
            : "xl:p-[2px]"
        }`}
        heading="Item"
        rounded={`!rounded-[6px] sm:!rounded-[6px] lg:!rounded-[8px] ${
          scale <= 100
            ? "xl:!rounded-[10px]"
            : scale <= 125
            ? "xl:!rounded-[8px]"
            : "xl:!rounded-[6px]"
        }`}
        width={
          isSmallScreen
            ? "w-16"
            : isMediumScreen
            ? "w-20"
            : `${scale <= 100 ? "w-28" : scale <= 125 ? "w-30" : "w-18"}`
        }
        textSize={
          isSmallScreen
            ? "text-[8px]"
            : isMediumScreen
            ? "text-[10px]"
            : `${
                scale <= 100
                  ? "text-[16px]"
                  : scale <= 125
                  ? "text-[14px]"
                  : "text-[10px]"
              }`
        }
      />
  
      {/* ⭐ FIXED horizontal scrolling */}
      <div
        className="w-full overflow-x-auto overscroll-y-contain"
        style={{
          WebkitOverflowScrolling: "touch",
          // touchAction: "pan-x",
          background:
            "linear-gradient(to right, rgba(0,0,0,0) 10%, rgba(32,210,201,0.4) 30%, rgba(5,142,255,0.4) 50%, rgba(32,210,201,0.4) 70%, rgba(0,0,0,0) 100%)",
        }}
      >
        <div className="flex gap-2 py-2 min-w-max">
          {items.map((item, idx) => (
            <div key={idx} className="shrink-0">
              <Polygon
                image={item.image}
                name={item.name}
                description={item.description}
                bgColor="bg-blue-900"
                width={
                  isSmallScreen
                    ? "w-8"
                    : isMediumScreen
                    ? "w-15"
                    : scale <= 100
                    ? "w-[68px]"
                    : scale <= 125
                    ? "w-[62px]"
                    : "w-[45px]"
                }
                height={
                  isSmallScreen
                    ? "h-7"
                    : isMediumScreen
                    ? "h-14"
                    : scale <= 100
                    ? "h-15"
                    : scale <= 125
                    ? "h-14"
                    : "h-10"
                }
                border={
                  isSmallScreen
                    ? "inset-[1px]"
                    : isMediumScreen
                    ? "inset-[3px]"
                    : scale <= 100
                    ? "inset-[3px]"
                    : scale <= 125
                    ? "inset-[3px]"
                    : "inset-[2px]"
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  
  
  

  const NFTSection = () => (
    <div
      className={`grid ${
        isSmallScreen
          ? "grid-cols-2"
          : isMediumScreen
          ? "grid-cols-3"
          : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
      } gap-x-2 sm:gap-x-4 gap-y-4 pr-4 pl-2 py-2 overflow-y-scroll h-full pb-40 custom-scrollbar2 rounded-2xl`}
      style={{
        background:
          "linear-gradient(to bottom, rgba(5, 217, 255, 0.1) 0%, rgba(5, 142, 255, 0.4) 20%, rgba(32, 210, 201, 0.4) 40%, rgba(0, 0, 0, 0) 100%)",
      }}
    >
      {nfts.length === 0 ? (
      <div className="col-span-full flex flex-col items-center justify-center py-6">
      <div className="backdrop-blur-md bg-white/10 border border-white/20 px-4 py-3 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.2)]">
        <p className="text-black text-sm font-semibold tracking-wide">
          No NFTs Found
        </p>
      </div>  
     </div>
      ) : (
      nfts.map((nft, idx) => (
        <UserDetailCard
          key={idx}
          imgUrl={nft.imgUrl} 
          title={`Baka Bears #${nft.id}`}
          description={nft.description}
          bgColor="bg-[#083837]"
          imageBgColor="bg-white"
          extraclasses="flex flex-col justify-center items-center py-2 pb-2 !px-2"
          height={
            isSmallScreen
              ? "h-[60px]"
              : isMediumScreen
              ? "h-18"          // was h-21
              : `${scale <= 100 ? "h-30" : scale <= 125 ? "h-24" : "h-20"}`
          }
          width={
            isSmallScreen
              ? "w-[60px]"
              : isMediumScreen
              ? "w-18"          // was w-21
              : `${scale <= 100 ? "w-30" : scale <= 125 ? "w-24" : "w-20"}`
          }
          textColor={
            isSmallScreen
              ? "!text-[7px] text-white"
              : isMediumScreen
              ? "!text-[11px] text-white"
              : ` ${
                  scale <= 100
                    ? " !text-[12px] p-1 text-white"
                    : scale <= 125
                    ? "p-1 text-white !text-[9px]"
                    : "p-[3px] !text-[8px] text-white"
                }`
          }
          imageSize={
            isSmallScreen
              ? "57px 57px"
              : isMediumScreen
              ? "70px 70px"
              : `${
                  scale <= 100
                    ? "110px 110px"
                    : scale <= 125
                    ? "90px 90px"
                    : "62px 62px"
                }`
          }
          noWidth
          // to={`/landing`}
          gradientBorder={`p-[2px] sm:p-[4px] lg:p-[4px] ${
            scale <= 100
              ? "xl:p-[4px]"
              : scale <= 125
              ? "xl:p-[3.5px]"
              : "xl:p-[2.5px]"
          }`}
          rounded={`!rounded-xl sm:!rounded-[15px] lg:!rounded-[15px] ${
            scale <= 100
              ? "xl:!rounded-[20px]"
              : scale <= 125
              ? "xl:!rounded-[20px]"
              : "xl:!rounded-[20px]"
          }`}
          gradientRounded={`!rounded-[8px] sm:!rounded-xl lg:!rounded-xl ${
            scale <= 100
              ? "xl:!rounded-xl"
              : scale <= 125
              ? "xl:!rounded-xl"
              : "xl:!rounded-xl"
          }`}
        />
      )))}
    </div>
  );

  const modalStyle =
    scale <= 100
      ? "w-[52vw] h-[600px]"
      : scale <= 125
      ? "w-[60vw] h-[75vh]"
      : "w-[55vw] h-[80vh]";

  const ModalContent = ({ isLarge = false }) => (
    <div
      className={`relative rounded-xl shadow-lg ${
        isLarge ? modalStyle : "w-[500px] sm:w-[800px] sm:h-[600px] h-[80vw]"
      } ${
        scale <= 100 ? "p-4" : scale <= 125 ? "p-4" : "p-0"
      }  overflow-hidden`}
      style={{
        background: `linear-gradient(to bottom, 
          #FFFFFF 0%, 
          #FEFCF8 11%, 
          #FEF5E7 26%, 
          #FDE9CB 100%)`,
      }}
    >
      <button
        onClick={onClose}
        className={`absolute top-4  z-20 right-4 bg-[#D92121] text-white rounded-full ${
          isLarge
            ? ` sm:w-6 sm:h-6 lg:w-6 lg:h-6 ${
                scale <= 100
                  ? "xl:w-6 xl:h-6"
                  : scale <= 125
                  ? "xl:w-6 xl:h-6"
                  : "xl:w-4 xl:h-4"
              }`
            : "w-4 h-4"
        } flex items-center justify-center cursor-pointer`}
      >
        <HiX size={14} />
      </button>
      <div
  className="absolute inset-0 rounded-lg z-0 pointer-events-none"
  style={{
    backgroundImage: `url(${pattern})`,
    backgroundSize: "70% 70%",
    backgroundPosition: "center",
    opacity: 0.2,
  }}
></div>

<div className={`flex h-full ${isLarge ? "" : "sm:py-2 sm:px-6"}`}>
  <div
    className={`w-1/2 h-full border-r ${
      isLarge ? "py-10 pl-6" : " sm:py-14 py-10 pl-4"
    } border-white/40 min-w-0`}
  >

          <UserProfileSection />
          <div
            className={
              isLarge
                ? `${scale <= 100 ? "mt-6" : scale <= 125 ? "mt-6" : "mt-4"}`
                : "mt-4 sm:mt-5"
            }
          >
            <TokenSection />
          </div>
            <div
              className={
                isLarge
                  ? `${scale <= 100 ? "mt-6" : scale <= 125 ? "mt-6" : "mt-4"}`
                  : "mt-1 sm:mt-4 xl:mt-6"
              }
            >
            <ItemSection />
          </div>
        </div>
        <div className={isLarge ? "py-8 z-10" : "sm:py-4 z-10"}>
          <div className="w-fit px-4 py-3">
            <HeadingCard
              image={grid}
              bgColor="bg-[#00563f]"
              rounded={`!rounded-[6px] sm:!rounded-[6px] lg:!rounded-[8px] ${
                scale <= 100
                  ? "xl:!rounded-[10px]"
                  : scale <= 125
                  ? "xl:!rounded-[8px]"
                  : "xl:!rounded-[6px] "
              }`}
              border={`p-[2px] sm:p-[2px] lg:p-[4px] ${
                scale <= 100
                  ? "xl:p-[4px]"
                  : scale <= 125
                  ? "xl:p-[3px]"
                  : "xl:p-[2px]"
              }`}
              heading="Baka NFT"
              width={
                isSmallScreen
                  ? "w-16"
                  : isMediumScreen
                  ? "w-20"
                  : `${scale <= 100 ? "w-28" : scale <= 125 ? "w-30" : "w-18"}`
              }
              textSize={
                isSmallScreen
                  ? "text-[8px]  text-right pr-2"
                  : isMediumScreen
                  ? "text-[10px] text-right pr-2"
                  : `${
                      scale <= 100
                        ? "text-[16px] text-right pr-2"
                        : scale <= 125
                        ? "text-[14px] text-right pr-2"
                        : "text-[10px] text-right pr-2"
                    }`
              }
            />
          </div>
          <NFTSection />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
        {windowSize.width < 1280 ? <ModalContent /> : <ModalContent isLarge />}
      </div>

      {/* ⭐ EDIT STATUS MODAL */}
      {isStatusModalOpen && (
  <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div
      className={`w-full max-w-[320px] sm:max-w-[360px] rounded-2xl shadow-[0_0_20px_rgba(0,0,0,0.25)] p-5 relative`}
      style={{
        background: `linear-gradient(to bottom, 
          #FFFFFF 0%, 
          #FEFCF8 11%, 
          #FEF5E7 26%, 
          #FDE9CB 100%)`,
      }}
    >
      {/* ✖ Close Button */}
      <button
        onClick={closeStatusModal}
        className="absolute top-3 right-3 bg-[#D92121] text-white rounded-full w-6 h-6 flex items-center justify-center shadow-md"
      >
        <HiX size={14} />
      </button>

      {/* Heading */}
      <h2 className="text-center text-lg font-semibold text-[#3d2b1f] mb-4">
        Edit Your Status
      </h2>

      {/* Input Box */}
      <input
        type="text"
        value={statusText}
        onChange={(e) => setStatusText(e.target.value)}
        className="w-full p-2 rounded-lg border border-[#e3d7b3] text-black bg-white shadow-inner focus:ring-2 focus:ring-yellow-400 outline-none"
        placeholder="Enter your status…"
        maxLength={40}
      />

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mt-5">
        <button
          onClick={closeStatusModal}
          className="px-4 py-1.5 text-sm bg-gray-300 hover:bg-gray-400 rounded-lg transition-all"
        >
          Cancel
        </button>

        <button
          onClick={saveStatus}
          className="px-4 py-1.5 text-sm bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold rounded-lg shadow hover:shadow-lg transition-all"
        >
          Save
        </button>
      </div>
    </div>
  </div>
)}

    </>
  );
};

export default NicknameModal;