// components/MediaAsset.jsx
import React from "react";

const isImage = (u) => /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(u || "");
const isVideo = (u) => /\.(mp4|webm|ogg|mov|m4v|m3u8)(\?.*)?$/i.test(u || "");

/**
 * Shows an image or a video URL in a way that fits the card,
 * with crossOrigin enabled so different ports don't break playback.
 */
export default function MediaAsset({ url, className = "", style = {}, autoPlay = false, controls = true }) {
  if (!url) return null;

  if (isVideo(url)) {
    return (
      <video
        src={url}
        crossOrigin="anonymous"
        playsInline
        autoPlay={autoPlay}
        controls={controls}
        muted={autoPlay}
        loop={autoPlay}
        className={`w-full h-full object-contain ${className}`}
        style={style}
        onError={(e) => {
          console.warn("video failed:", url);
          e.currentTarget.controls = true;
        }}
      />
    );
  }

  // default image
  return (
    <img
      src={url}
      crossOrigin="anonymous"
      alt=""
      className={`w-full h-full object-contain ${className}`}
      style={style}
      onError={(e) => {
        e.currentTarget.src = "https://via.placeholder.com/320x200?text=No+Media";
      }}
    />
  );
}
