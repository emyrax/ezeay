import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Defs, LinearGradient as SvgLinearGradient, Path, Rect, Stop } from "react-native-svg";
import type {
  MixedQuizAnswer,
  MixedQuizGradeResult,
  MixedQuizQuestion,
} from "@yuinx/core";
import { safeFont } from "../../constants/themes";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";
import { api, friendlyError } from "../../lib/api";
import MascotAnimation from "../MascotAnimation";
import VoicePromptRecorder from "../VoicePromptRecorder";

interface ChapterKnowledgeQuizModalProps {
  visible: boolean;
  courseId: string;
  chapterIndex: number;
  subtopicIndex: number;
  chapterTitle: string;
  getToken: () => Promise<string | null>;
  onClose: () => void;
  onQuizPassed?: (grade: MixedQuizGradeResult) => void;
}

const TYPE_LABEL: Record<MixedQuizQuestion["type"], string> = {
  multiple_choice: "Multiple Choice",
  multi_select: "Select All That Apply",
  subjective: "Written Answer (AI Validated)",
};

export default function ChapterKnowledgeQuizModal({
  visible,
  courseId,
  chapterIndex,
  subtopicIndex,
  chapterTitle,
  getToken,
  onClose,
  onQuizPassed,
}: ChapterKnowledgeQuizModalProps) {
  const theme = useThemeColors();
  const { isWebWide } = useResponsive();
  const [phase, setPhase] = useState<
    "generating" | "active" | "grading" | "results" | "error"
  >("generating");
  const [questions, setQuestions] = useState<MixedQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, MixedQuizAnswer>>({});
  const [grade, setGrade] = useState<MixedQuizGradeResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [runNonce, setRunNonce] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setPhase("generating");
    setErrorMessage(null);
    setGrade(null);
    setAnswers({});

    (async () => {
      try {
        const token = await getToken();
        if (!token) throw new Error("Please sign in again to generate a quiz.");
        const res = await api.lessons.generateKnowledgeQuiz(
          courseId,
          chapterIndex,
          subtopicIndex,
          token,
        );
        if (cancelled) return;
        setQuestions(res.questions);
        setPhase("active");
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          friendlyError(err, "Could not generate chapter quiz. Please try again."),
        );
        setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible, courseId, chapterIndex, subtopicIndex, getToken, runNonce]);

  const toggleMultiOption = (questionId: string, optIdx: number) => {
    setAnswers((prev) => {
      const current = prev[questionId]?.selectedIndices ?? [];
      const next = current.includes(optIdx)
        ? current.filter((i) => i !== optIdx)
        : [...current, optIdx];
      return {
        ...prev,
        [questionId]: { questionId, selectedIndices: next },
      };
    });
  };

  const handleSubmit = async () => {
    setPhase("grading");
    setErrorMessage(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Please sign in again to validate your quiz.");
      const payloadAnswers: MixedQuizAnswer[] = questions.map(
        (q) => answers[q.id] ?? { questionId: q.id },
      );
      const result = await api.lessons.gradeKnowledgeQuiz(
        courseId,
        chapterIndex,
        { questions, answers: payloadAnswers },
        token,
      );
      setGrade(result);
      setPhase("results");
      if (result.passed) {
        onQuizPassed?.(result);
      }
    } catch (err) {
      setErrorMessage(
        friendlyError(err, "Could not validate answers. Please try again."),
      );
      setPhase("active");
    }
  };

  const gradeByQuestion = new Map(
    (grade?.results ?? []).map((item) => [item.questionId, item]),
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isWebWide ? "fade" : "slide"}
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, isWebWide && styles.backdropWide]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
            isWebWide && styles.cardWide,
          ]}
          onPress={() => {}}
        >
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View style={styles.headerLeft}>
              <Svg width={36} height={36} viewBox="0 0 36 36">
                <Defs>
                  <SvgLinearGradient id="quizBadge" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0%" stopColor="#FACC15" />
                    <Stop offset="100%" stopColor="#EA580C" />
                  </SvgLinearGradient>
                </Defs>
                <Rect x="2" y="2" width="32" height="32" rx="10" fill="url(#quizBadge)" />
                <Path
                  d="M18 8 L20.6 14.5 L27 17 L20.6 19.5 L18 26 L15.4 19.5 L9 17 L15.4 14.5 Z"
                  fill="#FFFFFF"
                />
              </Svg>
              <View style={styles.headerCopy}>
                <Text style={[styles.eyebrow, { color: theme.primary }]}>
                  TEST YOUR KNOWLEDGE · CH {chapterIndex + 1}
                </Text>
                <Text
                  style={[styles.headerTitle, { color: theme.text }]}
                  numberOfLines={1}
                >
                  {chapterTitle || `Chapter ${chapterIndex + 1} Quiz`}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[
                styles.closeButton,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Close quiz"
            >
              <Ionicons name="close" size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {phase === "generating" ? (
              <View style={styles.centerBox}>
                <MascotAnimation
                  action="mascot_emitting_energy"
                  width={84}
                  height={84}
                />
                <Text style={[styles.centerTitle, { color: theme.text }]}>
                  Crafting your chapter quiz…
                </Text>
                <Text style={[styles.centerSub, { color: theme.textSecondary }]}>
                  Creating 3–5 mixed multiple choice, select-all, and AI-evaluated
                  written questions.
                </Text>
              </View>
            ) : phase === "error" ? (
              <View style={styles.centerBox}>
                <Text style={[styles.errorText, { color: theme.danger }]}>
                  {errorMessage || "Could not create quiz."}
                </Text>
                <TouchableOpacity
                  onPress={() => setRunNonce((n) => n + 1)}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.primaryBtnText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.questionStack}>
                {phase === "results" && grade ? (
                  <View
                    style={[
                      styles.summaryCard,
                      {
                        backgroundColor: grade.passed
                          ? `${theme.success}18`
                          : `${theme.warning}18`,
                        borderColor: grade.passed
                          ? `${theme.success}55`
                          : `${theme.warning}55`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.summaryScore,
                        { color: grade.passed ? theme.success : theme.text },
                      ]}
                    >
                      {grade.scorePct}% ·{" "}
                      {grade.passed ? "Chapter Mastered!" : "Keep Practicing"}
                    </Text>
                    <Text style={[styles.summaryCopy, { color: theme.textSecondary }]}>
                      {grade.summary}
                    </Text>
                  </View>
                ) : null}

                {errorMessage ? (
                  <Text style={[styles.inlineError, { color: theme.danger }]}>
                    {errorMessage}
                  </Text>
                ) : null}

                {questions.map((q, qIdx) => {
                  const ans = answers[q.id];
                  const graded = gradeByQuestion.get(q.id);
                  const locked = phase === "grading" || phase === "results";

                  return (
                    <View
                      key={q.id}
                      style={[
                        styles.questionCard,
                        {
                          backgroundColor: theme.surfaceAlt,
                          borderColor: graded
                            ? graded.isCorrect
                              ? `${theme.success}66`
                              : `${theme.danger}55`
                            : theme.border,
                        },
                      ]}
                    >
                      <View style={styles.qHeader}>
                        <Text style={[styles.qType, { color: theme.primary }]}>
                          Q{qIdx + 1} · {TYPE_LABEL[q.type]}
                        </Text>
                        {graded ? (
                          <Text
                            style={[
                              styles.qStatus,
                              {
                                color: graded.isCorrect
                                  ? theme.success
                                  : graded.score > 0
                                    ? theme.warning
                                    : theme.danger,
                              },
                            ]}
                          >
                            {graded.isCorrect
                              ? "✓ Correct"
                              : graded.score > 0
                                ? `${Math.round(graded.score * 100)}%`
                                : "✕ Review"}
                          </Text>
                        ) : null}
                      </View>

                      <Text style={[styles.qPrompt, { color: theme.text }]}>
                        {q.prompt}
                      </Text>

                      {q.type === "multiple_choice" && q.options ? (
                        <View style={styles.optionsCol}>
                          {q.options.map((opt, optIdx) => {
                            const selected = ans?.selectedIndex === optIdx;
                            const isExpected =
                              phase === "results" && q.correctIndex === optIdx;
                            return (
                              <TouchableOpacity
                                key={optIdx}
                                disabled={locked}
                                onPress={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: {
                                      questionId: q.id,
                                      selectedIndex: optIdx,
                                    },
                                  }))
                                }
                                style={[
                                  styles.optionRow,
                                  {
                                    backgroundColor: isExpected
                                      ? `${theme.success}16`
                                      : selected
                                        ? `${theme.primary}18`
                                        : theme.surface,
                                    borderColor: isExpected
                                      ? theme.success
                                      : selected
                                        ? theme.primary
                                        : theme.border,
                                  },
                                ]}
                              >
                                <Ionicons
                                  name={
                                    selected
                                      ? "radio-button-on"
                                      : "radio-button-off"
                                  }
                                  size={18}
                                  color={
                                    selected ? theme.primary : theme.textMuted
                                  }
                                />
                                <Text
                                  style={[styles.optionText, { color: theme.text }]}
                                >
                                  {opt}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      ) : null}

                      {q.type === "multi_select" && q.options ? (
                        <View style={styles.optionsCol}>
                          {q.options.map((opt, optIdx) => {
                            const selected =
                              ans?.selectedIndices?.includes(optIdx) ?? false;
                            const isExpected =
                              phase === "results" &&
                              (q.correctIndices ?? []).includes(optIdx);
                            return (
                              <TouchableOpacity
                                key={optIdx}
                                disabled={locked}
                                onPress={() => toggleMultiOption(q.id, optIdx)}
                                style={[
                                  styles.optionRow,
                                  {
                                    backgroundColor: isExpected
                                      ? `${theme.success}16`
                                      : selected
                                        ? `${theme.primary}18`
                                        : theme.surface,
                                    borderColor: isExpected
                                      ? theme.success
                                      : selected
                                        ? theme.primary
                                        : theme.border,
                                  },
                                ]}
                              >
                                <Ionicons
                                  name={selected ? "checkbox" : "square-outline"}
                                  size={18}
                                  color={
                                    selected ? theme.primary : theme.textMuted
                                  }
                                />
                                <Text
                                  style={[styles.optionText, { color: theme.text }]}
                                >
                                  {opt}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      ) : null}

                      {q.type === "subjective" ? (
                        <View
                          style={[
                            styles.subjectiveDockBox,
                            {
                              backgroundColor: theme.surface,
                              borderColor: theme.border,
                            },
                          ]}
                        >
                          <TextInput
                            editable={!locked}
                            multiline
                            numberOfLines={3}
                            value={ans?.textAnswer ?? ""}
                            onChangeText={(textAnswer) =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: { questionId: q.id, textAnswer },
                              }))
                            }
                            placeholder="Write or speak your answer — AI will grade your explanation…"
                            placeholderTextColor={theme.textMuted}
                            style={[
                              styles.subjectiveInput,
                              {
                                backgroundColor: "transparent",
                                borderWidth: 0,
                                borderColor: "transparent",
                                color: theme.text,
                              },
                            ]}
                          />
                          {!locked ? (
                            <VoicePromptRecorder
                              variant="docked"
                              mode="quiz_answer"
                              existingText={ans?.textAnswer ?? ""}
                              questionPrompt={q.prompt}
                              disabled={locked}
                              getToken={getToken}
                              onApplyText={(nextText) =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: { questionId: q.id, textAnswer: nextText },
                                }))
                              }
                            />
                          ) : null}
                        </View>
                      ) : null}

                      {graded ? (
                        <View
                          style={[
                            styles.feedbackBox,
                            {
                              backgroundColor: theme.surface,
                              borderColor: theme.border,
                            },
                          ]}
                        >
                          <Text style={[styles.feedbackText, { color: theme.textSecondary }]}>
                            <Text style={{ fontWeight: "700", color: theme.text }}>
                              AI Feedback:{" "}
                            </Text>
                            {graded.feedback}
                          </Text>
                          {graded.expectedAnswer && !graded.isCorrect ? (
                            <Text style={[styles.feedbackRef, { color: theme.textMuted }]}>
                              Reference: {graded.expectedAnswer}
                            </Text>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            {phase === "results" ? (
              <>
                <TouchableOpacity
                  onPress={() => setRunNonce((n) => n + 1)}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
                    New Quiz
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.primaryBtnText}>Back to Lesson</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                disabled={phase !== "active"}
                onPress={() => void handleSubmit()}
                style={[
                  styles.primaryBtn,
                  {
                    backgroundColor: theme.primary,
                    opacity: phase === "active" ? 1 : 0.65,
                    flex: 1,
                  },
                ]}
              >
                {phase === "grading" ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : null}
                <Text style={styles.primaryBtnText}>
                  {phase === "grading"
                    ? "AI Validating Answers…"
                    : "Validate Answers with AI"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(7, 13, 27, 0.72)",
    justifyContent: "flex-end",
  },
  backdropWide: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    maxHeight: "90%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardWide: {
    width: "100%",
    maxWidth: 640,
    borderRadius: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    fontFamily: safeFont,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "800",
    fontFamily: safeFont,
    marginTop: 2,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    maxHeight: 520,
  },
  bodyContent: {
    padding: 18,
  },
  centerBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    gap: 12,
  },
  centerTitle: {
    fontSize: 16,
    fontWeight: "800",
    fontFamily: safeFont,
    textAlign: "center",
  },
  centerSub: {
    fontSize: 13,
    fontFamily: safeFont,
    textAlign: "center",
    maxWidth: 320,
    lineHeight: 19,
  },
  errorText: {
    fontSize: 14,
    fontWeight: "700",
    fontFamily: safeFont,
    textAlign: "center",
  },
  inlineError: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: safeFont,
  },
  questionStack: {
    gap: 14,
  },
  summaryCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
  },
  summaryScore: {
    fontSize: 17,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  summaryCopy: {
    fontSize: 13,
    fontFamily: safeFont,
    marginTop: 4,
    lineHeight: 18,
  },
  questionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  qHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  qType: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    fontFamily: safeFont,
  },
  qStatus: {
    fontSize: 12,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  qPrompt: {
    fontSize: 14.5,
    fontWeight: "700",
    lineHeight: 21,
    fontFamily: safeFont,
  },
  optionsCol: {
    gap: 8,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionText: {
    flex: 1,
    fontSize: 13.5,
    fontFamily: safeFont,
    lineHeight: 19,
  },
  subjectiveDockBox: {
    borderWidth: 1.5,
    borderRadius: 16,
    overflow: "hidden",
  },
  subjectiveInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 84,
    textAlignVertical: "top",
    fontSize: 13.5,
    fontFamily: safeFont,
  },
  feedbackBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  feedbackText: {
    fontSize: 12.5,
    fontFamily: safeFont,
    lineHeight: 18,
  },
  feedbackRef: {
    fontSize: 12,
    fontFamily: safeFont,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  secondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    fontFamily: safeFont,
  },
});
