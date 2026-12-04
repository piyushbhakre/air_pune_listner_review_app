"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Hls from "hls.js";
import type { RadioPlaybackStatus } from "./LiveRadioCardModel";

const SILENCE_RMS_THRESHOLD = 0.0015;
const SILENCE_SAMPLE_INTERVAL_MS = 350;
const SILENCE_TICKS_REQUIRED = 10; // ~3.5 seconds of continuous dead air
const MAX_NETWORK_RETRIES = 2;

function toProxiedStreamUrl(streamUrl: string): string {
  return `/api/radio-stream?url=${encodeURIComponent(streamUrl)}`;
}

async function checkStreamAvailable(
  streamUrl: string,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const res = await fetch(
      `/api/radio-stream?check=1&url=${encodeURIComponent(streamUrl)}`,
      { cache: "no-store", signal }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { airing?: boolean };
    return Boolean(data.airing);
  } catch {
    return false;
  }
}

export function useLiveRadioCard(
  streamUrl: string,
  onAiringChange?: (isAiring: boolean) => void
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const onAiringChangeRef = useRef(onAiringChange);

  const volumeRef = useRef(0.85);
  const mutedRef = useRef(false);

  const [status, setStatus] = useState<RadioPlaybackStatus>("idle");
  const [isStreamOnline, setIsStreamOnline] = useState<boolean | null>(null);
  const [isNoAudio, setIsNoAudio] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onAiringChangeRef.current = onAiringChange;
  }, [onAiringChange]);

  const notifyAiringState = (airing: boolean) => {
    onAiringChangeRef.current?.(airing);
  };

  const destroyHls = () => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
  };

  const ensureAudioAnalyser = async (audio: HTMLAudioElement) => {
    if (typeof window === "undefined") return;

    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      const gain = ctx.createGain();
      gain.gain.value = mutedRef.current ? 0 : volumeRef.current;

      // Measure raw broadcast signal before user volume/mute gain
      source.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);

      audio.volume = 1;
      audio.muted = false;

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      gainNodeRef.current = gain;
    }

    if (audioCtxRef.current.state === "suspended") {
      await audioCtxRef.current.resume();
    }
  };

  // Pre-check stream availability cleanly via same-origin proxy (no CORS / 404 console errors)
  useEffect(() => {
    if (!streamUrl) return;

    const controller = new AbortController();

    checkStreamAvailable(streamUrl, controller.signal).then((online) => {
      if (controller.signal.aborted) return;
      setIsStreamOnline(online);
      notifyAiringState(online);
      if (!online) {
        setStatus("error");
      }
    });

    return () => {
      controller.abort();
    };
  }, [streamUrl]);

  // Attach native audio listeners & cleanup HLS on stream change / unmount
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioCtxRef.current) {
      audio.volume = volumeRef.current;
      audio.muted = mutedRef.current;
    }

    const onPlaying = () => {
      setStatus("playing");
      setError(null);
    };
    const onWaiting = () => {
      if (!audio.paused) {
        setStatus("loading");
      }
    };
    const onPause = () => {
      setStatus((prev) => (prev === "error" || prev === "idle" ? prev : "paused"));
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("pause", onPause);
      audio.pause();
      audio.removeAttribute("src");
      destroyHls();
    };
  }, [streamUrl]);

  // Monitor live audio waveform for silence ("Not Airing") while playing
  useEffect(() => {
    if (status !== "playing") return;

    const analyser = analyserRef.current;
    if (!analyser) return;

    const sampleBuffer = new Float32Array(analyser.fftSize);
    let silentTicks = 0;

    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio || audio.paused) return;

      analyser.getFloatTimeDomainData(sampleBuffer);

      let sumSquares = 0;
      for (let i = 0; i < sampleBuffer.length; i++) {
        const sample = sampleBuffer[i];
        sumSquares += sample * sample;
      }
      const rms = Math.sqrt(sumSquares / sampleBuffer.length);

      if (rms < SILENCE_RMS_THRESHOLD) {
        silentTicks += 1;
        if (silentTicks >= SILENCE_TICKS_REQUIRED) {
          setIsNoAudio(true);
          notifyAiringState(false);
        }
      } else {
        silentTicks = 0;
        setIsNoAudio(false);
        notifyAiringState(true);
      }
    }, SILENCE_SAMPLE_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [status]);

  // Close AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
        analyserRef.current = null;
        gainNodeRef.current = null;
      }
    };
  }, []);

  const attachAndPlayStream = async (audio: HTMLAudioElement) => {
    const proxiedUrl = toProxiedStreamUrl(streamUrl);

    if (Hls.isSupported()) {
      if (!hlsRef.current) {
        let networkRetries = 0;
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });

        hls.loadSource(proxiedUrl);
        hls.attachMedia(audio);

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (!data.fatal) return;

          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              networkRetries += 1;
              if (networkRetries <= MAX_NETWORK_RETRIES) {
                hls.startLoad();
              } else {
                setStatus("error");
                setIsStreamOnline(false);
                notifyAiringState(false);
                setError("Channel stream is currently not airing.");
                hls.stopLoad();
                destroyHls();
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              setStatus("error");
              setIsStreamOnline(false);
              notifyAiringState(false);
              setError("Channel stream is currently not airing.");
              destroyHls();
              break;
          }
        });

        hlsRef.current = hls;
      } else {
        hlsRef.current.startLoad();
      }
    } else if (audio.canPlayType("application/vnd.apple.mpegurl")) {
      audio.src = proxiedUrl;
    }

    await ensureAudioAnalyser(audio);
    await audio.play();
    setStatus("playing");
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!Hls.isSupported() && !audio.canPlayType("application/vnd.apple.mpegurl")) {
      setStatus("error");
      setIsStreamOnline(false);
      notifyAiringState(false);
      setError("HLS radio streaming is not supported in this browser.");
      return;
    }

    if (status === "playing" || status === "loading") {
      audio.pause();
      hlsRef.current?.stopLoad();
      setStatus("paused");
      setIsNoAudio(false);
      notifyAiringState(true);
      return;
    }

    setError(null);
    setIsNoAudio(false);
    setStatus("loading");

    // Verify stream is online (especially if previously offline / 404)
    const online = await checkStreamAvailable(streamUrl);
    setIsStreamOnline(online);
    notifyAiringState(online);

    if (!online) {
      setStatus("error");
      setError("This channel is currently not airing (live stream unavailable).");
      return;
    }

    try {
      await attachAndPlayStream(audio);
    } catch {
      setStatus("paused");
      setError("Playback blocked by browser. Tap Play again to start audio.");
    }
  };

  const handleVolumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextVolume = parseFloat(e.target.value);
    const muted = nextVolume === 0;
    volumeRef.current = nextVolume;
    mutedRef.current = muted;
    setVolume(nextVolume);
    setIsMuted(muted);

    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = muted ? 0 : nextVolume;
    } else if (audioRef.current) {
      audioRef.current.volume = nextVolume;
      audioRef.current.muted = muted;
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    mutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = nextMuted ? 0 : volumeRef.current;
    } else if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  const isNotAiring =
    isStreamOnline === false ||
    (status === "playing" && isNoAudio) ||
    status === "error";

  return {
    audioRef,
    status,
    isCheckingStream: isStreamOnline === null && status === "idle",
    isPlaying: status === "playing",
    isLoading: status === "loading",
    isNotAiring,
    volume,
    isMuted,
    error,
    togglePlay,
    handleVolumeChange,
    toggleMute,
  };
}
