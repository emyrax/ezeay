import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
} from "expo-audio";
import { File } from "expo-file-system";
import { mergeVoiceTranscript, type VoiceInputMode } from "@yuinx/core";
import { safeFont } from "../constants/themes";
import { useThemeColors } from "../hooks/useTheme";
import { api, friendlyError } from "../lib/api";

interface VoicePromptRecorderProps {
  mode: VoiceInputMode;
  existingText: string;
  questionPrompt?: string;
  disabled?: boolean;
  variant?: "docked" | "standalone";
  getToken: () => Promise<string | null>;
  onApplyText: (nextValue: string) => void;
}

interface KeptClip {
  uri: string;
  durationSec: number;
  mimeType: string;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

async function uriToBase64(uri: string): Promise<string> {
  if (Platform.OS === "web") {
    const res = await fetch(uri);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        const idx = result.indexOf(",");
        resolve(idx >= 0 ? result.slice(idx + 1) : result);
      };
      reader.onerror = () => reject(new Error("Could not read recording."));
      reader.readAsDataURL(blob);
    });
  }
  return new File(uri).base64();
}

export default function VoicePromptRecorder({
  mode,
  existingText,
  questionPrompt,
  disabled = false,
  variant = "docked",
  getToken,
  onApplyText,
}: VoicePromptRecorderProps) {
  const theme = useThemeColors();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const player = useAudioPlayer();
  const playerStatus = useAudioPlayerStatus(player);
  const pulseAnim = useRef(new Animated.Value(0)).current;

  const [phase, setPhase] = useState<
    "idle" | "recording" | "recorded" | "submitting"
  >("idle");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [clip, setClip] = useState<KeptClip | null>(null);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase !== "recording") return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 420,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 420,
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [phase, pulseAnim]);

  useEffect(() => {
    return () => {
      clearTimer();
      try {
        player.pause();
      } catch {
        // ignore
      }
    };
  }, [clearTimer, player]);

  const startRecording = useCallback(async () => {
    if (disabled || phase === "recording" || phase === "submitting") return;
    setError(null);
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        setError("Microphone permission is needed to record voice.");
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        shouldPlayInBackground: false,
        allowsBackgroundRecording: false,
      });

      startedAtRef.current = Date.now();
      setElapsedSec(0);
      await recorder.prepareToRecordAsync();
      recorder.record();
      setPhase("recording");

      clearTimer();
      timerRef.current = setInterval(() => {
        setElapsedSec(
          Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
        );
      }, 400);
    } catch (err) {
      clearTimer();
      setError(
        friendlyError(err, "Could not start recording. Check mic permissions."),
      );
      setPhase("idle");
    }
  }, [clearTimer, disabled, phase, recorder]);

  const stopAndKeep = useCallback(async () => {
    clearTimer();
    try {
      await recorder.stop();
    } catch {
      // ignore
    }
    const status = recorder.getStatus();
    setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      allowsBackgroundRecording: false,
    }).catch(() => {});

    if (!status.url) {
      setError("No recording captured. Please try again.");
      setPhase("idle");
      return;
    }

    const durationSec = Math.max(
      1,
      Math.round(
        (status.durationMillis ?? Date.now() - startedAtRef.current) / 1000,
      ),
    );
    setClip({
      uri: status.url,
      durationSec,
      mimeType: Platform.OS === "web" ? "audio/webm" : "audio/mp4",
    });
    setPhase("recorded");
  }, [clearTimer, recorder]);

  const cancelRecording = useCallback(async () => {
    clearTimer();
    try {
      await recorder.stop();
    } catch {
      // ignore
    }
    setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      allowsBackgroundRecording: false,
    }).catch(() => {});
    setPhase("idle");
  }, [clearTimer, recorder]);

  const discardClip = useCallback(() => {
    try {
      player.pause();
    } catch {
      // ignore
    }
    setClip(null);
    setPhase("idle");
    setError(null);
  }, [player]);

  const togglePreviewPlay = useCallback(() => {
    if (!clip) return;
    try {
      if (playerStatus.playing) {
        player.pause();
      } else {
        player.replace({ uri: clip.uri });
        player.play();
      }
    } catch {
      // ignore playback preview issues
    }
  }, [clip, player, playerStatus.playing]);

  const submitVoice = useCallback(async () => {
    if (!clip || phase === "submitting") return;
    setPhase("submitting");
    setError(null);
    try {
      const base64 = await uriToBase64(clip.uri);
      if (!base64 || base64.length < 128) {
        setError("Recorded audio was empty. Please record again.");
        setPhase("recorded");
        return;
      }
      const cleanMime = clip.mimeType.split(";")[0]?.trim() || "audio/mp4";
      const res = await api.audio.voiceInput(
        {
          base64,
          mimeType: cleanMime,
          mode,
          questionPrompt,
          existingText,
        },
        getToken,
      );
      const nextText = res.refinedText?.trim() || res.rawTranscript?.trim();
      if (!nextText) {
        setError("No speech detected in the recording.");
        setPhase("recorded");
        return;
      }
      onApplyText(mergeVoiceTranscript(existingText, nextText));
      discardClip();
    } catch (err) {
      setError(
        friendlyError(err, "Could not process voice input. Please try again."),
      );
      setPhase("recorded");
    }
  }, [
    clip,
    discardClip,
    existingText,
    getToken,
    mode,
    onApplyText,
    phase,
    questionPrompt,
  ]);

  return (
    <View
      style={[
        variant === "docked" ? styles.dockedWrap : styles.standaloneWrap,
        variant === "docked" && {
          borderTopColor: theme.border,
          backgroundColor: `${theme.surface}AA`,
        },
      ]}
    >
      {phase === "idle" ? (
        <View style={styles.idleRow}>
          <Text style={[styles.hintText, { color: theme.textMuted }]}>
            Speak naturally — kept &amp; AI-polished
          </Text>
          <TouchableOpacity
            disabled={disabled}
            onPress={() => void startRecording()}
            accessibilityRole="button"
            accessibilityLabel="Record voice input"
          >
            <LinearGradient
              colors={[theme.accent, theme.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.micOrbBtn, { opacity: disabled ? 0.55 : 1 }]}
            >
              <Ionicons name="mic" size={14} color="#FFFFFF" />
              <Text style={styles.micOrbText}>Record Voice</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : null}

      {phase === "recording" ? (
        <View
          style={[
            styles.recBar,
            {
              backgroundColor: `${theme.danger}18`,
              borderColor: `${theme.danger}55`,
            },
          ]}
        >
          <View style={styles.recLeft}>
            <View style={[styles.recDot, { backgroundColor: theme.danger }]} />
            <Text style={[styles.recLabel, { color: theme.text }]}>
              {formatTimer(elapsedSec)}
            </Text>
            <View style={styles.eqRow}>
              {[10, 18, 13, 20, 14].map((maxH, idx) => (
                <Animated.View
                  key={idx}
                  style={{
                    width: 3,
                    borderRadius: 2,
                    backgroundColor: idx % 2 === 0 ? theme.danger : theme.primary,
                    height: pulseAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [idx % 2 === 0 ? 6 : maxH, idx % 2 === 0 ? maxH : 6],
                    }),
                  }}
                />
              ))}
            </View>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => void cancelRecording()}
              style={[
                styles.smallBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.smallBtnText, { color: theme.textSecondary }]}>
                Discard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => void stopAndKeep()}
              style={[
                styles.smallBtn,
                { backgroundColor: theme.danger, borderColor: theme.danger },
              ]}
            >
              <Text style={[styles.smallBtnText, { color: "#FFFFFF" }]}>
                ■ Stop &amp; Keep
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {(phase === "recorded" || phase === "submitting") && clip ? (
        <View
          style={[
            styles.keptCard,
            {
              backgroundColor: theme.surfaceAlt,
              borderColor: `${theme.primary}55`,
            },
          ]}
        >
          <View style={styles.keptTop}>
            <TouchableOpacity
              onPress={togglePreviewPlay}
              disabled={phase === "submitting"}
              style={[styles.playBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons
                name={playerStatus.playing ? "pause" : "play"}
                size={14}
                color="#FFFFFF"
              />
            </TouchableOpacity>
            <View style={styles.keptMeta}>
              <Text style={[styles.keptTitle, { color: theme.text }]}>
                Kept Audio · {formatTimer(clip.durationSec)}
              </Text>
              <Text style={[styles.keptSub, { color: theme.textMuted }]}>
                {phase === "submitting"
                  ? "Transcribing & polishing with AI…"
                  : "Tap Polish & Submit to fill input"}
              </Text>
            </View>
            <TouchableOpacity
              disabled={phase === "submitting"}
              onPress={discardClip}
              style={[
                styles.iconDiscardBtn,
                { borderColor: theme.border, backgroundColor: theme.surface },
              ]}
            >
              <Ionicons name="close" size={14} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => void submitVoice()}
            disabled={phase === "submitting"}
            style={{ width: "100%" }}
          >
            <LinearGradient
              colors={["#22C55E", theme.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.submitBtn, { opacity: phase === "submitting" ? 0.72 : 1 }]}
            >
              {phase === "submitting" ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="sparkles" size={13} color="#FFFFFF" />
              )}
              <Text style={styles.submitBtnText}>
                {phase === "submitting" ? "Polishing…" : "Polish & Submit"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : null}

      {error ? (
        <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dockedWrap: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 6,
  },
  standaloneWrap: {
    marginTop: 8,
    gap: 6,
  },
  idleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
  },
  micOrbBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  micOrbText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  hintText: {
    fontSize: 11,
    fontFamily: safeFont,
    flex: 1,
  },
  recBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  recLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  recDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  recLabel: {
    fontSize: 12,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  eqRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 20,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  smallBtnText: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: safeFont,
  },
  keptCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  keptTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  keptMeta: {
    flex: 1,
  },
  keptTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  keptSub: {
    fontSize: 11,
    fontFamily: safeFont,
    marginTop: 1,
  },
  iconDiscardBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "900",
    fontFamily: safeFont,
  },
  errorText: {
    fontSize: 11.5,
    fontFamily: safeFont,
  },
});
