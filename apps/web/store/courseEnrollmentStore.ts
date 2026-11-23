import { create } from "zustand";
import { webApi } from "../lib/api";
import { readJSON, writeJSON } from "../lib/storage";
import type { CourseEnrollment } from "../types/courseEnrollment";

const ENROLLMENT_STORAGE_KEY = "yuinx_enrollments_v1";

interface EnrollmentStore {
  enrollments: CourseEnrollment[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetchEnrollments: (
    userId: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  getEnrollmentForCourse: (courseId: string) => CourseEnrollment | undefined;
  enroll: (
    userId: string,
    courseId: string,
    getToken: () => Promise<string | null>,
  ) => Promise<{ success: boolean; error?: string }>;
  unenroll: (
    enrollmentId: string,
    getToken: () => Promise<string | null>,
  ) => Promise<{ success: boolean; error?: string }>;
  reset: () => void;
}

export const useEnrollmentStore = create<EnrollmentStore>((set, get) => ({
  enrollments: [],
  loaded: false,
  loading: false,
  error: null,

  reset: () =>
    set({ enrollments: [], loaded: false, loading: false, error: null }),

  fetchEnrollments: async (userId, getToken) => {
    if (get().loading) return;

    set({ loading: true, error: null });

    const stored = readJSON<CourseEnrollment[]>(ENROLLMENT_STORAGE_KEY);
    if (stored) {
      set({ enrollments: stored, loaded: true, loading: false });
    }

    const token = await getToken();
    if (token) {
      try {
        const result = await webApi.getEnrollments(userId, token);
        writeJSON(ENROLLMENT_STORAGE_KEY, result);
        set({ enrollments: result, loaded: true, loading: false, error: null });
        return;
      } catch (err) {
        console.error("[EnrollmentStore] API fetch failed:", err);
      }
    }

    if (!get().loaded) {
      set({ loaded: true, loading: false, enrollments: [] });
    }
  },

  getEnrollmentForCourse: (courseId) =>
    get().enrollments.find((e) => e.courseId === courseId),

  enroll: async (userId, courseId, getToken) => {
    const existing = get().enrollments.find(
      (e) => e.courseId === courseId && e.userId === userId,
    );
    if (existing) return { success: true };

    try {
      const token = await getToken();
      if (!token) throw new Error("Not signed in");
      const enrollment = await webApi.enrollCourse(userId, courseId, token);
      const current = get().enrollments;
      const alreadyPresent = current.some(
        (e) =>
          e.id === enrollment.id ||
          (e.courseId === courseId && e.userId === userId),
      );
      const enrollments = alreadyPresent ? current : [...current, enrollment];
      writeJSON(ENROLLMENT_STORAGE_KEY, enrollments);
      set({ enrollments });
      return { success: true };
    } catch (err) {
      console.error("[EnrollmentStore] enroll failed:", err);
      return { success: false, error: "Failed to enroll." };
    }
  },

  unenroll: async (enrollmentId, getToken) => {
    try {
      const token = await getToken();
      if (!token) throw new Error("Not signed in");
      await webApi.unenrollCourse(enrollmentId, token);
      const enrollments = get().enrollments.filter(
        (e) => e.id !== enrollmentId,
      );
      writeJSON(ENROLLMENT_STORAGE_KEY, enrollments);
      set({ enrollments });
      return { success: true };
    } catch (err) {
      console.error("[EnrollmentStore] unenroll failed:", err);
      return { success: false, error: "Failed to un-enroll." };
    }
  },
}));
