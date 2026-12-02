"use client";

import { useEffect, useRef, useState } from "react";
import { mergeVoiceTranscript, type VoiceInputMode } from "@yuinx/core";
import { useThemeColors } from "@/hooks/useTheme";
import { friendlyError, webApi } from "@/lib/api";
import { Mic3DRecordIcon } from "@/components/quest/QuestModal3DSvg";

interface VoicePromptRecorderProps {
  mode: VoiceInputMode;
  existingText: string;
  questionPrompt?: string;
  disabled?: boolean;
  variant?: "docked" | "standalone" | "quest3d";
  getToken: () => Promise<string | null>;
  onApplyText: (nextValue: string) => void;
}

interface RecordedClip {
  url: string;
  base64: string;
  mimeType: string;
  durationSec: number;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read recorded audio."));
    reader.readAsDataURL(blob);
  });
}

function encodeWavFromAudioBuffer(buffer: AudioBuffer, targetRate = 16000): Blob {
  const srcRate = buffer.sampleRate || 48000;
  const channels = Math.max(1, buffer.numberOfChannels);
  const srcLen = buffer.length;
  const ratio = srcRate / targetRate;
  const outLen = Math.max(1, Math.floor(srcLen / ratio));
  const dataBytes = outLen * 2;
  const out = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(out);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataBytes, true);

  const channelArrays: Float32Array[] = [];
  for (let c = 0; c < channels; c++) {
    channelArrays.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < outLen; i++) {
    const srcIdx = Math.min(srcLen - 1, Math.floor(i * ratio));
    let sample = 0;
    for (let c = 0; c < channels; c++) {
      sample += channelArrays[c]![srcIdx] ?? 0;
    }
    sample /= channels;
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(
      offset,
      clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff,
      true,
    );
    offset += 2;
  }

  return new Blob([out], { type: "audio/wav" });
}

async function normalizeRecordedBlob(
  rawBlob: Blob,
  rawMimeType: string,
): Promise<{ blob: Blob; mimeType: string; durationSec: number }> {
  const cleanMime = rawMimeType.split(";")[0]?.trim() || "audio/webm";
  const AudioCtx =
    typeof window !== "undefined"
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      : undefined;

  if (!AudioCtx) {
    return { blob: rawBlob, mimeType: cleanMime, durationSec: 1 };
  }

  const ctx = new AudioCtx();
  try {
    const arrayBuf = await rawBlob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    if (!decoded || decoded.length === 0 || decoded.duration < 0.15) {
      throw new Error("EMPTY_AUDIO");
    }
    const wavBlob = encodeWavFromAudioBuffer(decoded, 16000);
    return {
      blob: wavBlob,
      mimeType: "audio/wav",
      durationSec: Math.max(1, Math.round(decoded.duration)),
    };
  } catch (err) {
    if (err instanceof Error && err.message === "EMPTY_AUDIO") {
      throw err;
    }
    return { blob: rawBlob, mimeType: cleanMime, durationSec: 1 };
  } finally {
    await ctx.close().catch(() => {});
  }
}

export function VoicePromptRecorder({
  mode,
  existingText,
  questionPrompt,
  disabled = false,
  variant = "docked",
  getToken,
  onApplyText,
}: VoicePromptRecorderProps) {
  const theme = useThemeColors();
  const [phase, setPhase] = useState<
    "idle" | "recording" | "recorded" | "submitting"
  >("idle");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [bars, setBars] = useState<number[]>([0.28, 0.5, 0.72, 0.45, 0.8, 0.52, 0.3]);
  const [playing, setPlaying] = useState(false);
  const [clip, setClip] = useState<RecordedClip | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const startedAtRef = useRef<number>(0);
  const discardOnStopRef = useRef(false);

  const stopTracks = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  };

  useEffect(() => {
    return () => {
      discardOnStopRef.current = true;
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
      previewAudioRef.current?.pause();
      stopTracks();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (clip?.url) URL.revokeObjectURL(clip.url);
    };
  }, [clip?.url]);

  const startRecording = async () => {
    if (disabled || phase === "recording" || phase === "submitting") return;
    setError(null);
    previewAudioRef.current?.pause();
    setPlaying(false);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ];
      const supportedType = preferredTypes.find((t) =>
        MediaRecorder.isTypeSupported(t),
      );
      const recorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);

      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardOnStopRef.current = false;
      startedAtRef.current = Date.now();
      setElapsedSec(0);

      // Live equalizer metering via AnalyserNode
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 32;
          source.connect(analyser);
          audioCtxRef.current = ctx;
          const bins = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(bins);
            const nextBars = [1, 2, 3, 4, 5, 6, 7].map((i) => {
              const v = (bins[i % bins.length] ?? 40) / 255;
              return Math.max(0.22, Math.min(1, v * 1.45));
            });
            setBars(nextBars);
            rafRef.current = requestAnimationFrame(tick);
          };
          rafRef.current = requestAnimationFrame(tick);
        }
      } catch {
        // Equalizer stays cosmetic fallback if analyser is unavailable
      }

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const wasDiscarded = discardOnStopRef.current;
        const mimeType = recorder.mimeType || supportedType || "audio/webm";
        const rawBlob = new Blob(chunksRef.current, { type: mimeType });
        const wallDurationSec = Math.max(
          1,
          Math.round((Date.now() - startedAtRef.current) / 1000),
        );
        stopTracks();

        if (wasDiscarded || rawBlob.size < 256) {
          if (!wasDiscarded) {
            setError("No audio captured. Please speak clearly and try again.");
          }
          setPhase("idle");
          return;
        }

        try {
          const normalized = await normalizeRecordedBlob(rawBlob, mimeType);
          const base64 = await blobToBase64(normalized.blob);
          if (!base64 || base64.length < 128) {
            setError("Recorded audio was empty. Please try again.");
            setPhase("idle");
            return;
          }
          const url = URL.createObjectURL(normalized.blob);
          setClip((prev) => {
            if (prev?.url) URL.revokeObjectURL(prev.url);
            return {
              url,
              base64,
              mimeType: normalized.mimeType,
              durationSec: Math.max(normalized.durationSec, wallDurationSec),
            };
          });
          setPhase("recorded");
        } catch (err) {
          setError(
            err instanceof Error && err.message === "EMPTY_AUDIO"
              ? "Recording was too short or silent. Check your microphone and try again."
              : "Could not keep recorded audio. Please try again.",
          );
          setPhase("idle");
        }
      };

      recorder.start();
      setPhase("recording");
      timerRef.current = setInterval(() => {
        setElapsedSec(
          Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
        );
      }, 300);
    } catch {
      stopTracks();
      setError("Microphone access is required to record voice input.");
      setPhase("idle");
    }
  };

  const stopAndKeepRecording = () => {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      discardOnStopRef.current = false;
      recorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    discardOnStopRef.current = true;
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    } else {
      stopTracks();
      setPhase("idle");
    }
  };

  const discardClip = () => {
    previewAudioRef.current?.pause();
    setPlaying(false);
    setClip((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    setPhase("idle");
    setError(null);
  };

  const togglePlayPreview = () => {
    if (!clip) return;
    if (!previewAudioRef.current || previewAudioRef.current.src !== clip.url) {
      previewAudioRef.current?.pause();
      const audio = new Audio(clip.url);
      audio.onended = () => setPlaying(false);
      previewAudioRef.current = audio;
    }
    if (playing) {
      previewAudioRef.current.pause();
      setPlaying(false);
    } else {
      void previewAudioRef.current.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
    }
  };

  const submitVoiceClip = async () => {
    if (!clip || phase === "submitting") return;
    previewAudioRef.current?.pause();
    setPlaying(false);
    setPhase("submitting");
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Please sign in again to process voice input.");
      const res = await webApi.audio.voiceInput(
        {
          base64: clip.base64,
          mimeType: clip.mimeType,
          mode,
          questionPrompt,
          existingText,
        },
        token,
      );
      const nextText = res.refinedText?.trim() || res.rawTranscript?.trim();
      if (!nextText) {
        setError("No speech detected in the recording. Try again.");
        setPhase("recorded");
        return;
      }
      onApplyText(mergeVoiceTranscript(existingText, nextText));
      discardClip();
    } catch (err) {
      setError(friendlyError(err, "Could not process voice input. Please try again."));
      setPhase("recorded");
    }
  };

  const dockedStyle =
    variant === "docked"
      ? {
          borderTop: `1px solid ${theme.border}`,
          padding: "9px 12px",
          background: `${theme.surface}AA`,
        }
      : variant === "quest3d"
        ? { marginTop: 6 }
        : { marginTop: 8 };

  const isQuest3d = variant === "quest3d";

  return (
    <div style={dockedStyle}>
      {phase === "idle" &&
        (isQuest3d ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
            <span style={{ fontSize: 12, color: "#3E5054", fontWeight: 500 }}>
              Speak naturally — audio is kept &amp; AI-polished on submit
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => void startRecording()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: 9999,
                border: "none",
                borderTop: "1px solid rgba(255, 255, 255, 0.6)",
                background:
                  "linear-gradient(180deg, #559CA8 0%, #2B6E7A 55%, #17464F 100%)",
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.55 : 1,
                boxShadow: "0 5px 12px rgba(23, 70, 79, 0.35)",
              }}
            >
              <Mic3DRecordIcon isRecording={false} size={18} />
              <span>Record Voice</span>
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 11.5, color: theme.textMuted, fontWeight: 500 }}>
              Speak naturally — audio is kept &amp; AI-polished on submit
            </span>

            <button
              type="button"
              disabled={disabled}
              onClick={() => void startRecording()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 14px 7px 9px",
                borderRadius: 999,
                border: "none",
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.primary})`,
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 800,
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.55 : 1,
                boxShadow: `0 6px 16px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.35)`,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.22)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none">
                  <rect
                    x="9"
                    y="2"
                    width="6"
                    height="12"
                    rx="3"
                    stroke="#FFFFFF"
                    strokeWidth="2.3"
                  />
                  <path
                    d="M5 10a7 7 0 0 0 14 0M12 17v5M8.5 22h7"
                    stroke="#FFFFFF"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>Record Voice</span>
            </button>
          </div>
        ))}

      {phase === "recording" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "8px 12px",
            borderRadius: 14,
            border: `1px solid ${theme.danger}66`,
            background: `linear-gradient(90deg, ${theme.danger}1F, ${theme.primary}12)`,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                background: theme.danger,
                boxShadow: `0 0 12px ${theme.danger}`,
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 800,
                fontVariantNumeric: "tabular-nums",
                color: theme.text,
              }}
            >
              {formatTimer(elapsedSec)}
            </span>

            {/* Live audio equalizer */}
            <div
              aria-hidden="true"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 3,
                height: 22,
                paddingLeft: 4,
              }}
            >
              {bars.map((level, idx) => (
                <span
                  key={idx}
                  style={{
                    width: 3,
                    height: Math.round(6 + level * 16),
                    borderRadius: 2,
                    background: `linear-gradient(180deg, #F87171, ${theme.primary})`,
                    transition: "height 80ms ease",
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={cancelRecording}
              style={{
                padding: "6px 11px",
                borderRadius: 10,
                border: `1px solid ${theme.border}`,
                background: theme.surface,
                color: theme.textSecondary,
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={stopAndKeepRecording}
              style={{
                padding: "6px 13px",
                borderRadius: 10,
                border: "none",
                background: `linear-gradient(135deg, #EF4444, #DC2626)`,
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 6px 14px rgba(239,68,68,0.38)",
              }}
            >
              ■ Stop &amp; Keep
            </button>
          </div>
        </div>
      )}

      {(phase === "recorded" || phase === "submitting") && clip && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "8px 12px",
            borderRadius: 14,
            border: `1px solid ${theme.primary}55`,
            background: `linear-gradient(90deg, ${theme.primary}16, ${theme.surfaceAlt})`,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <button
              type="button"
              disabled={phase === "submitting"}
              onClick={togglePlayPreview}
              aria-label={playing ? "Pause preview" : "Play recording"}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                border: "none",
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.primary})`,
                color: "#FFFFFF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: phase === "submitting" ? "not-allowed" : "pointer",
                flexShrink: 0,
                boxShadow: `0 4px 12px ${theme.primary}44`,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 900 }}>
                {playing ? "❚❚" : "▶"}
              </span>
            </button>

            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: theme.text }}>
                Kept Audio · {formatTimer(clip.durationSec)}
              </div>
              <div style={{ fontSize: 11, color: theme.textMuted }}>
                {phase === "submitting"
                  ? "Transcribing & crafting clean prompt…"
                  : "Ready to submit to input"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              disabled={phase === "submitting"}
              onClick={() => {
                discardClip();
                void startRecording();
              }}
              title="Re-record"
              style={{
                padding: "6px 10px",
                borderRadius: 10,
                border: `1px solid ${theme.border}`,
                background: theme.surface,
                color: theme.textSecondary,
                fontSize: 11.5,
                fontWeight: 700,
                cursor: phase === "submitting" ? "not-allowed" : "pointer",
              }}
            >
              Re-record
            </button>
            <button
              type="button"
              disabled={phase === "submitting"}
              onClick={discardClip}
              title="Delete audio"
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                border: `1px solid ${theme.border}`,
                background: "transparent",
                color: theme.textMuted,
                fontSize: 12,
                fontWeight: 800,
                cursor: phase === "submitting" ? "not-allowed" : "pointer",
              }}
            >
              ✕
            </button>
            <button
              type="button"
              disabled={phase === "submitting"}
              onClick={() => void submitVoiceClip()}
              style={{
                padding: "7px 14px",
                borderRadius: 11,
                border: "none",
                background: `linear-gradient(135deg, #22C55E, ${theme.primary})`,
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 900,
                cursor: phase === "submitting" ? "not-allowed" : "pointer",
                opacity: phase === "submitting" ? 0.72 : 1,
                boxShadow: `0 6px 16px ${theme.primary}44`,
              }}
            >
              {phase === "submitting" ? "Polishing…" : "Polish & Submit ✨"}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div style={{ marginTop: 6, fontSize: 11.5, color: theme.danger, fontWeight: 600 }}>
          {error}
        </div>
      )}
    </div>
  );
}
