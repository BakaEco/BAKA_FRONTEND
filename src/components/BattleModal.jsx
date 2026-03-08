import { useEffect, useState } from "react";
import honey from "../assets/images/honey.png";
import UserDetailCard2 from "./UserCardDetail2";
import eth from "../assets/images/eth.png";
import Token from "./Token";
import CancelButton from "./CancelButton";
import ep1 from "../assets/images/episode1.png";
import grid from "../assets/images/grid.png";
import crown from "../assets/images/crown2.png";
import lose from "../assets/lose.svg";
import GlowingStar2 from "./GlowingStar2";

export default function BattleModal({
  onClose,
  isOpen,
  battleStatus = true, // finalized?
  windowSize,
  scale,
  result = [],

  // ✅ dynamic from parent
  eliminatedNfts = [], // [{ id, title, imgUrl, floorPrice }]
  attackerStake = 0,
  defenderStake = 0,
}) {
  const [currentResultIndex, setCurrentResultIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "auto";
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) setCurrentResultIndex(0);
  }, [isOpen]);

  // ✅ IMPORTANT: keep ALL hooks above this line
  if (!isOpen) return null;

  const finalized = !!battleStatus;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose(false);
  };

  const isSmallScreen = windowSize?.width < 640;
  const isMediumScreen = windowSize?.width < 1024;
  const isLargeScreen = windowSize?.width < 1280;

  const currentResult = result.length > 0 ? result[currentResultIndex] : null;
  const isWin = finalized ? currentResult?.result === "win" : false;

  // ✅ TOTAL HONEY STACKED IN MATCH = attackerStake + defenderStake
  const a = Number(attackerStake || 0);
  const d = Number(defenderStake || 0);
  const totalHoney = (Number.isFinite(a) ? a : 0) + (Number.isFinite(d) ? d : 0);
  const totalHoneyEther = totalHoney / 10 ** 18;

  const totalHoneyLabel = Number.isFinite(totalHoneyEther)
    ? totalHoneyEther.toFixed(2)
    : "0.00";
  // responsive sizes (unchanged)
  const imageSize = isSmallScreen
    ? "22px 22px"
    : isMediumScreen
    ? "50px 50px"
    : isLargeScreen
    ? "50px 50px"
    : scale <= 100
    ? "65px 65px"
    : scale <= 125
    ? "56px 56px"
    : "32px 32px";

  const cardHeight = isSmallScreen
    ? "h-[28px]"
    : isMediumScreen
    ? "h-[60px]"
    : isLargeScreen
    ? "h-19"
    : scale <= 100
    ? "h-20"
    : scale <= 125
    ? "h-14"
    : "h-9";

  const cardWidth = isSmallScreen
    ? "w-[28px]"
    : isMediumScreen
    ? "w-[60px]"
    : isLargeScreen
    ? "w-19"
    : scale <= 100
    ? "w-20"
    : scale <= 125
    ? "w-14"
    : "w-9";

  const textSize = isSmallScreen
    ? "!text-[4px]"
    : isMediumScreen
    ? "!text-[6px]"
    : isLargeScreen
    ? "!text-[8px]"
    : scale <= 100
    ? "!text-[9px]"
    : scale <= 125
    ? "!text-[7px]"
    : "!text-[6px]";

  const roundedSize = isSmallScreen
    ? "!rounded-[4px]"
    : `sm:!rounded-xl ${
        scale <= 100
          ? "xl:!rounded-xl"
          : scale <= 125
          ? "xl:!rounded-[10px]"
          : "xl:!rounded-[8px]"
      }`;

  const tokenSize = isSmallScreen
    ? "h-2 w-2"
    : `sm:h-4 sm:w-4 ${
        scale <= 100
          ? "xl:h-4 xl:w-4"
          : scale <= 125
          ? "xl:h-3 xl:w-3"
          : "xl:h-2 xl:w-2"
      }`;

  const tokenBgSize = isSmallScreen
    ? "12px 12px"
    : isMediumScreen
    ? "35px 35px"
    : isLargeScreen
    ? "35px 35px"
    : scale <= 100
    ? "35px 35px"
    : scale <= 125
    ? "20px 20px"
    : "17px 17px";

  const tokenBorder = isSmallScreen
    ? "p-[1px]"
    : `sm:p-[2px] ${
        scale <= 100 ? "xl:p-[2px]" : scale <= 125 ? "xl:p-[2px]" : "xl:p-[2px]"
      }`;

  const valueTextSize = isSmallScreen
    ? "text-[6px]"
    : isMediumScreen
    ? "text-[8px]"
    : isLargeScreen
    ? "text-[8px]"
    : scale <= 100
    ? "text-[10px]"
    : scale <= 125
    ? "text-[7px]"
    : "text-[6px]";

  const buttonTextSize = isSmallScreen
    ? "!text-[6px]"
    : `sm:!text-[10px] lg:!text-[12px] ${
        scale <= 100
          ? "xl:!text-[12px]"
          : scale <= 125
          ? "xl:!text-[12px]"
          : "xl:!text-[10px]"
      }`;

  const buttonPadding = isSmallScreen
    ? "!px-6 !py-[2px]"
    : `sm:!px-10 sm:!py-1 lg:!px-14 ${
        scale <= 100
          ? "xl:!px-16 xl:!py-1"
          : scale <= 125
          ? "xl:!px-14 xl:!py-[0.5]"
          : "xl:!px-8 xl:!py-0.5"
      }`;

  // ✅ eliminated NFTs list: if only 1 -> render only 1 (no padding)
  const realEliminated = finalized
    ? (Array.isArray(eliminatedNfts) ? eliminatedNfts : [])
    : [];

  // ✅ Share to Twitter/X
  const handleShare = () => {
    if (!finalized) return;

    const me = currentResult?.name || "Player";
    const opp = currentResult?.opponent || "Opponent";
    const outcome = currentResult?.result === "win" ? "defeated" : "lost to";

    const eliminatedCount = realEliminated.length;
    const text = `Battle Result: ${me} ${outcome} ${opp} 🐻⚔️
Total staked: ${totalHoneyLabel} HON
NFTs eliminated: ${eliminatedCount}
#BakaBears #Hedgex`;

    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const userCards = [1, 2].map((_, idx) => {
    const isLeftUser = idx === 0;
    const userName = isLeftUser
      ? currentResult?.name || "USER NICKNAME"
      : currentResult?.opponent || "USER NICKNAME";

    const isWinner =
      finalized && ((isLeftUser && isWin) || (!isLeftUser && !isWin));

    return (
      <div key={idx} className="flex flex-col justify-start items-center">
        <div
          className={`p-[1px] gradient-border !rounded-[15px] mb-1 xl:mb-2 relative ${
            scale <= 100
              ? "xl:!rounded-[25px]"
              : scale <= 125
              ? "xl:!rounded-[20px]"
              : "xl:!rounded-[10px]"
          }`}
        >
          {!isWinner && finalized && (
            <div
              className={`w-full h-full bg-black/40 absolute top-0 rounded-[14px] ${
                scale <= 100
                  ? "xl:!rounded-[20px]"
                  : scale <= 125
                  ? "xl:!rounded-[20px]"
                  : "xl:!rounded-[10px]"
              }`}
            ></div>
          )}

          {!isWinner && finalized && (
            <div
              className={`w-19 z-20  h-19 -top-2 -left-2  sm:w-23 sm:h-23 lg:h-28 lg:w-28 lg:-left-3  ${
                scale <= 100
                  ? "xl:w-36 xl:h-36 xl:-top-4 xl:-left-5"
                  : scale <= 125
                  ? "xl:w-30 xl:h-30 xl:-top-3 xl:-left-4"
                  : "xl:w-21 xl:h-21 xl:-top-3 xl:-left-3"
              }  absolute z-20 bg-cotain bg-no-repeat`}
              style={{
                backgroundImage: `url(${lose})`,
                backgroundSize: "100% 100%",
              }}
            ></div>
          )}

          {isWinner && finalized && (
            <>
              <div className="absolute top-0 right-0">
                <GlowingStar2 scale={scale} />
              </div>
              <div className="absolute bottom-0 left-0">
                <GlowingStar2 scale={scale} />
              </div>
            </>
          )}

          <div
            className={`${
              isWinner
                ? `w-18 h-18 sm:w-24 sm:h-24 lg:w-29 lg:h-29 ${
                    scale <= 100
                      ? "xl:w-36 xl:h-36"
                      : scale <= 125
                      ? "xl:w-30 xl:h-30"
                      : "xl:w-21 xl:h-21"
                  }`
                : `w-14 h-14 sm:w-18 sm:h-18 lg:w-20 lg:h-20 ${
                    scale <= 100
                      ? "xl:w-24 xl:h-24"
                      : scale <= 125
                      ? "xl:w-21 xl:h-21"
                      : "xl:w-14 xl:h-14"
                  }`
            } border-white rounded-[10px] bg-center bg-cover bg-no-repeat `}
            style={{ backgroundImage: `url(${ep1})` }}
          />
        </div>

        <p
          className={` font-bold uppercase ${
            finalized ? (isWinner ? " text-white/90" : "text-white/60") : "text-white/80"
          } ${
            isSmallScreen
              ? `${isWinner ? "text-[8px]" : "text-[5px]"}`
              : isMediumScreen
              ? `${isWinner ? "text-[12px]" : "text-[7px]"}`
              : isLargeScreen
              ? `${isWinner ? "text-[14px]" : "text-[9px]"}`
              : `${
                  scale <= 100
                    ? `${isWinner ? "text-[18px]" : "text-[12px]"}`
                    : scale <= 125
                    ? `${isWinner ? "text-[14px]" : "text-[10px]"}`
                    : `${isWinner ? "text-[10px]" : "text-[6px]"}`
                }`
          }`}
        >
          {userName}
        </p>
      </div>
    );
  });

  const nftCards = realEliminated.map((nft, i) => (
    <UserDetailCard2
      key={i}
      bgColor="bg-black/80"
      imageBgColor="bg-white"
      // ✅ force fit (without changing UserDetailCard2)
      imageSize="cover"
      height={cardHeight}
      width={cardWidth}
      textColor={`${textSize} w-8 sm:w-10 lg:w-16  text-white ${
        scale <= 100 ? "xl:w-full" : scale <= 125 ? "xl:w-full" : "xl:w-full"
      }`}
      rounded={roundedSize}
      gradientWidth="w-fit"
      title={(nft?.title || nft?.name || "BAKA BEARS #00000").toUpperCase()}
      // ✅ pass multiple keys so it works with your component without editing it
      imgUrl={nft?.imgUrl || nft?.image || nft?.uri || ""}
      image={nft?.imgUrl || nft?.image || nft?.uri || ""}
      imageUrl={nft?.imgUrl || nft?.image || nft?.uri || ""}
      gradientBorder={
        isSmallScreen
          ? "p-[2px]"
          : `${
              scale <= 100
                ? "xl:p-[4px]"
                : scale <= 125
                ? "xl:p-[4px]"
                : "xl:p-[2px]"
            }`
      }
      noWidth
      extraclasses={`flex flex-col justify-center items-center p-[4px] lg:p-2 ${
        scale <= 100
          ? "xl:px-2 xl:py-2 xl:pl-2"
          : scale <= 125
          ? "xl:px-2 xl:py-2 xl:pl-2"
          : "xl:px-2 xl:py-2 "
      }`}
      description={
        <div className="flex items-center gap-1">
          <Token
            image={eth}
            height={tokenSize}
            width={tokenSize}
            bgPosition="center"
            bgSize={tokenBgSize}
            border={tokenBorder}
          />
          <div className={`font-light ${valueTextSize}`}>
            {String(nft?.floorPrice ?? nft?.value ?? "0.00009")}
          </div>
        </div>
      }
    />
  ));

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
    >
      <div className="battleModalBorder relative rounded-2xl">
        {isWin && finalized && (
          <img
            src={crown}
            alt="Crown"
            className={`absolute z-20 ${isSmallScreen ? "-top-8" : "sm:-top-16"} left-2 transform -translate-x-1/2 ${
              isSmallScreen
                ? "w-[60px]"
                : ` sm:w-[100px] ${
                    scale <= 100
                      ? "xl:w-[100px] "
                      : scale <= 125
                      ? "xl:w-[80px] xl:-top-12  "
                      : "xl:w-[55px] xl:-top-8 "
                  }`
            }`}
          />
        )}

        <div
          className={`rounded-2xl m-1.5 h-[75vw] w-[26vh] sm:h-[65vw] sm:w-[34vh] ${
            scale <= 100
              ? "xl:h-full xl:w-[26vw] "
              : scale <= 125
              ? "xl:h-[80vh] xl:w-[27vw] "
              : "xl:h-[75vh] xl:w-[25vw] "
          }`}
          style={{
            background: isWin
              ? `linear-gradient(
      to right,
      #7E1716 0%,
      #861F18 4%,
      #9F351E 18%,
      #B04623 33%,
      #BA4F26 50%,
      #BE5327 69%,
      #7E1716 100%
    )`
              : `linear-gradient(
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
          <div className="battleModalBorder relative rounded-2xl pb-1.5">
            <div
              className="rounded-2xl"
              style={{
                background: "linear-gradient(to left, #4483FF 31%, #294F99 86%)",
              }}
            >
              <div
                className={`relative pb-1 rounded-2xl  h-[35vw] sm:h-[30vw] flex flex-col justify-center items-center overflow-hidden ${
                  scale <= 100
                    ? "xl:h-80"
                    : scale <= 125
                    ? "xl:h-[38vh]"
                    : "xl:h-[35vh]"
                }`}
              >
                <div
                  className="absolute inset-0 z-0 rounded-2xl"
                  style={{
                    backgroundImage: `url(${grid}), linear-gradient(to left, #4483FF 31%, #294F99 86%)`,
                    backgroundPosition: "bottom, bottom",
                    backgroundRepeat: "no-repeat, no-repeat",
                    backgroundSize: "250% 200%, 200% 200%",
                    opacity: 0.3,
                  }}
                />

                <div className="relative z-10 text-white flex flex-col items-center">
                  <h1
                    className={`${
                      isSmallScreen
                        ? "text-[20px]"
                        : isMediumScreen
                        ? "text-[32px]"
                        : isLargeScreen
                        ? "text-[46px]"
                        : `${
                            scale <= 100
                              ? "text-[50px]"
                              : scale <= 125
                              ? "text-[40px]"
                              : "text-[28px]"
                          }`
                    } text-center font-bold italic leading-none`}
                    style={{
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      textShadow: `
                        0px -4px 0 #fff7b2,
                        2px -4px 0 #ff004f,
                        -2px -4px 0 #00ff95,
                        6px 4px 8px rgba(0,0,0,0.9)
                      `,
                    }}
                  >
                    {finalized ? (isWin ? "YOU WIN" : "DEFEAT") : "IN PROGRESS"}
                  </h1>

                  <div className="flex justify-between items-center sm:mt-4 lg:mt-8 xl:mt-6 mt-2 px-4 gap-6">
                    {userCards}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`px-10 sm:pt-4 sm:pb-2 pt-1.5 pb-0.5 text-center flex flex-col justify-center items-center gap-2 ${
              scale <= 100 ? "xl:pt-4" : scale <= 125 ? "xl:pt-4" : "xl:pt-2"
            }`}
          >
            <div
              className={`text-[5px] sm:text-[8px] lg:text-[0.8rem]  ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[8px]"
                  : "xl:text-[6px]"
              } text-white/80 font-bold`}
            >
              TOTAL HONEY STACKED IN MATCH
            </div>

            <div className="bg-gradient-to-r from-[#245dba] to-transparent text-left text-white rounded-full flex justify-start items-center">
              <img
                src={honey}
                className={`w-4 h-4 sm:w-6 sm:h-6 lg:w-10 lg:h-10  ${
                  scale <= 100
                    ? "xl:w-8 xl:h-8"
                    : scale <= 125
                    ? "xl:w-6 xl:h-6"
                    : "xl:w-4 xl:h-4"
                } mt-1`}
              />
              <div
                className={` px-4 lg:px-8 font-bold text-[0.6rem] sm:text-[0.8rem] lg:text-[1.5rem] ${
                  scale <= 100
                    ? "xl:text-[1.5rem] xl:px-8"
                    : scale <= 125
                    ? "xl:text-[1rem] xl:px-8"
                    : "xl:text-[0.8rem] xl:px-4"
                }`}
              >
                {totalHoneyLabel}
              </div>
            </div>

            <div
              className={`text-[5px] sm:text-[8px] lg:text-[0.6rem] ${
                scale <= 100
                  ? "xl:text-[10px]"
                  : scale <= 125
                  ? "xl:text-[8px]"
                  : "xl:text-[6px]"
              } font-bold text-white/80 ${
                isSmallScreen
                  ? "mb-1"
                  : `${
                      scale <= 100
                        ? "xl:mb-3"
                        : scale <= 125
                        ? "xl:mb-2"
                        : "xl:mb-1"
                    }`
              }`}
            >
              NFT ELIMINATED
            </div>
          </div>

          <div
            className={`px-6 lg:px-10 xl:px-10  pb-1 text-center ${
              scale <= 100 ? "xl:pb-2 " : scale <= 125 ? "xl:pb-1" : "xl:pb-1"
            } ${finalized ? "" : "opacity-40 pointer-events-none"}`}
          >
            <div className="grid grid-cols-4 gap-2">
              {/* ✅ if only 1 eliminated, only 1 card renders */}
              {nftCards}
            </div>
          </div>

          <div
            className={`flex justify-center gap-6 px-10 sm:py-3 py-1  ${
              scale <= 100 ? "xl:pb-5" : scale <= 125 ? "xl:pb-5" : "xl:pb-5"
            }`}
          >
            <CancelButton
              label="SHARE"
              color="bg-green-700"
              labelClass={`${buttonTextSize} font-semibold`}
              extraClasess={`${buttonTextSize} font-semibold ${buttonPadding} w-full ${
                finalized ? "" : "opacity-50 cursor-not-allowed pointer-events-none"
              }`}
              rounded="!rounded-[10px]"
              onClick={handleShare}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
