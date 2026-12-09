'use client';

import { useEffect, useId, useRef } from 'react';
import type { ProjectVideoItem } from '@/lib/admin/types';
import { extractYouTubeVideoId, resolveAdminMediaUrl } from '@/lib/admin/youtube';

interface YTPlayerInstance {
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo: () => void;
  getCurrentTime: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function ProjectVideoPreview({ video }: { video: ProjectVideoItem }) {
  const containerId = useId().replace(/:/g, '-');
  const youtubeId =
    video.sourceType === 'YOUTUBE'
      ? video.youtubeVideoId || extractYouTubeVideoId(video.videoUrl)
      : null;

  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);

  // Official YouTube IFrame Player API with configurable segment looping
  useEffect(() => {
    if (video.sourceType !== 'YOUTUBE' || !youtubeId) return;

    let player: YTPlayerInstance | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const initPlayer = () => {
      if (cancelled || !window.YT?.Player) return;
      const start = Math.max(0, video.startSeconds || 0);
      const duration = video.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : null;

      player = new window.YT.Player(containerId, {
        videoId: youtubeId,
        playerVars: {
          autoplay: video.autoplay ? 1 : 0,
          mute: video.muted ? 1 : 0,
          controls: video.showControls ? 1 : 0,
          start,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            if (video.autoplay) {
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (event.data === window.YT?.PlayerState.ENDED && video.loop) {
              event.target.seekTo(start, true);
              event.target.playVideo();
            }
          },
        },
      });

      if (video.loop && duration !== null) {
        intervalId = setInterval(() => {
          if (!player || typeof player.getCurrentTime !== 'function') return;
          const current = player.getCurrentTime();
          if (current >= start + duration) {
            player.seekTo(start, true);
          }
        }, 250);
      }
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      player?.destroy();
    };
  }, [
    containerId,
    video.sourceType,
    youtubeId,
    video.autoplay,
    video.muted,
    video.loop,
    video.startSeconds,
    video.durationSeconds,
    video.showControls,
  ]);

  if (video.sourceType === 'YOUTUBE') {
    if (!youtubeId) {
      return (
        <div className="flex h-44 items-center justify-center rounded-xl border border-[#8B2635]/20 bg-[#8B2635]/5 text-xs text-[#8B2635]">
          Invalid YouTube URL
        </div>
      );
    }

    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <div id={containerId} className="h-full w-full" />
      </div>
    );
  }

  const resolvedUrl = resolveAdminMediaUrl(video.videoUrl);
  const start = Math.max(0, video.startSeconds || 0);
  const duration =
    video.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : null;

  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
      <video
        ref={htmlVideoRef}
        src={resolvedUrl}
        autoPlay={video.autoplay}
        muted={video.muted}
        loop={video.loop && duration === null}
        controls={video.showControls}
        playsInline
        onLoadedMetadata={(e) => {
          if (start > 0) {
            e.currentTarget.currentTime = start;
          }
        }}
        onTimeUpdate={(e) => {
          if (video.loop && duration !== null) {
            if (e.currentTarget.currentTime >= start + duration) {
              e.currentTarget.currentTime = start;
              if (video.autoplay) {
                void e.currentTarget.play().catch(() => undefined);
              }
            }
          }
        }}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
