import { friendlyError, webApi } from "../api";
import type {
  TutorQuiz,
  TutorQuizInput,
  TutorQuizQuestion,
} from "../../types/tutor";

function toQuestion(input: {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}): TutorQuizQuestion {
  return {
    id: input.id,
    question: input.question,
    options: input.options,
    correctAnswer: input.correctAnswer,
    ...(input.explanation ? { explanation: input.explanation } : {}),
  };
}

export async function generateTutorQuiz(
  input: TutorQuizInput,
  getToken: () => Promise<string | null>,
): Promise<TutorQuiz> {
  const token = await getToken();
  if (!token) throw new Error("Not authenticated");

  try {
    const res = await webApi.tutor.quiz(input, token);
    const questions = Array.isArray(res.quiz?.questions)
      ? res.quiz.questions.map((question) =>
          toQuestion({
            id: String(question.id ?? ""),
            question: String(question.question ?? ""),
            options: Array.isArray(question.options)
              ? question.options.map((option) => String(option))
              : [],
            correctAnswer: Number(question.correctAnswer ?? 0),
            explanation: String(question.explanation ?? ""),
          }),
        )
      : [];
    if (questions.length === 0) {
      throw new Error("No questions generated. Try again in a moment.");
    }
    return { topic: res.quiz.topic || input.topic, questions };
  } catch (err) {
    throw new Error(friendlyError(err, "Quiz generation failed"));
  }
}
