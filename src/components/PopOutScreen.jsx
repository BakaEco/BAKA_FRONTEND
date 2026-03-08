// src/components/PopOutScreen.jsx
import React, { useEffect, useState, useCallback, useMemo } from "react";
import Button from "./Button"; // keep your custom Button component
import bearBaka from "../assets/images/bearBaka.png";
import popoutsvg from "../assets/popout.svg";
import { BiArrowBack } from "react-icons/bi";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import {useAccount} from "wagmi";
import useDisplayScaling from "../hooks/useDisplayScale";

const TEXT_STYLE = {
  color: "white",
  WebkitTextStroke: ".4px black",
  textShadow: `
    -.4px -.4px 0 black,
    .4px -.4px 0 black,
    -.4px .4px 0 black,
    .4px .4px 0 black
  `,
};

const SMALL_TEXT_STYLE = {
  ...TEXT_STYLE,
  WebkitTextStroke: ".2px black",
};

const BEARS_FALLBACK = Array(20).fill(null);

const ButtonLabel = ({ children, size = "large" }) => (
  <span className="relative z-10" style={size === "large" ? TEXT_STYLE : SMALL_TEXT_STYLE}>
    {children}
  </span>
);

const AvatarThumbnail = ({ thumb, index, selected, onClick, scale }) => {
  const isSelected = selected === index;
  const containerClasses = `
    flex items-end justify-center cursor-pointer transition-all duration-200 rounded
    ${isSelected ? "bg-yellow-500 border-2 border-black" : "bg-yellow-400"}
  `;
  const imageClasses = `rounded bg-center bg-no-repeat`;

  return (
    <div>
      <div
        onClick={onClick}
        className={`
          ${containerClasses}
          w-8 h-8 
          sm:w-14 sm:h-14
          ${scale <= 100 ? "xl:w-14 xl:h-14" : ""}
          ${scale > 100 && scale <= 125 ? "xl:w-9 xl:h-9" : ""}
          ${scale > 125 ? "xl:w-8 xl:h-8" : ""}
        `}
      >
        <div
          className={`
            ${imageClasses}
            w-5 h-5
            sm:w-10 sm:h-10
            ${scale <= 100 ? "xl:w-10 xl:h-10" : ""}
            ${scale > 100 && scale <= 125 ? "xl:w-6 xl:h-6" : ""}
            ${scale > 125 ? "xl:w-6 xl:h-6" : ""}
          `}
          style={{
            backgroundImage: `url('${thumb || "/placeholder-avatar.png"}')`,
            backgroundSize: "contain",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
      </div>
    </div>
  );
};

export default function PopOutScreen() {
  const navigate = useNavigate();

  // UI state
  const [selected, setSelected] = useState(null);
  const [avatars, setAvatars] = useState([]);
  const [nickname, setNickname] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { address, isConnected, chainId } = useAccount();

  // window + scale state
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  });
  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  useEffect(() => setScale(displayScale * 100), [displayScale]);

  // Wallet address (from storage or inject your web3 state)
  const [walletAddress, setWalletAddress] = useState("");
  useEffect(() => {
    setWalletAddress(address);
    // const addr = typeof window !== "undefined" ? localStorage.getItem("address") : "";
    // if (addr) setWalletAddress(addr);
  }, []);

  // Derived preview image
  const previewUrl = useMemo(
    () => (selected === null ? bearBaka : avatars[selected]?.imageUrl || bearBaka),
    [selected, avatars]
  );

  // Fetch avatars list
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data } = await api.get("/avatar", { params: { includeInactive: false } });
        if (!isMounted) return;

        // supports either {data:{avatars:[]}} or {data:{data:[]}}
        const list = Array.isArray(data?.avatars)
          ? data.avatars
          : Array.isArray(data?.data)
          ? data.data
          : [];

        setAvatars(list);
      } catch (e) {
        console.error("Failed to load avatars", e);
        if (isMounted) setAvatars([]);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch profile by wallet address and preselect name + avatar
  useEffect(() => {
    let isMounted = true;
    if (!walletAddress) return;

    (async () => {
      try {
        // GET /api/v1/user/profile?address=0x...
        const { data } = await api.get("/user/profile", { params: { address: walletAddress } });
        if (!isMounted) return;

        const userName = data?.user?.name || "";
        const userAvatarId = data?.user?.avatar?._id || null;

        if (userName) setNickname(userName);

        if (userAvatarId && Array.isArray(avatars) && avatars.length) {
          const idx = avatars.findIndex((a) => String(a?._id) === String(userAvatarId));
          if (idx >= 0) setSelected(idx);
        }
      } catch (e) {
        // OK if user not found (new user)
        console.log("Profile fetch:", e?.response?.data || e.message);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [walletAddress, avatars]);

  // Handle window resize (debounced)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let timeoutId = null;
    function handleResize() {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      }, 100);
    }
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  // Submit: set avatar + name
  const onSubmit = useCallback(async () => {
    if (selected === null || !avatars[selected]) return;
    const avatarId = avatars[selected]._id;
    setSubmitting(true);
    try {
      await api.post("/user/setAvatar", { avatarId, name: nickname });
      navigate("/landing", { replace: true });
    } catch (err) {
      console.error("Failed to set avatar", err);
      alert("Failed to save. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [selected, avatars, nickname, navigate]);

  // Play button (responsive rendering)
  const renderResponsiveButton = useMemo(() => {
    const buttonProps = {
      rounded: "!rounded-[20px]",
      link: true,
      to: "/landing",
      onClick: onSubmit,
      label: (
        <ButtonLabel size={windowSize.width <= 640 ? "small" : "large"}>
          {submitting ? "Saving..." : "Lets Play"}
        </ButtonLabel>
      ),
    };

    if (windowSize.width <= 640) {
      return (
        <div className="flex justify-center mt-6 absolute bottom-30">
          <Button {...buttonProps} extraClasess="px-6 drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]" />
        </div>
      );
    }
    if (windowSize.width < 1280) {
      return (
        <div className="flex justify-center mt-6 absolute -bottom-4">
          <Button {...buttonProps} extraClasess="px-6 drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]" />
        </div>
      );
    }
    return (
      <div
        className={`flex justify-center mt-6 absolute -bottom-8 ${
          scale <= 100 ? "-bottom-8" : scale <= 125 ? "-bottom-11" : "-bottom-12"
        }`}
      >
        <Button
          {...buttonProps}
          labelClass={` ${
            scale <= 100 ? "!text-[1rem]" : scale <= 125 ? "!text-[1.2rem]" : "!text-[0.8rem]"
          }  font-extrabold`}
          extraClasess={` drop-shadow-[0_0_12px_rgba(253,224,71,0.95)] ${
            scale <= 100 ? "px-16" : scale <= 125 ? "px-10" : "px-10"
          }`}
        />
      </div>
    );
  }, [windowSize.width, onSubmit, submitting, scale]);

  // Thumbnails list
  const avatarList = useMemo(() => {
    const displayAvatars = avatars.length ? avatars : BEARS_FALLBACK;
    return displayAvatars.map((avatar, index) => {
      const thumb = avatars.length ? avatar?.imageUrl : bearBaka;
      return (
        <AvatarThumbnail
          key={avatars.length ? avatar?._id || index : index}
          thumb={thumb}
          index={index}
          selected={selected}
          onClick={() => setSelected(index)}
          scale={scale}
        />
      );
    });
  }, [avatars, selected, scale]);

  return (
    <div
      className={`w-[800px] h-[600px] sm:w-[800px] sm:h-[600px] xl:rotate-0 rotate-[90deg] flex flex-col items-center justify-center bg-contain bg-center relative bg-no-repeat ${
        scale <= 100 ? "xl:w-[800px] xl:h-[600px]" : scale <= 125 ? "xl:w-[45vw] xl:h-[65vh]" : "xl:w-[45vw] xl:h-[62vh]"
      }`}
      style={{ backgroundImage: `url(${popoutsvg})` }}
    >
      {/* Top bar: back + nickname */}
      <div
        className={`absolute top-48 sm:top-28 left-1/2 -translate-x-1/2 w-[360px] sm:w-[670px] text-white flex items-center gap-12 sm:gap-41 justify-start ${
          scale <= 100 ? "xl:w-[700px] xl:top-26 xl:gap-41" : scale <= 125 ? "xl:w-[600px] xl:top-14 xl:gap-30 " : "xl:w-[450px] xl:top-9 xl:gap-20"
        }`}
      >
        <Button
          label={
            <BiArrowBack
              className={`w-4 h-4 sm:w-8 sm:h-6 ${
                scale <= 100 ? "xl:w-8 xl:h-8" : scale <= 125 ? "xl:w-6 xl:h-6" : "xl:w-4 xl:h-4"
              }`}
            />
          }
          color="bg-green-500"
          extraClasess={`text-[20px] !px-3 sm:!px-5 !py-[2px] mt-1 cursor-pointer ${
            scale <= 100 ? "xl:text-[20px]" : scale <= 125 ? "xl:text-[20px]" : "xl:text-[20px]"
          }`}
          onClick={() => window.history.back()}
        />

        <h3
          className={`relative z-10 font-extrabold text-[20px] sm:text-[28px] ${
            scale <= 100 ? "xl:text-[28px]" : scale <= 125 ? "xl:text-[1.8rem]" : "xl:text-[1.4rem]"
          }`}
          style={TEXT_STYLE}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => setNickname(e.currentTarget.textContent || "")}
          onBlur={(e) => setNickname((e.currentTarget.textContent || "").trim())}
        >
          {nickname || "Your Nickname"}
        </h3>
      </div>

      {/* Avatar preview + thumbnails */}
      <div
        className={`absolute bottom-47 sm:bottom-30 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center ${
          scale <= 100 ? "xl:bottom-20" : scale <= 125 ? "xl:bottom-10" : "xl:bottom-8"
        }`}
      >
        <div
          className={`w-17 h-17 sm:w-34 sm:h-34 bg-[#316BE3] flex items-end justify-center rounded ${
            scale <= 100 ? "xl:w-48 xl:h-48" : scale <= 125 ? "xl:w-36 xl:h-36" : "xl:w-28 xl:h-28"
          }`}
        >
          <div
            className={`w-14 h-14 sm:w-30 sm:h-30 rounded bg-center bg-no-repeat ${
              scale <= 100 ? "xl:w-40 xl:h-40" : scale <= 125 ? "xl:w-30 xl:h-30" : "xl:w-24 xl:h-24"
            }`}
            style={{
              backgroundImage: `url('${previewUrl}')`,
              backgroundSize: "contain",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />
        </div>

        <div
          className={`flex gap-2 mt-6 w-[30vh] overflow-x-auto custom-scrollbar4 ${
            scale <= 100 ? "xl:w-[25vw]" : scale <= 125 ? "xl:w-[25vw]" : "xl:w-[25vw]"
          }`}
        >
          {avatarList}
        </div>

        <p
          className={`m-2 text-sm sm:text-sm text-gray-800 font-medium ${
            scale <= 100 ? "xl:text-sm" : scale <= 125 ? "xl:text-[0.8rem]" : "xl:text-[0.6rem]"
          }`}
        >
          Choose Your Avatar
        </p>
      </div>

      {renderResponsiveButton}
    </div>
  );
}
