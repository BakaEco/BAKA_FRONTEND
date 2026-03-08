import { useEffect, useState, useRef } from "react";
import logo from "../assets/images/logo.png";

const LoadingPage = ({ isLoading }) => {
  const [progress, setProgress] = useState(0);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const animationRef = useRef(null);

  useEffect(() => {
    if (!isLoading) {
      setProgress(0);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    let startTime = null;
    const duration = 2000; // 2 seconds for a complete fill

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      
      setProgress(newProgress);
      
      if (newProgress < 100) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        
        startTime = null;
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isLoading]);

  useEffect(() => {
    const onResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!isLoading) return null;

  return (
    <div className="loading-overlay">
      <div
        className={`${
          windowSize?.width < 1025 ? "rotate-[90deg]" : "rotate-0"
        } absolute top-1/2 -translate-y-[50%] left-1/2 -translate-x-[50%] z-20 right-0 h-40 sm:h-[28vw] lg:h-48 w-48 bg-contain bg-center bg-no-repeat flex flex-col items-center justify-center`}
        style={{ backgroundImage: `url(${logo})` }}
      >
        <div className="progress-container absolute -bottom-15 w-48">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;