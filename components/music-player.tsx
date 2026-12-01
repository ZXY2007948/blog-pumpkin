"use client";

import { useEffect, useRef, useState } from "react";
import {
  MusicIcon,
  MuteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  VolumeIcon,
} from "@/components/ui/icons";
import { MUSIC_TRACKS } from "@/lib/music";
import { cn, formatDuration } from "@/lib/utils";

/**
 * 霜玻璃音乐播放卡。
 * 功能：播放 / 暂停、上一首 / 下一首、进度拖动、音量、歌单点选。
 * 歌单配置：lib/music.ts；音频文件：public/audio/。
 */
export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const wantPlayRef = useRef(false);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");

  const track = MUSIC_TRACKS[index];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    setCurrentTime(0);
    setDuration(0);
    audio.load();

    if (wantPlayRef.current) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setError("浏览器阻止了自动播放，点一下播放键即可。");
        });
    }
    // 只在切歌时重新载入；音量由单独 effect 处理。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  async function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      wantPlayRef.current = true;
      try {
        await audio.play();
        setIsPlaying(true);
        setError("");
      } catch {
        setIsPlaying(false);
        setError("音频加载失败，请检查 public/audio 下的文件。");
      }
    } else {
      wantPlayRef.current = false;
      audio.pause();
      setIsPlaying(false);
    }
  }

  function changeTrack(nextIndex: number, forcePlay = false) {
    const shouldPlay = forcePlay || isPlaying;
    wantPlayRef.current = shouldPlay;
    setIndex((nextIndex + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  }

  function handleNext() {
    changeTrack(index + 1);
  }

  function handlePrev() {
    // 播放超过 3 秒时，第一次点上一首回到开头，符合常见播放器习惯。
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    changeTrack(index - 1);
  }

  function handleEnded() {
    wantPlayRef.current = true;
    setIndex((current) => (current + 1) % MUSIC_TRACKS.length);
  }

  function handleSeek(value: number) {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(duration)) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }

  function handleVolume(value: number) {
    const next = Math.min(1, Math.max(0, value));
    setVolume(next);
    if (next > 0) setMuted(false);
  }

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const displayVolume = muted ? 0 : volume;

  return (
    <section className="glass-card panel-atmosphere relative flex h-full w-full flex-col p-6 sm:p-7" aria-labelledby="music-card-title">
      <div className="flex items-center justify-between">
        <div>
          <p className="eyebrow eyebrow-dot">Music share</p>
          <h3
            id="music-card-title"
            className="mt-2 text-base font-semibold tracking-tight text-[color:var(--text)]"
          >
            音乐分享
          </h3>
        </div>
        <span className="flex items-center gap-1.5 text-[10px] text-muted">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isPlaying
                ? "animate-soft-pulse bg-cyan-400 shadow-[0_0_8px_rgba(94,230,221,0.9)]"
                : "bg-steel-500",
            )}
          />
          {isPlaying ? "Playing" : "Paused"}
        </span>
      </div>

      <div className="mt-5 flex items-start gap-4">
        <div
          className={cn(
            "music-cover flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-2xl sm:h-[104px] sm:w-[104px]",
            isPlaying && "is-playing",
          )}
          aria-hidden="true"
        >
          <MusicIcon className="relative z-10 h-8 w-8 text-ice-100/80" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold tracking-tight text-[color:var(--text)]">
            {track.title}
          </p>
          <p className="mt-1 truncate text-[11px] text-muted">{track.artist}</p>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            Track {String(index + 1).padStart(2, "0")} /{" "}
            {String(MUSIC_TRACKS.length).padStart(2, "0")}
          </p>
          {error && <p className="mt-1.5 text-[10px] leading-4 text-cyan-300">{error}</p>}
        </div>
      </div>

      <div className="mt-5">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => handleSeek(Number(event.target.value))}
          className="music-range"
          aria-label="播放进度"
          disabled={!duration}
          style={{
            background: `linear-gradient(to right, #8fdcfa ${progressPercent}%, var(--border-strong) ${progressPercent}%)`,
          }}
        />
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted">
          <span>{formatDuration(currentTime)}</span>
          <span>{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            className="icon-btn h-9 w-9 border-transparent bg-transparent"
            aria-label="上一首"
          >
            <PrevIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-ice-200 to-cyan-300 text-night-950 shadow-glow transition-transform duration-200 hover:scale-105 active:scale-95"
            aria-label={isPlaying ? "暂停" : "播放"}
          >
            {isPlaying ? (
              <PauseIcon className="h-[18px] w-[18px]" />
            ) : (
              <PlayIcon className="ml-0.5 h-[18px] w-[18px]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="icon-btn h-9 w-9 border-transparent bg-transparent"
            aria-label="下一首"
          >
            <NextIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex w-[105px] items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((value) => !value)}
            aria-label={muted ? "取消静音" : "静音"}
            className="text-muted transition-colors hover:text-ice-300"
          >
            {displayVolume === 0 ? (
              <MuteIcon className="h-4 w-4" />
            ) : (
              <VolumeIcon className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={displayVolume}
            onChange={(event) => handleVolume(Number(event.target.value))}
            className="music-range"
            aria-label="音量"
            style={{
              background: `linear-gradient(to right, #8fdcfa ${displayVolume * 100}%, var(--border-strong) ${displayVolume * 100}%)`,
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[color:var(--border)] pt-3">
        {MUSIC_TRACKS.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            onClick={() => changeTrack(itemIndex, true)}
            className={cn("tag-pill", itemIndex === index && "tag-pill--active")}
            aria-label={`播放 ${item.title}`}
          >
            <MusicIcon className="h-3 w-3" />
            {item.title}
          </button>
        ))}
      </div>

      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        src={track.src}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration;
          setDuration(Number.isFinite(value) ? value : 0);
        }}
        onDurationChange={(event) => {
          const value = event.currentTarget.duration;
          setDuration(Number.isFinite(value) ? value : 0);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onError={() => {
          setIsPlaying(false);
          setError("音频加载失败，请检查 public/audio 下的文件。");
        }}
      >
        你的浏览器不支持音频播放。
      </audio>
    </section>
  );
}
