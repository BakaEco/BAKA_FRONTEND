import { useEffect, useState, useRef } from "react";
import character from "../assets/images/character.png";
import BackGround1 from "../components/Background1";
import logo from "../assets/images/logo.png";
import coin from "../assets/images/coin.png";
import { Link, useNavigate } from "react-router-dom";
import {
  useAccount,
  useDisconnect,
  useSwitchChain,
  useSignMessage,
} from "wagmi";
import { useAppKit } from "@reown/appkit/react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import useDisplayScaling from "../hooks/useDisplayScale";

const LOGIN_MESSAGE = "Sign this message to login in baka";
export default function ConnectToPlay() {
  const loginInProgress = useRef(false);
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [isPortrait, setIsPortrait] = useState(true);
  const { address, isConnected, chainId } = useAccount();
  const { open, close } = useAppKit();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const { signMessageAsync } = useSignMessage();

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
    if (!address || !isConnected) return;
    if (chainId !== 80069) {
      switchChain({ chainId: 80069 });
    }
  }, [address, isConnected, chainId, switchChain]);

  useEffect(() => {
    if (!address || !isConnected) return;
    if (chainId !== 80069) return;
    handleSignAndLogin();
  }, [address, isConnected, chainId]);

  const handleSignAndLogin = async () => {
    if (loginInProgress.current) return;
    loginInProgress.current = true;
    try {
      const signature = await signMessageAsync({ message: LOGIN_MESSAGE });
      const postData = {
        address: address?.toLowerCase(),
        signature,
      };
      const { data } = await api.post("/user/login", postData);
      const token = data?.token;
      if (!token) throw new Error("No token received");
      loginWithToken(token);
      navigate("/connect-wallet", { replace: true });
    } catch (error) {
      console.error("Login error", error);
      try {
        disconnect?.();
      } catch (_) {}
    } finally {
      loginInProgress.current = false;
    }
  };

  const connectWallet = () => {
    open({
      title: "Connect Wallet",
      description: "Connect your wallet to continue.",
      onConfirm: () => close(),
      onCancel: () => close(),
    });
  };

  useEffect(() => {
    const onResize = () =>
      setIsPortrait(window.innerHeight >= window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const characterClass =
    windowSize?.width < 1025
      ? "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[100vw] w-[100vh]"
      : "bottom-12 left-0 right-0 h-[85vh]";

  const CTADesktop = (
    <>
      <div
        className={`absolute  left-0 w-full  z-10 ${
          scale <= 100
            ? "h-[500px] bottom-22"
            : scale <= 125
            ? "h-[500px] bottom-22"
            : "h-[350px] bottom-10"
        }`}
      >
        <div
          className={`connectToPlay inset-0  absolute bottom-3 left-0   bg-pink-500/50 backdrop-blur-xs ${
            scale <= 100
              ? "w-[110vw]"
              : scale <= 125
              ? "w-[110vw]"
              : "w-[100vw]"
          }`}
        ></div>
        <div
          className={`absolute inset-[3px] bg-[#08053C]/60  connectToPlay text-white flex items-center justify-center  overflow-hidden border-b-8 backdrop-blur-xs  border-pink-500/50 ${
            scale <= 100
              ? "w-[110vw]  -left-2"
              : scale <= 125
              ? "w-[110vw]  -left-2"
              : "w-[101vw]  -left-2"
          }`}
        ></div>
        <Link
          onClick={connectWallet}
          className={`absolute  right-[45vw] text-white  font-bold uppercase z-50 pointer-events-auto ${
            scale <= 100
              ? "text-[28px] bottom-10"
              : scale <= 125
              ? "text-[28px] bottom-10"
              : "text-[20px] bottom-8"
          }`}
        >
          Connect To Play
        </Link>
      </div>
      <div
        className={`absolute  bg-contain bg-bottom bg-no-repeat z-20 pointer-events-none ${
          scale <= 100
            ? "bottom-32 left-6 right-0 h-[28vh]"
            : scale <= 125
            ? "bottom-32 left-6 right-0 h-[28vh]"
            : "bottom-24 left-6 right-0 h-[22vh]"
        }`}
        style={{ backgroundImage: `url(${logo})` }}
      />
    </>
  );

  const CTAMobile = (
    <>
      <div className=" xl:rotate-0 rotate-[90deg] absolute left-4 top-0 w-full h-[350px]  z-10 cursor-pointer ">
        <div className=" connectToPlay inset-0  absolute bottom-3 left-0  w-[110vh] bg-pink-500/50 backdrop-blur-xs"></div>
        <div className="absolute -left-2 inset-[3px] bg-[#08053C]/60  connectToPlay text-white flex items-center justify-center w-[110vh] overflow-hidden border-b-8 backdrop-blur-xs  border-pink-500/50"></div>
        <Link
          className="absolute bottom-10 left-[45vh] text-white text-[14px] font-bold uppercase !cursor-pointer w-64 z-50"
          onClick={connectWallet}
        >
          Connect To Play
        </Link>
      </div>
      <div
        className="xl:rotate-0 rotate-[90deg] absolute bottom-1/2 translate-y-[65%] -left-24 right-0 h-[35vw] bg-contain bg-bottom bg-no-repeat z-20"
        style={{ backgroundImage: `url(${logo})` }}
      ></div>
    </>
  );

  const CTATab = (
    <>
      <div
        className={`${
          windowSize?.width < 1025 ? "rotate-[90deg]" : "rotate-0"
        } absolute -left-22 top-0 w-full sm:h-[450px] lg:h-[560px] z-10 cursor-pointer `}
      >
        <div className=" connectToPlay inset-0  absolute bottom-3 left-0  w-[120vh] bg-pink-500/50 backdrop-blur-xs"></div>
        <div className="absolute -left-2 inset-[3px] bg-[#08053C]/60  connectToPlay text-white flex items-center justify-center w-[120vh] overflow-hidden border-b-8 backdrop-blur-xs  border-pink-500/50"></div>
        <Link
          className="absolute sm:bottom-12 lg:bottom-14 left-[60vh] text-white sm:text-[16px] lg:text-[24px] font-bold uppercase !cursor-pointer w-64 z-50"
          onClick={connectWallet}
        >
          Connect To Play
        </Link>
      </div>
      <div
        className={`${
          windowSize?.width < 1025 ? "rotate-[90deg]" : "rotate-0"
        } absolute top-1/2 -translate-y-[40%] -left-1/2 translate-x-[30px] z-20 right-0 sm:h-[28vw] lg:h-48 lg:translate-x-[4%] lg:-translate-y-[25%] bg-contain bg-bottom bg-no-repeat `}
        style={{ backgroundImage: `url(${logo})` }}
      ></div>
    </>
  );

  return (
    <BackGround1>
      <div className="relative min-h-screen overflow-hidden">
        <div
          className={`${
            windowSize?.width < 1025 ? "rotate-[90deg]" : "rotate-0"
          } absolute  bg-contain bg-bottom bg-no-repeat ${characterClass} `}
          style={{ backgroundImage: `url(${character})` }}
        ></div>
        {windowSize?.width < 640
          ? CTAMobile
          : windowSize?.width < 1025
          ? CTATab
          : CTADesktop}
        <>
          {!isPortrait ? (
            <div
              className="fixed top-0 left-0 w-screen h-screen z-0"
              style={{
                backgroundImage: `url(${coin})`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "bottom 0 left 50%",
                backgroundSize: "120% 110%",
              }}
            ></div>
          ) : (
            <div
              className="fixed top-0 left-0 z-0"
              style={{
                width: `${window.innerHeight}px`,
                height: `${window.innerWidth}px`,
                transform: `rotate(90deg) translateY(-100%)`,
                transformOrigin: "top left",
                backgroundImage: `url(${coin})`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "bottom 0 left 50%",
                backgroundSize: "120% 110%",
              }}
            ></div>
          )}
        </>
      </div>
    </BackGround1>
  );
}
