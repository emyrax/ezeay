"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import {
  ApiError,
  friendlyError,
  webApi,
  type ApiUserProfile,
  type DashboardStats,
  type MeResponse,
} from "./api";
import { buildSignupProfile } from "./onboarding/signup";
import { answersToProfileUpdates } from "./onboarding/merge";
import {
  DRAFT_STORAGE_KEY,
  PENDING_STORAGE_KEY,
  parsePendingOnboarding,
} from "./onboarding/wizardDraft";
import type { PendingOnboarding } from "../types/onboarding";

function readPendingOnboarding(): PendingOnboarding | null {
  if (typeof window === "undefined") return null;
  try {
    return parsePendingOnboarding(
      window.localStorage.getItem(PENDING_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

function clearPendingOnboarding(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_STORAGE_KEY);
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface ProfileContextValue {
  profile: ApiUserProfile | null;
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
  save: (updates: Record<string, unknown>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const [profile, setProfile] = useState<ApiUserProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const fetchingRef = useRef(false);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  useEffect(() => {
    if (!isLoaded) {
      setLoading(true);
      return;
    }

    if (!isSignedIn || !user) {
      setProfile(null);
      setStats(null);
      setError(null);
      setLoading(false);
      return;
    }

    if (fetchingRef.current) return;
    fetchingRef.current = true;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = await getToken();
        if (!token) throw new Error("Your session expired. Please sign in again.");

        const pending = readPendingOnboarding();

        let data: MeResponse;
        try {
          data = await webApi.getMe(token);
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) {
            const created = await webApi.createProfile(
              user.id,
              buildSignupProfile(
                {
                  displayName:
                    user.fullName ||
                    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
                    "Scholar",
                  email: user.primaryEmailAddress?.emailAddress ?? "",
                  photoURL: user.imageUrl || null,
                },
                pending,
                null,
              ),
              token,
            );
            if (pending) clearPendingOnboarding();
            setProfile(created);
            setStats(null);
            return;
          }
          throw err;
        }

        if (pending && !data.profile.onBoarded) {
          const updates = {
            ...answersToProfileUpdates(pending.answers),
            onBoarded: true,
          };
          await webApi.updateProfile(data.profile.uid, updates, token);
          clearPendingOnboarding();
          setProfile({ ...data.profile, ...updates } as ApiUserProfile);
          setStats(data.stats);
          return;
        }

        setProfile(data.profile);
        setStats(data.stats);
      } catch (err) {
        setError(friendlyError(err));
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    })();
  }, [isLoaded, isSignedIn, user, getToken, tick]);

  const save = useCallback(
    async (updates: Record<string, unknown>) => {
      if (!profile) {
        throw new Error("Profile not loaded. Please wait a moment and try again.");
      }
      const token = await getToken();
      if (!token) {
        throw new Error("Your session expired. Please sign in again.");
      }
      try {
        await webApi.updateProfile(profile.uid, updates, token);
        setProfile((current) =>
          current ? ({ ...current, ...updates } as ApiUserProfile) : current,
        );
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : "Failed to save profile.";
        throw new Error(msg);
      }
    },
    [profile, getToken],
  );

  return (
    <ProfileContext.Provider value={{ profile, stats, loading, error, reload, save }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used within a ProfileProvider");
  return context;
}
