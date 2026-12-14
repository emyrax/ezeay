import { create } from "zustand";
import { friendlyError, webApi } from "../lib/api";
import { readJSON, writeJSON } from "../lib/storage";
import type { Course } from "../types/course";
import type { GenerateCourseInput } from "../types/courseGeneration";

const COURSE_STORAGE_KEY = "yuinx_courses_v1";

function placeholderCourse(input: GenerateCourseInput): Course {
  return {
    id: `generating_${Date.now()}`,
    title: input.title || "Generating...",
    description: input.description,
    category: input.category,
    difficulty: input.difficulty,
    totalChapters: 0,
    rewardXp: 0,
    icon: "sparkles",
    creatorId: "",
    creatorName: input.creatorName,
    creatorAvatar: input.creatorAvatar,
    createdAt: new Date().toISOString(),
  };
}

function persistCourses(courses: Course[]): void {
  writeJSON(COURSE_STORAGE_KEY, courses);
}

interface CourseStore {
  courses: Course[];
  loaded: boolean;
  loading: boolean;
  generating: boolean;
  error: string | null;
  fetchCourses: (
    userId: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  getCourseById: (id: string) => Course | undefined;
  generateCourse: (
    input: GenerateCourseInput,
    getToken: () => Promise<string | null>,
  ) => void;
  generateThumbnail: (
    courseId: string,
    prompt: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  togglePin: (
    id: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  toggleFavorite: (
    id: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  setCourseVisibility: (
    id: string,
    isPublic: boolean,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  upsertCourse: (course: Course) => Promise<void>;
  deleteCourse: (
    id: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  myCourses: (userId: string) => Course[];
  retry: () => Promise<void>;
  reset: () => void;
}

let lastFetchParams: {
  userId: string;
  getToken: () => Promise<string | null>;
} | null = null;

export const useCourseStore = create<CourseStore>((set, get) => ({
  courses: [],
  loaded: false,
  loading: false,
  generating: false,
  error: null,

  reset: () =>
    set({
      courses: [],
      loaded: false,
      loading: false,
      generating: false,
      error: null,
    }),

  fetchCourses: async (userId, getToken) => {
    if (get().loading) return;

    lastFetchParams = { userId, getToken };
    set({ loading: true, error: null });

    const stored = readJSON<Course[]>(COURSE_STORAGE_KEY);
    if (stored) {
      const snapshotIds = new Set(stored.map((c) => c.id));
      const kept = get().courses.filter((c) => !snapshotIds.has(c.id));
      set({ courses: [...kept, ...stored], loaded: true, loading: false });
    }

    const token = await getToken();
    if (token && userId) {
      try {
        const result = await webApi.getCourses(userId, token);
        const serverIds = new Set(result.map((c) => c.id));
        const retained = get().courses.filter(
          (c) =>
            !c.id.startsWith("generating_") &&
            c.creatorId !== userId &&
            !serverIds.has(c.id),
        );
        const livePlaceholders = get().courses.filter((c) =>
          c.id.startsWith("generating_"),
        );
        const merged = [...livePlaceholders, ...result, ...retained];
        writeJSON(COURSE_STORAGE_KEY, merged);
        set({ courses: merged, loaded: true, loading: false, error: null });
        return;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Could not reach the server.";
        console.warn("[CourseStore] API fetch failed:", message);
        set((state) => ({
          loaded: true,
          loading: false,
          error: state.courses.length === 0 ? message : null,
        }));
        return;
      }
    }

    if (!get().loaded) {
      set({ loaded: true, loading: false, courses: [] });
    }
  },

  getCourseById: (id) => get().courses.find((c) => c.id === id),

  generateCourse: (input, getToken) => {
    const state = get();
    if (state.generating) return;
    if (state.courses.some((c) => c.id.startsWith("generating_"))) return;

    const placeholder = placeholderCourse(input);

    set((state) => ({
      courses: [placeholder, ...state.courses],
      generating: true,
      error: null,
    }));

    (async () => {
      try {
        const token = await getToken();
        if (!token) {
          set((state) => ({
            courses: state.courses.filter((c) => c.id !== placeholder.id),
            generating: false,
            error: "Not authenticated",
          }));
          return;
        }

        const result = await webApi.generateCourse(input, token);
        const course = result.course as Course;

        set((state) => {
          const placeholderStillPresent = state.courses.some(
            (c) => c.id === placeholder.id,
          );
          return {
            courses: placeholderStillPresent
              ? state.courses.map((c) =>
                  c.id === placeholder.id ? course : c,
                )
              : [course, ...state.courses],
            generating: false,
            error: null,
          };
        });

        persistCourses(get().courses);

        if (course.thumbnailPrompt) {
          get().generateThumbnail(course.id, course.thumbnailPrompt, getToken);
        }
      } catch (err) {
        console.error("[CourseStore] generateCourse failed:", err);
        set((state) => ({
          courses: state.courses.filter((c) => c.id !== placeholder.id),
          generating: false,
          error: friendlyError(err, "Failed to generate course"),
        }));
      }
    })();
  },

  generateThumbnail: async (courseId, prompt, getToken) => {
    try {
      const token = await getToken();
      if (!token) return;

      const result = await webApi.generateCourseThumbnail(
        courseId,
        prompt,
        token,
      );

      set((state) => ({
        courses: state.courses.map((c) =>
          c.id === courseId ? { ...c, thumbnailUrl: result.thumbnailUrl } : c,
        ),
      }));

      persistCourses(get().courses);
    } catch (err) {
      console.error("[CourseStore] generateThumbnail failed:", err);
    }
  },

  togglePin: async (id, getToken) => {
    const current = get().courses.find((c) => c.id === id);
    const next = !current?.pinned;
    set((state) => ({
      courses: state.courses.map((c) =>
        c.id === id ? { ...c, pinned: next } : c,
      ),
    }));
    persistCourses(get().courses);

    if (id.startsWith("generating_")) return;
    const token = await getToken();
    if (!token) return;
    try {
      await webApi.updateCourseFlags(id, { pinned: next }, token);
    } catch (err) {
      console.error("[CourseStore] togglePin failed:", err);
      get().retry();
    }
  },

  toggleFavorite: async (id, getToken) => {
    const current = get().courses.find((c) => c.id === id);
    const next = !current?.favorite;
    set((state) => ({
      courses: state.courses.map((c) =>
        c.id === id ? { ...c, favorite: next } : c,
      ),
    }));
    persistCourses(get().courses);

    if (id.startsWith("generating_")) return;
    const token = await getToken();
    if (!token) return;
    try {
      await webApi.updateCourseFlags(id, { favorite: next }, token);
    } catch (err) {
      console.error("[CourseStore] toggleFavorite failed:", err);
      get().retry();
    }
  },

  setCourseVisibility: async (id, isPublic, getToken) => {
    const current = get().courses.find((c) => c.id === id);
    const prev = current?.isPublic;
    set((state) => ({
      courses: state.courses.map((c) =>
        c.id === id ? { ...c, isPublic } : c,
      ),
    }));
    persistCourses(get().courses);

    if (id.startsWith("generating_")) return;
    const token = await getToken();
    if (!token) return;
    try {
      const updated = await webApi.updateCourseFlags(id, { isPublic }, token);
      set((state) => ({
        courses: state.courses.map((c) => (c.id === id ? updated : c)),
      }));
      persistCourses(get().courses);
    } catch (err) {
      console.error("[CourseStore] setCourseVisibility failed:", err);
      set((state) => ({
        courses: state.courses.map((c) =>
          c.id === id ? { ...c, isPublic: prev } : c,
        ),
      }));
      persistCourses(get().courses);
    }
  },

  upsertCourse: async (course) => {
    set((state) => {
      const exists = state.courses.some((c) => c.id === course.id);
      return {
        courses: exists
          ? state.courses.map((c) => (c.id === course.id ? course : c))
          : [course, ...state.courses],
      };
    });
    persistCourses(get().courses);
  },

  deleteCourse: async (id, getToken) => {
    if (!id.startsWith("generating_")) {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      await webApi.deleteCourse(id, token);
    }
    set((state) => ({
      courses: state.courses.filter((c) => c.id !== id),
    }));
    persistCourses(get().courses);
  },

  myCourses: (userId) =>
    get()
      .courses.filter(
        (c) => c.creatorId === userId || c.id.startsWith("generating_"),
      )
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)),

  retry: async () => {
    if (lastFetchParams) {
      await get().fetchCourses(
        lastFetchParams.userId,
        lastFetchParams.getToken,
      );
    }
  },
}));
