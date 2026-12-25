"use client";
// Shows a small picture first. YouTube's own player loads only after a tap,
// so the page stays fast on slow internet.
import { useState } from "react";
import { Icon } from "./Icon";

export function YouTubePlayer({
  youtubeId,
  title,
  playLabel,
}: {
  youtubeId: string;
  title: string;
  playLabel: string;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="video-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button type="button" className="video-frame video-poster" onClick={() => setPlaying(true)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small YouTube thumbnail, no optimisation needed */}
      <img
        src={`https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`}
        alt=""
        loading="lazy"
        width={320}
        height={180}
      />
      <span className="video-play">
        <Icon name="play" size={40} />
        <span>{playLabel}</span>
      </span>
    </button>
  );
}
