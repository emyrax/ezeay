import {
  finalizeMixedQuizGrade,
  gradeObjectiveQuizQuestion,
  type DayActivity,
  type MixedQuizAnswer,
  type MixedQuizGradeItem,
  type MixedQuizGradeResult,
  type MixedQuizQuestion,
} from "@/lib/core";
import type { ApiUserProfile, DashboardStats } from "@/lib/api";
import type { Course } from "@/types/course";
import type { CourseEnrollment } from "@/types/courseEnrollment";
import type { LessonScript } from "@/types/lesson";
import { DEMO_COURSE_ID } from "@/lib/demo/demoMode";

const NOW_ISO = new Date().toISOString();

export const demoProfile: ApiUserProfile = {
  uid: "demo-scholar",
  displayName: "Amara Okafor",
  email: "demo@yuinx.local",
  photoURL: null,
  level: "Explorer",
  majorCourse: "Applied Systems & AI",
  birthday: null,
  educationLevel: "University",
  country: "Nigeria",
  region: "Lagos",
  schoolType: "University",
  school: null,
  grade: null,
  degree: "Computer Science",
  subjects: ["Machine Learning", "Algorithms", "Product Design"],
  interests: ["Solar Energy", "Neural Networks", "Data Storytelling"],
  learningGoals: ["Master core ML intuition", "Build a daily learning streak"],
  appLanguage: "en",
  targetLanguage: null,
  onBoarded: true,
  university: null,
  professionalInfoEnabled: false,
  status: "active",
  xp: 1240,
  coins: 380,
  gamingLevel: 5,
  rank: "Trailblazer",
  nextLevelXp: 1600,
  courses: [DEMO_COURSE_ID],
  earnedTrophies: ["first_lesson", "streak_3"],
  isPro: false,
  createdAt: NOW_ISO,
  lastCheckInDate: null,
  currentStreak: 4,
  longestStreak: 9,
  headline: "Guided Demo Learner",
  bio: "Exploring Yuinx interactively with sample lessons, diagrams, and chapter quizzes.",
};

export const demoStats: DashboardStats = {
  materials: 3,
  flashcards: 18,
  notes: 4,
  bountiesClaimed: 2,
  enrollments: 1,
  quizAttempts: 3,
  quizAverageScore: 88,
  quizXpEarned: 270,
};

export function buildDemoDays(): DayActivity[] {
  const counts = [2, 4, 0, 5, 3, 6, 4, 0, 3, 5, 7, 4, 6, 8];
  const today = new Date();
  return counts.map((count, index) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() - (counts.length - 1 - index));
    return {
      date: dt.toISOString().slice(0, 10),
      count,
    };
  });
}

export const demoCourse: Course = {
  id: DEMO_COURSE_ID,
  title: "Neural Networks Made Visual",
  description:
    "An interactive guided demo exploring how neurons, weights, and gradient descent turn raw data into smart predictions.",
  category: "AI & Data Science",
  difficulty: "Beginner",
  totalChapters: 2,
  rewardXp: 300,
  icon: "brain",
  creatorId: "demo-scholar",
  creatorName: "Yuinx Guided Demo",
  isPublic: true,
  progress: 0,
  completedModules: 0,
  createdAt: NOW_ISO,
  chapters: [
    {
      title: "How a Single Neuron Thinks",
      description:
        "Break down weighted inputs, bias, and activation functions using clean visual intuition.",
      order: 0,
      subtopics: [
        {
          title: "Weighted Signals & Bias",
          content: "See how inputs get scaled, summed, and shifted before making a decision.",
          order: 0,
        },
        {
          title: "Activation Curves",
          content: "Understand why simple non-linear curves unlock deep learning power.",
          order: 1,
        },
      ],
    },
    {
      title: "Learning by Adjusting Mistakes",
      description:
        "Connect loss functions and gradient descent so a model improves one small step at a time.",
      order: 1,
      subtopics: [
        {
          title: "Measuring Error with Loss",
          content: "Turn wrong guesses into a single clear number the model can shrink.",
          order: 0,
        },
      ],
    },
  ],
};

export const demoEnrollment: CourseEnrollment = {
  id: "demo-enrollment-1",
  userId: demoProfile.uid,
  courseId: DEMO_COURSE_ID,
  currentChapter: 0,
  progress: 0,
  isCompleted: false,
  lastAccessedAt: NOW_ISO,
  createdAt: NOW_ISO,
};

export function getDemoLesson(
  chapterIndex: number,
  subtopicIndex: number,
): LessonScript {
  if (chapterIndex === 1) {
    return {
      id: "demo-lesson-1-0",
      courseId: DEMO_COURSE_ID,
      chapterIndex: 1,
      subtopicIndex: 0,
      title: "Measuring Error with Loss",
      voice: "demo",
      ttsModel: "offline",
      sourceHash: "demo",
      status: "script_ready",
      version: 1,
      createdAt: NOW_ISO,
      audio: [],
      slides: [
        {
          id: "d1-s1",
          title: "Why Mistakes Drive Learning",
          visual: {
            kind: "title",
            text: "Measuring Error with Loss",
            subtitle:
              "Every great model starts out guessing poorly — the secret is scoring how far off each guess is.",
          },
          narration:
            "Use the Left and Right arrow keys on your keyboard to glide between slides. In this chapter we turn prediction errors into a clear compass that guides learning.",
          reveal: "fade",
        },
        {
          id: "d1-s2",
          title: "Mean Squared Error Formula",
          visual: {
            kind: "equation",
            latex: "L = (1/n) · Σ (yᵢ − ŷᵢ)²",
            caption:
              "Squaring each error (yᵢ − ŷᵢ) keeps all errors positive and punishes big misses harder than tiny ones.",
          },
          narration:
            "Mean Squared Error compares the true target yᵢ against the model's prediction ŷᵢ. Smaller loss means sharper predictions.",
          reveal: "write",
          checkpoint: {
            question: "Why do we square the difference (yᵢ − ŷᵢ) in Mean Squared Error?",
            options: [
              "To make positive and negative errors cancel out",
              "To keep errors non-negative and emphasize larger mistakes",
              "To reduce the number of training examples",
              "To skip calculating gradients",
            ],
            correct: 1,
            explanation:
              "Squaring ensures every error contributes positively and makes big misses stand out so the model corrects them first.",
          },
        },
        {
          id: "d1-s3",
          title: "The Training Feedback Loop",
          visual: {
            kind: "diagram",
            nodes: [
              { id: "pred", label: "Prediction (ŷ)", x: 0, y: 1 },
              { id: "loss", label: "Loss Score (L)", x: 1, y: 0 },
              { id: "grad", label: "Gradient Step", x: 2, y: 1 },
              { id: "upd", label: "Updated Weights", x: 1, y: 2 },
            ],
            edges: [
              ["pred", "loss"],
              ["loss", "grad"],
              ["grad", "upd"],
              ["upd", "pred"],
            ],
            caption: "Each pass measures loss, computes the slope, and nudges weights downhill.",
          },
          narration:
            "When you finish this slide deck, launch the chapter quiz to see the celebration confetti and sound chime in action.",
          reveal: "draw",
        },
      ],
    };
  }

  if (subtopicIndex === 1) {
    return {
      id: "demo-lesson-0-1",
      courseId: DEMO_COURSE_ID,
      chapterIndex: 0,
      subtopicIndex: 1,
      title: "Activation Curves",
      voice: "demo",
      ttsModel: "offline",
      sourceHash: "demo",
      status: "script_ready",
      version: 1,
      createdAt: NOW_ISO,
      audio: [],
      slides: [
        {
          id: "d01-s1",
          title: "Adding Non-Linearity",
          visual: {
            kind: "title",
            text: "Activation Curves",
            subtitle:
              "Without activation functions, even a hundred layers collapse into one straight line.",
          },
          narration:
            "Activation functions let neurons bend, gate, and prioritize signals so networks can learn curves, images, and language.",
          reveal: "fade",
        },
        {
          id: "d01-s2",
          title: "The ReLU Activation",
          visual: {
            kind: "equation",
            latex: "ReLU(z) = max(0, z)",
            caption:
              "Negative signals turn off cleanly at zero; positive signals pass straight through unchanged.",
          },
          narration:
            "ReLU is fast, clean, and powers most modern neural networks by silencing irrelevant signals.",
          reveal: "write",
        },
        {
          id: "d01-s3",
          title: "Popular Activations at a Glance",
          visual: {
            kind: "bullets",
            items: [
              "ReLU: fast default for hidden layers — outputs 0 for negative inputs.",
              "Sigmoid: squashes values between 0 and 1 for yes/no probabilities.",
              "Softmax: turns a list of scores into probabilities that sum to 1.",
            ],
          },
          narration:
            "Choose the output activation to match your task: probabilities for classification, or raw values for regression.",
          reveal: "fade",
          checkpoint: {
            question: "What does ReLU(-3.5) output?",
            options: ["-3.5", "0", "1", "3.5"],
            correct: 1,
            explanation: "Because max(0, -3.5) = 0, ReLU clips all negative values to zero.",
          },
        },
        {
          id: "d01-s4",
          title: "Quick Intuition Check",
          visual: {
            kind: "callout",
            tone: "tip",
            text: "You are ready for the Chapter Quiz! Pass it to unlock confetti, a gentle chime, and full chapter progress.",
          },
          narration:
            "Click Finish below and open Test Your Knowledge to try the mixed interactive chapter quiz.",
          reveal: "fade",
        },
      ],
    };
  }

  return {
    id: "demo-lesson-0-0",
    courseId: DEMO_COURSE_ID,
    chapterIndex: 0,
    subtopicIndex: 0,
    title: "Weighted Signals & Bias",
    voice: "demo",
    ttsModel: "offline",
    sourceHash: "demo",
    status: "script_ready",
    version: 1,
    createdAt: NOW_ISO,
    audio: [],
    slides: [
      {
        id: "d00-s1",
        title: "Welcome to Weighted Signals",
        visual: {
          kind: "title",
          text: "Weighted Signals & Bias",
          subtitle:
            "Think of a neuron as a tiny decision committee: each clue gets a vote, and weights decide how loud that vote is.",
        },
        narration:
          "Welcome to the guided demo! Try pressing the Right arrow key (→) to step to the next slide, or use the buttons below.",
        reveal: "fade",
      },
      {
        id: "d00-s2",
        title: "Inside a Decision",
        visual: {
          kind: "bullets",
          items: [
            "Inputs (x₁, x₂, …) carry the raw clues from your data — like study hours or temperature.",
            "Weights (w₁, w₂, …) scale each clue up when it matters strongly, or down when it is noise.",
            "Bias (b) shifts the threshold so the neuron can fire easier or stay more cautious.",
          ],
        },
        narration:
          "Every artificial neuron boils down to three simple parts: clues, importance weights, and a personal threshold called bias.",
        reveal: "fade",
      },
      {
        id: "d00-s3",
        title: "The Weighted Sum Equation",
        visual: {
          kind: "equation",
          latex: "z = w₁x₁ + w₂x₂ + … + wₙxₙ + b",
          caption:
            "Multiply every input by its weight, add them all up, then shift the result by the bias term b.",
        },
        narration:
          "This single weighted sum gives the neuron a confidence score z before any activation curve runs.",
        reveal: "write",
        checkpoint: {
          question:
            "If an input x₁ is very important to the prediction, what happens to its weight w₁ during training?",
          options: [
            "Its magnitude grows larger so x₁ has more influence on z",
            "It always shrinks to exactly zero",
            "It replaces the bias term completely",
            "It changes the number of slides in the lesson",
          ],
          correct: 0,
          explanation:
            "Larger weight magnitudes amplify helpful inputs so they strongly steer the neuron's final score.",
        },
      },
      {
        id: "d00-s4",
        title: "Signal Flow Concept Map",
        visual: {
          kind: "diagram",
          nodes: [
            { id: "inputs", label: "Inputs (x)", x: 0, y: 0 },
            { id: "weights", label: "Weights (w)", x: 0, y: 2 },
            { id: "sum", label: "Weighted Sum (z)", x: 1, y: 1 },
            { id: "act", label: "Activation f(z)", x: 2, y: 1 },
          ],
          edges: [
            ["inputs", "sum"],
            ["weights", "sum"],
            ["sum", "act"],
          ],
          caption:
            "Inputs and weights converge into the weighted sum z, then pass through an activation function.",
        },
        narration:
          "Visualizing the signal path helps you see why changing a single weight ripples straight to the output.",
        reveal: "draw",
      },
      {
        id: "d00-s5",
        title: "Common Misconception",
        visual: {
          kind: "callout",
          tone: "warn",
          text: "A negative weight does not mean a broken neuron — it simply means the clue votes against firing.",
        },
        narration:
          "Once you finish this slide, click Finish and try the Test Your Knowledge quiz to see the celebration confetti and sound toggle!",
        reveal: "fade",
      },
    ],
  };
}

export function getDemoQuizQuestions(chapterIndex: number): MixedQuizQuestion[] {
  if (chapterIndex === 1) {
    return [
      {
        id: "demo-q1",
        type: "multiple_choice",
        prompt: "What does a lower loss score tell us about a model?",
        options: [
          "Its predictions are closer to the true answers",
          "It needs fewer input features",
          "Its weights are completely frozen",
          "It stopped using bias terms",
        ],
        correctIndex: 0,
        explanation: "Loss measures prediction error, so lowering loss means better accuracy.",
      },
      {
        id: "demo-q2",
        type: "multi_select",
        prompt: "Which steps belong inside a standard training feedback loop?",
        options: [
          "Compute loss between prediction and target",
          "Estimate the gradient slope",
          "Update weights slightly downhill",
          "Delete all training labels after epoch 1",
        ],
        correctIndices: [0, 1, 2],
        explanation: "The loop repeats prediction, loss, gradient calculation, and weight updates.",
      },
    ];
  }

  return [
    {
      id: "demo-q1",
      type: "multiple_choice",
      prompt: "In the weighted sum z = w₁x₁ + w₂x₂ + b, what role does the bias b play?",
      options: [
        "It shifts the neuron's activation threshold up or down",
        "It deletes negative inputs from the dataset",
        "It sorts inputs alphabetically",
        "It replaces every weight with 1",
      ],
      correctIndex: 0,
      explanation: "Bias adds a constant offset so the neuron can fire easier or stay more cautious.",
    },
    {
      id: "demo-q2",
      type: "multi_select",
      prompt: "Select every statement that is true about a neuron's weights:",
      options: [
        "Larger magnitude weights amplify an input's vote",
        "Negative weights allow an input to vote against firing",
        "Weights adjust during training to reduce mistakes",
        "Every weight must always be positive",
      ],
      correctIndices: [0, 1, 2],
      explanation: "Weights can be positive, negative, or near zero and adapt as the model learns.",
    },
    {
      id: "demo-q3",
      type: "subjective",
      prompt: "In one short sentence, explain why a neural network needs an activation function.",
      sampleAnswer:
        "An activation function introduces non-linearity so the network can learn complex patterns beyond a straight line.",
      explanation:
        "Good answers mention non-linearity, bending, curves, or learning complex patterns.",
    },
  ];
}

export function gradeDemoQuiz(
  questions: MixedQuizQuestion[],
  answers: MixedQuizAnswer[],
): MixedQuizGradeResult {
  const byId = new Map(answers.map((a) => [a.questionId, a]));

  const items: MixedQuizGradeItem[] = questions.map((q) => {
    const ans = byId.get(q.id);
    if (q.type === "subjective") {
      const text = (ans?.textAnswer ?? "").trim().toLowerCase();
      const keywords = ["non-linear", "nonlinear", "curve", "complex", "pattern", "bend", "line", "gate", "relu"];
      const matched = keywords.some((kw) => text.includes(kw));
      const substantial = text.length >= 16;
      const isCorrect = matched || (substantial && text.split(/\s+/).length >= 5);
      const score = isCorrect ? 1 : substantial ? 0.6 : 0;
      return {
        questionId: q.id,
        type: "subjective",
        isCorrect,
        score,
        feedback: isCorrect
          ? "Clear intuition! Activation functions add non-linearity so networks can model rich, complex patterns."
          : "Almost there — mention how activations add non-linearity so the model can learn more than a straight line.",
        expectedAnswer: q.sampleAnswer,
      };
    }

    return gradeObjectiveQuizQuestion(q, ans);
  });

  return finalizeMixedQuizGrade(items);
}
