import React, { useState, useEffect, useCallback, useMemo } from "react";

// Zoom detection and management utilities
const useDisplayScaling = () => {
  const [scalingFactor, setScalingFactor] = useState(1);

  useEffect(() => {
    const detectScaling = () => {
      // Method 1: Use devicePixelRatio (most reliable for browser zoom)
      const pixelRatio = window.devicePixelRatio;

      // Method 2: Compare window dimensions (for OS-level scaling)
      let osScaling = 1;
      if (window.screen.width && window.outerWidth) {
        osScaling = window.screen.width / window.outerWidth;
      }

      // Use the larger of the two values
      const detectedScaling = Math.max(pixelRatio, osScaling);

      // Normalize to common scaling factors (100%, 125%, 150%, etc.)
      if (detectedScaling >= 1.4) setScalingFactor(1.5); // 150%
      else if (detectedScaling >= 1.2) setScalingFactor(1.25); // 125%
      else setScalingFactor(1); // 100%
    };

    detectScaling();
    window.addEventListener("resize", detectScaling);

    return () => window.removeEventListener("resize", detectScaling);
  }, []);

  return scalingFactor;
};

const ScalingDemo = () => {
  const scalingFactor = useDisplayScaling();
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Adjust UI based on scaling factor
  const getScaledStyles = () => {
    const baseSize = 16; // Base font size in pixels

    return {
      container: {
        padding: `${20 / scalingFactor}px`,
        margin: "0 auto",
        maxWidth: "1200px",
      },
      heading: {
        fontSize: `${24 / scalingFactor}px`,
        marginBottom: `${16 / scalingFactor}px`,
      },
      text: {
        fontSize: `${16 / scalingFactor}px`,
        lineHeight: 1.5,
      },
      card: {
        padding: `${16 / scalingFactor}px`,
        margin: `${8 / scalingFactor}px`,
        border: "1px solid #ddd",
        borderRadius: `${8 / scalingFactor}px`,
      },
      button: {
        padding: `${8 / scalingFactor}px ${16 / scalingFactor}px`,
        fontSize: `${14 / scalingFactor}px`,
        borderRadius: `${4 / scalingFactor}px`,
      },
    };
  };

  const styles = getScaledStyles();

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Display Scaling Management</h1>
      <p style={styles.text}>
        Current scaling factor: {scalingFactor} ({scalingFactor * 100}%)
        <br />
        Window size: {windowSize.width} × {windowSize.height}px
        <br />
        Device pixel ratio: {window.devicePixelRatio}
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          margin: `${16 / scalingFactor}px 0`,
        }}
      >
        <div style={styles.card}>
          <h3>Card 1</h3>
          <p>
            This is a sample card that maintains proportions across different
            scaling settings.
          </p>
          <button style={styles.button}>Action</button>
        </div>
        <div style={styles.card}>
          <h3>Card 2</h3>
          <p>
            Another card demonstrating consistent UI elements regardless of
            display scaling.
          </p>
          <button style={styles.button}>Action</button>
        </div>
        <div style={styles.card}>
          <h3>Card 3</h3>
          <p>
            All elements adjust their size based on the detected scaling factor.
          </p>
          <button style={styles.button}>Action</button>
        </div>
      </div>

      <div style={{ marginTop: `${24 / scalingFactor}px` }}>
        <h2>How it works:</h2>
        <ul style={styles.text}>
          <li>Detects OS-level display scaling (100%, 125%, 150%, etc.)</li>
          <li>
            Adjusts all measurements proportionally to maintain consistent
            appearance
          </li>
          <li>Uses JavaScript-based styling to counteract scaling effects</li>
          <li>
            Similar approach to how YouTube and other scaling-resistant websites
            work
          </li>
        </ul>
      </div>
    </div>
  );
};

// Implementation for your specific component
const ScalingAwareComponent = ({ children }) => {
  const scalingFactor = useDisplayScaling();

  return (
    <div
      style={{
        transform: `scale(${1 / scalingFactor})`,
        transformOrigin: "top left",
        width: `${100 * scalingFactor}%`,
        height: `${100 * scalingFactor}%`,
      }}
    >
      {children}
    </div>
  );
};

const YourComponentWithScaling = () => {
  return (
    <ScalingAwareComponent>
      {/* Your existing component JSX goes here */}
      <div>
        <h1>Your Content</h1>
        <p>
          This content will appear consistent across different scaling settings.
        </p>
      </div>
    </ScalingAwareComponent>
  );
};

export default ScalingDemo;
