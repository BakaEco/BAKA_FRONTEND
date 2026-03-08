import { useEffect, useState } from "react";
import useDisplayScaling from "./useDisplayScale"; // ✅ your existing hook

/**
 * Common responsive + scaling hook for all modals & components
 *
 * Returns:
 * {
 *   scale: number, // scaling factor (e.g. 100, 125)
 *   windowSize: { width, height },
 *   isSmallScreen: boolean,
 *   isMediumScreen: boolean,
 *   isLargeScreen: boolean
 * }
 */
export default function useResponsiveScale() {
  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1920,
    height: typeof window !== "undefined" ? window.innerHeight : 1080,
  });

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

  const isSmallScreen = windowSize.width < 620;
  const isMediumScreen = windowSize.width < 1280;
  const isLargeScreen = windowSize.width >= 1280;

  return {
    scale,
    windowSize,
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
  };
}
