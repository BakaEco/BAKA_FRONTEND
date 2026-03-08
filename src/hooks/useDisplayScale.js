import React, { useState, useEffect } from "react";

const useDisplayScaling = () => {
  const [scalingFactor, setScalingFactor] = useState(1);

  useEffect(() => {
    const detectScaling = () => {
      try {
        const pixelRatio = window.devicePixelRatio || 1;
        
        let osScaling = 1;
        if (window.screen.width && window.outerWidth) {
          osScaling = window.screen.width / window.outerWidth;
        }

        const detectedScaling = Math.max(pixelRatio, osScaling);
        
        if (detectedScaling >= 1.4) setScalingFactor(1.5); 
        else if (detectedScaling >= 1.2) setScalingFactor(1.25);
        else if (detectedScaling >= 0.8) setScalingFactor(1); 
        else setScalingFactor(0.8); 
      } catch (error) {
        console.error("Error detecting display scaling:", error);
        setScalingFactor(1); 
      }
    };

    detectScaling();

    let timeoutId;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(detectScaling, 100);
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  return scalingFactor;
};

export default useDisplayScaling;