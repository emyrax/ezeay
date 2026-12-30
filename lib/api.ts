import type {
  ChapterKnowledgeQuizPayload,
  CourseLessonsStatusResponse,
  MixedQuizAnswer,
  MixedQuizGradeResult,
  MixedQuizQuestion,
  VoiceInputMode,
  VoiceInputResult,
} from "@/lib/core";
import type {
  CommunityFeed,
  CommunityOverview,
  ExploreResourcePost,
  ReelHookMeta,
} from "../types/community";
import type { ReelChallengeResponse, ReelDailyProgress } from "../types/reel";
import type {
  ChapterThreadResponse,
  ThreadChallengeResponse,
  ThreadComment,
  ThreadCommentListResponse,
  ThreadFeedPage,
  ThreadFollowResponse,
  ThreadLikeResponse,
  ThreadProfileResponse,
} from "../types/thread";
import type { Course } from "../types/course";
import type { CourseEnrollment } from "../types/courseEnrollment";
import type {
  GenerateCourseInput,
  GenerateCourseResponse,
} from "../types/courseGeneration";
import type {
  Availability,
  Certification,
  CollarType,
  Education,
  WorkExperience,
} from "../types/user";
import type {
  TutorChatInput,
  TutorChatResponse,
  TutorChatStreamDone,
  TutorConversation,
  TutorMessage,
  TutorPlan,
  TutorPlanFormInput,
  TutorPreferences,
  TutorQuiz,
  TutorQuizInput,
  TutorPersona,
  TutorMode,
} from "../types/tutor";
import type {
  AgentChatInput,
  AgentChatResponse,
  AgentChatStreamDone,
  AgentMemoryInput,
  AgentMemoryRecord,
  AgentMemoryUpdateInput,
  AgentMemoryUploadInput,
  AgentStep,
} from "../types/agent";
import type {
  LessonExplainAction,
  LessonExplainResponse,
  LessonScript,
} from "../types/lesson";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function friendlyError(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (err instanceof ApiError && err.message) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const {
    token,
    body,
    method = "GET",
    headers: extraHeaders,
    timeoutMs,
  } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const controller = timeoutMs ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), timeoutMs)
    : null;

  let res: Response | undefined;
  const maxAttempts = method === "GET" || method === "PUT" ? 2 : 1;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller?.signal,
      });
      break;
    } catch (err) {
      if (controller?.signal.aborted) {
        if (timer) clearTimeout(timer);
        throw new ApiError("Request timed out. Please try again.", 408);
      }
      if (attempt + 1 < maxAttempts) {
        await new Promise((r) => setTimeout(r, 300));
        continue;
      }
      if (timer) clearTimeout(timer);
      const isLocalApiOnRemoteOrigin =
        typeof window !== "undefined" &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(API_BASE) &&
        !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
      const msg = isLocalApiOnRemoteOrigin
        ? "NEXT_PUBLIC_API_URL is not configured for this deployment (still pointing to localhost). Set it in Vercel and redeploy."
        : err instanceof Error && err.message && err.message !== "Failed to fetch"
          ? err.message
          : "Unable to reach the API server. Verify NEXT_PUBLIC_API_URL is reachable and CORS allows this domain.";
      throw new ApiError(msg, 0, "network_error");
    }
  }
  if (timer) clearTimeout(timer);
  if (!res) {
    throw new ApiError("Unable to reach the API server.", 0, "network_error");
  }

  if (!res.ok) {
    const payload = await res.json().catch(() => null) as
      | { error?: string; code?: string }
      | null;
    const message =
      payload && typeof payload.error === "string" && payload.error
        ? payload.error
        : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload?.code);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface SseHandlers<TDone = void, TStep = unknown> {
  onDelta?: (text: string) => void;
  onStep?: (step: TStep) => void;
  onDone: (payload: TDone) => void;
  onError: (message: string) => void;
}

async function readSse<TDone = void, TStep = unknown>(
  path: string,
  body: string,
  headers: Record<string, string>,
  handlers: SseHandlers<TDone, TStep>,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body,
    signal,
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as {
      error?: string;
      code?: string;
    } | null;
    throw new ApiError(
      payload?.error || `Request failed (${res.status})`,
      res.status,
      payload?.code,
    );
  }

  if (!res.body) {
    throw new Error("Streaming is not supported in this browser.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finished = false;
  let errored = false;

  const processBlock = (block: string) => {
    const dataLine = block
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.startsWith("data: "));
    if (!dataLine) return;
    try {
      const payload = JSON.parse(dataLine.slice(6)) as {
        type?: string;
        text?: string;
        message?: string;
        step?: TStep;
      };
      if (payload.type === "delta" && typeof payload.text === "string") {
        handlers.onDelta?.(payload.text);
      } else if (payload.type === "step" && payload.step !== undefined) {
        handlers.onStep?.(payload.step);
      } else if (payload.type === "done") {
        finished = true;
        handlers.onDone(payload as TDone);
      } else if (payload.type === "error") {
        errored = true;
        handlers.onError(String(payload.message ?? "Stream failed."));
      }
    } catch {
      return;
    }
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value ? decoder.decode(value, { stream: true }) : "";
      let sep = buffer.indexOf("\n\n");
      while (sep !== -1) {
        processBlock(buffer.slice(0, sep));
        buffer = buffer.slice(sep + 2);
        sep = buffer.indexOf("\n\n");
      }
    }
  } finally {
    decoder.decode();
  }

  if (buffer.trim()) processBlock(buffer);
  if (!finished && !errored && !signal?.aborted) {
    handlers.onError("Connection closed before the answer finished. Try again.");
  }
}

export interface NoteRecord {
  id: string;
  title: string;
  body: string;
  pinned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  level: string;
  majorCourse: string;
  birthday: string | null;
  educationLevel: string | null;
  country: string | null;
  region: string | null;
  schoolType: string | null;
  school: string | null;
  grade: string | null;
  degree: string | null;
  subjects: string[];
  interests: string[];
  learningGoals: string[];
  appLanguage: string | null;
  targetLanguage: string | null;
  onBoarded: boolean;
  university: string | null;
  professionalInfoEnabled: boolean;
  status: string;
  xp: number;
  coins: number;
  gamingLevel: number;
  rank: string;
  nextLevelXp: number;
  courses: unknown[];
  earnedTrophies: string[];
  isPro: boolean;
  createdAt: string;
  updatedAt?: string;
  lastCheckInDate?: string | null;
  currentStreak?: number;
  longestStreak?: number;
  headline?: string;
  bio?: string;
  location?: string;
  locationLat?: number;
  locationLng?: number;
  website?: string;
  linkedInUrl?: string;
  department?: string;
  collarType?: CollarType;
  availability?: Availability;
  industry?: string;
  jobTitle?: string;
  company?: string;
  yearsOfTradeExperience?: number;
  skills?: string[];
  languages?: string[];
  tradeSkills?: string[];
  education?: Education[];
  workExperience?: WorkExperience[];
  certifications?: Certification[];
}

export type ApiUserCreateInput = Partial<
  Omit<ApiUserProfile, "uid" | "createdAt" | "updatedAt">
> & {
  displayName: string;
  email: string;
  photoURL: string | null;
};

export interface DashboardStats {
  materials: number;
  flashcards: number;
  notes: number;
  bountiesClaimed: number;
  enrollments: number;
  quizAttempts: number;
  quizAverageScore: number;
  quizXpEarned: number;
}

export interface MeResponse {
  profile: ApiUserProfile;
  stats: DashboardStats;
  trophies: unknown[];
  refreshedAt: string;
}

export interface CheckInResponse {
  alreadyCheckedIn?: boolean;
  streak: number;
  longestStreak: number;
  xp?: number;
  coins?: number;
  xpReward: number;
  coinReward: number;
}

export interface ActivityResponse {
  activity: { date: string; count: number }[];
}

export interface UserTrophyResponse {
  trophyId: string;
  earnedAt?: string;
  awardedAt?: string;
}

export interface CheckTrophiesResponse {
  awarded: UserTrophyResponse[];
}

export const webApi = {
  getMe: (token: string) => apiFetch<MeResponse>("/api/users/me", { token }),

  uploadImage: (
    data: { base64: string; mimeType: string },
    token: string,
  ) =>
    apiFetch<{ secure_url: string }>("/api/uploads/cloudinary", {
      method: "POST",
      body: data,
      token,
    }),

  createProfile: (uid: string, data: ApiUserCreateInput, token: string) =>
    apiFetch<ApiUserProfile>("/api/users", {
      method: "POST",
      body: { uid, ...data },
      token,
    }),

  updateProfile: (uid: string, data: Record<string, unknown>, token: string) =>
    apiFetch<void>(`/api/users/${encodeURIComponent(uid)}`, {
      method: "PUT",
      body: data,
      token,
    }),

  getUser: (uid: string, token: string) =>
    apiFetch<ApiUserProfile>(`/api/users/${encodeURIComponent(uid)}`, { token }),

  checkIn: (uid: string, token: string) =>
    apiFetch<CheckInResponse>(`/api/users/${encodeURIComponent(uid)}/checkin`, {
      method: "POST",
      token,
    }),

  getActivity: (uid: string, token: string, days = 90) =>
    apiFetch<ActivityResponse>(
      `/api/users/${encodeURIComponent(uid)}/activity?days=${days}`,
      { token },
    ),

  postActivity: (
    uid: string,
    data: { date?: string; activityType: string; delta?: number },
    token: string,
  ) =>
    apiFetch<{ count: number }>(
      `/api/users/${encodeURIComponent(uid)}/activity`,
      { method: "POST", body: data, token },
    ),

  getCommunityOverview: (token: string) =>
    apiFetch<CommunityOverview>("/api/community/overview", { token }),

  community: {
    feed: (
      token: string,
      limit = 20,
      includeMine = false,
      offset = 0,
      cursor?: string | null,
    ) =>
      apiFetch<CommunityFeed>(
        `/api/community/feed?limit=${limit}&includeMine=${
          includeMine ? "1" : "0"
        }&offset=${offset}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`,
        { token },
      ),

    feedLike: (courseId: string, token: string) =>
      apiFetch<{ liked: boolean; likeCount: number }>(
        `/api/community/feed/${encodeURIComponent(courseId)}/like`,
        { method: "POST", token },
      ),

    trackView: (courseId: string, token: string) =>
      apiFetch<{ viewCount: number }>(
        `/api/community/feed/${encodeURIComponent(courseId)}/view`,
        { method: "POST", token },
      ),

    challenge: (
      courseId: string,
      data: {
        chapterIndex: number;
        subtopicIndex: number;
        selectedIndex: number;
      },
      token: string,
    ) =>
      apiFetch<ReelChallengeResponse>(
        `/api/community/feed/${encodeURIComponent(courseId)}/challenge`,
        { method: "POST", body: data, token },
      ),

    daily: (token: string) =>
      apiFetch<ReelDailyProgress>("/api/reels/daily", { token }),

    subtopicFeed: (
      token: string,
      params: {
        limit?: number;
        offset?: number;
        includeMine?: boolean;
        seed?: number;
      } = {},
    ) => {
      const limit = params.limit ?? 20;
      const offset = params.offset ?? 0;
      const query = [`limit=${limit}`, `offset=${offset}`];
      if (params.includeMine) query.push("includeMine=1");
      if (params.seed) query.push(`seed=${params.seed}`);
      return apiFetch<ThreadFeedPage>(
        `/api/community/subtopic-feed?${query.join("&")}`,
        { token },
      );
    },

    chapterThread: (chapterId: string, token: string) =>
      apiFetch<ChapterThreadResponse>(
        `/api/community/chapters/${encodeURIComponent(chapterId)}/thread`,
        { token },
      ),

    threadProfile: (userId: string, token: string) =>
      apiFetch<ThreadProfileResponse>(
        `/api/community/users/${encodeURIComponent(userId)}/thread-profile`,
        { token },
      ),

    followUser: (userId: string, token: string) =>
      apiFetch<ThreadFollowResponse>(
        `/api/community/users/${encodeURIComponent(userId)}/follow`,
        { method: "POST", token },
      ),

    unfollowUser: (userId: string, token: string) =>
      apiFetch<ThreadFollowResponse>(
        `/api/community/users/${encodeURIComponent(userId)}/follow`,
        { method: "DELETE", token },
      ),

    challengeUser: (userId: string, token: string, postId?: string) =>
      apiFetch<ThreadChallengeResponse>(
        `/api/community/users/${encodeURIComponent(userId)}/challenge`,
        { method: "POST", body: postId ? { postId } : {}, token },
      ),

    likeThreadPost: (postId: string, token: string) =>
      apiFetch<ThreadLikeResponse>(
        `/api/community/threads/${encodeURIComponent(postId)}/like`,
        { method: "POST", token },
      ),

    threadComments: (postId: string, token: string, limit = 50) =>
      apiFetch<ThreadCommentListResponse>(
        `/api/community/threads/${encodeURIComponent(postId)}/comments?limit=${limit}`,
        { token },
      ),

    addThreadComment: (postId: string, body: string, token: string) =>
      apiFetch<{ comment: ThreadComment }>(
        `/api/community/threads/${encodeURIComponent(postId)}/comments`,
        { method: "POST", body: { body }, token },
      ),

    createResource: (
      data: {
        title: string;
        summary: string;
        hook: string;
        challengeType: string;
        challengePrompt: string;
        challengeOptions: string[];
        correctChoiceIndex?: number;
        revealText: string;
        shareCopy: string;
        resourceType: string;
        fileName: string;
        fileSizeBytes: number;
        mimeType: string;
        storageUrl: string;
        previewUrl?: string;
        previewText?: string;
        tags?: string[];
        difficulty?: string;
        language?: string;
      },
      token: string,
    ) =>
      apiFetch<{ post: ExploreResourcePost }>("/api/community/resources", {
        method: "POST",
        body: data,
        token,
      }),

    uploadThreadImage: (
      data: { base64: string; mimeType: string },
      token: string,
    ) =>
      apiFetch<{ secure_url: string }>("/api/community/thread-uploads/image", {
        method: "POST",
        body: data,
        token,
      }),

    uploadThreadAttachment: (
      data: { base64: string; filename: string },
      token: string,
    ) =>
      apiFetch<{ url: string; size: number }>("/api/community/thread-uploads", {
        method: "POST",
        body: data,
        token,
      }),

    generateResourceChallenge: (
      data: { title: string; summary: string; resourceType: string },
      token: string,
    ) =>
      apiFetch<ReelHookMeta>("/api/community/resources/challenge-preview", {
        method: "POST",
        body: data,
        token,
      }),
  },

  notes: {
    list: (token: string, limit = 100) =>
      apiFetch<{ notes: NoteRecord[] }>(`/api/notes?limit=${limit}`, { token }),
  },

  tutor: {
    conversations: {
      list: (token: string) =>
        apiFetch<{ conversations: TutorConversation[] }>(
          "/api/tutor/conversations",
          { token },
        ),

      create: (
        data: { title?: string; persona?: TutorPersona; mode?: TutorMode },
        token: string,
      ) =>
        apiFetch<{ conversation: TutorConversation }>(
          "/api/tutor/conversations",
          { method: "POST", body: data, token },
        ),

      get: (id: string, token: string) =>
        apiFetch<{ conversation: TutorConversation; messages: TutorMessage[] }>(
          `/api/tutor/conversations/${encodeURIComponent(id)}`,
          { token },
        ),

      remove: (id: string, token: string) =>
        apiFetch<void>(`/api/tutor/conversations/${encodeURIComponent(id)}`, {
          method: "DELETE",
          token,
        }),
    },

    preferences: {
      get: (token: string) =>
        apiFetch<{ preferences: TutorPreferences }>("/api/tutor/preferences", {
          token,
        }),

      update: (data: Partial<TutorPreferences>, token: string) =>
        apiFetch<{ preferences: TutorPreferences }>("/api/tutor/preferences", {
          method: "PUT",
          body: data,
          token,
        }),
    },

    chat: (input: TutorChatInput, token: string) =>
      apiFetch<TutorChatResponse>("/api/tutor/chat", {
        method: "POST",
        body: { ...input, stream: false },
        token,
        timeoutMs: 120_000,
      }),

    chatStream: (
      input: TutorChatInput,
      token: string,
      handlers: SseHandlers<TutorChatStreamDone>,
      signal?: AbortSignal,
    ) =>
      readSse<TutorChatStreamDone>(
        "/api/tutor/chat",
        JSON.stringify({ ...input, stream: true }),
        {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        handlers,
        signal,
      ),

    plan: (data: TutorPlanFormInput & { timezone: string }, token: string) =>
      apiFetch<{ plan: TutorPlan }>("/api/tutor/plan", {
        method: "POST",
        body: data,
        token,
        timeoutMs: 60_000,
      }),

    quiz: (input: TutorQuizInput, token: string) =>
      apiFetch<{ quiz: TutorQuiz }>("/api/tutor/quiz", {
        method: "POST",
        body: input,
        token,
        timeoutMs: 120_000,
      }),
  },

  agent: {
    chat: (input: Omit<AgentChatInput, "stream">, token: string) =>
      apiFetch<AgentChatResponse>("/api/agent/chat", {
        method: "POST",
        body: { ...input, stream: false },
        token,
        timeoutMs: 90_000,
      }),

    chatStream: (
      input: Omit<AgentChatInput, "stream">,
      token: string,
      handlers: SseHandlers<AgentChatStreamDone, AgentStep>,
      signal?: AbortSignal,
    ) =>
      readSse<AgentChatStreamDone, AgentStep>(
        "/api/agent/chat",
        JSON.stringify({ ...input, stream: true }),
        {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        handlers,
        signal,
      ),

    memories: {
      list: (token: string) =>
        apiFetch<{ memories: AgentMemoryRecord[] }>("/api/agent/memories", {
          token,
        }),

      create: (data: AgentMemoryInput, token: string) =>
        apiFetch<{ memory: AgentMemoryRecord }>("/api/agent/memories", {
          method: "POST",
          body: data,
          token,
        }),

      update: (id: string, data: AgentMemoryUpdateInput, token: string) =>
        apiFetch<{ memory: AgentMemoryRecord }>(
          `/api/agent/memories/${encodeURIComponent(id)}`,
          { method: "PUT", body: data, token },
        ),

      upload: (data: AgentMemoryUploadInput, token: string) =>
        apiFetch<{ memory: AgentMemoryRecord; extractionFailed: boolean }>(
          "/api/agent/memories/upload",
          {
            method: "POST",
            body: data,
            token,
            timeoutMs: 180_000,
          },
        ),

      remove: (id: string, token: string) =>
        apiFetch<{ deleted: boolean }>(
          `/api/agent/memories/${encodeURIComponent(id)}`,
          { method: "DELETE", token },
        ),
    },
  },

  enrollCourse: (userId: string, courseId: string, token: string) =>
    apiFetch<CourseEnrollment>("/api/enrollments", {
      method: "POST",
      body: { userId, courseId },
      token,
    }),

  updateEnrollment: (
    enrollmentId: string,
    data: {
      currentChapter?: number;
      progress?: number;
      isCompleted?: boolean;
      progressDetails?: string;
    },
    token: string,
  ) =>
    apiFetch<void>(`/api/enrollments/${encodeURIComponent(enrollmentId)}`, {
      method: "PUT",
      body: data,
      token,
    }),

  unenrollCourse: (enrollmentId: string, token: string) =>
    apiFetch<void>(`/api/enrollments/${encodeURIComponent(enrollmentId)}`, {
      method: "DELETE",
      token,
    }),

  getUserTrophies: (userId: string, token: string) =>
    apiFetch<UserTrophyResponse[]>(
      `/api/user-trophies?userId=${encodeURIComponent(userId)}`,
      { token },
    ),

  checkUserTrophies: (userId: string, token: string) =>
    apiFetch<CheckTrophiesResponse>("/api/user-trophies/check", {
      method: "POST",
      body: { userId },
      token,
    }),

  getCourses: (userId: string, token: string) =>
    apiFetch<Course[]>(`/api/courses?userId=${encodeURIComponent(userId)}`, {
      token,
    }),

  getCourse: (id: string, token: string) =>
    apiFetch<Course>(`/api/courses/${encodeURIComponent(id)}`, { token }),

  generateCourse: (data: GenerateCourseInput, token: string) =>
    apiFetch<GenerateCourseResponse>("/api/courses/generate", {
      method: "POST",
      body: data,
      token,
    }),

  generateCourseThumbnail: (courseId: string, prompt: string, token: string) =>
    apiFetch<{ thumbnailUrl: string }>(
      `/api/courses/${encodeURIComponent(courseId)}/thumbnail`,
      { method: "POST", body: { prompt }, token },
    ),

  updateCourseFlags: (
    id: string,
    data: {
      pinned?: boolean;
      favorite?: boolean;
      isPublic?: boolean;
      chapterPrivate?: { order: number; isPrivate: boolean };
    },
    token: string,
  ) =>
    apiFetch<Course>(`/api/courses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
      token,
    }),

  deleteCourse: (id: string, token: string) =>
    apiFetch<void>(`/api/courses/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    }),

  getEnrollments: (userId: string, token: string) =>
    apiFetch<CourseEnrollment[]>(
      `/api/enrollments?userId=${encodeURIComponent(userId)}`,
      { token },
    ),

  lessons: {
    status: (courseId: string, token: string) =>
      apiFetch<CourseLessonsStatusResponse>(
        `/api/courses/${encodeURIComponent(courseId)}/lessons/status`,
        { token },
      ),

    get: (
      courseId: string,
      chapterIndex: number,
      subtopicIndex: number,
      token: string,
    ) =>
      apiFetch<LessonScript>(
        `/api/courses/${encodeURIComponent(courseId)}/lessons/${chapterIndex}/${subtopicIndex}`,
        { token },
      ),

    generate: (
      courseId: string,
      chapterIndex: number,
      subtopicIndex: number,
      token: string,
      options?: { includeAudio?: boolean },
    ) =>
      apiFetch<LessonScript>(
        `/api/courses/${encodeURIComponent(courseId)}/lessons/${chapterIndex}/${subtopicIndex}/generate${
          options?.includeAudio ? "?includeAudio=1" : ""
        }`,
        {
          method: "POST",
          body: options?.includeAudio ? { includeAudio: true } : undefined,
          token,
          timeoutMs: options?.includeAudio ? 180_000 : 90_000,
        },
      ),

    generateAudio: (lessonId: string, token: string) =>
      apiFetch<LessonScript>(
        `/api/lessons/${encodeURIComponent(lessonId)}/audio`,
        {
          method: "POST",
          token,
          timeoutMs: 180_000,
        },
      ),

    explain: (
      lessonId: string,
      slideId: string,
      action: LessonExplainAction,
      token: string,
    ) =>
      apiFetch<LessonExplainResponse>(
        `/api/lessons/${encodeURIComponent(lessonId)}/explain`,
        {
          method: "POST",
          body: { slideId, action },
          token,
          timeoutMs: 30_000,
        },
      ),

    generateKnowledgeQuiz: (
      courseId: string,
      chapterIndex: number,
      upToSubtopicIndex: number,
      token: string,
    ) =>
      apiFetch<ChapterKnowledgeQuizPayload>(
        `/api/courses/${encodeURIComponent(courseId)}/chapters/${chapterIndex}/knowledge-quiz`,
        {
          method: "POST",
          body: { upToSubtopicIndex, count: 4 },
          token,
          timeoutMs: 90_000,
        },
      ),

    gradeKnowledgeQuiz: (
      courseId: string,
      chapterIndex: number,
      payload: {
        questions: MixedQuizQuestion[];
        answers: MixedQuizAnswer[];
      },
      token: string,
    ) =>
      apiFetch<MixedQuizGradeResult>(
        `/api/courses/${encodeURIComponent(courseId)}/chapters/${chapterIndex}/knowledge-quiz/grade`,
        {
          method: "POST",
          body: payload,
          token,
          timeoutMs: 90_000,
        },
      ),
  },

  audio: {
    voiceInput: (
      payload: {
        base64: string;
        mimeType: string;
        mode: VoiceInputMode;
        questionPrompt?: string;
        existingText?: string;
      },
      token: string,
    ) =>
      apiFetch<VoiceInputResult>("/api/audio/voice-input", {
        method: "POST",
        body: payload,
        token,
        timeoutMs: 90_000,
      }),
  },
};
