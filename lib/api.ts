import { clearStoredUserId, getStoredAuthToken, getStoredUserId } from "./user";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ||
  "http://localhost:3001";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const userId = getStoredUserId();
  const token = getStoredAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(userId ? { "x-user-id": userId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    if (
      res.status === 401 &&
      !path.startsWith("/auth/login") &&
      !path.startsWith("/auth/register")
    ) {
      clearStoredUserId();
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/onboarding")
      ) {
        window.location.replace("/onboarding?mode=login");
      }
    }
    const errBody = (await res.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const msg = Array.isArray(errBody?.message)
      ? errBody.message.join(", ")
      : errBody?.message;
    throw new Error(msg || `API ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export type PulseLiftMuscleGroup =
  | "Chest"
  | "Back"
  | "Shoulders"
  | "Arms"
  | "Legs"
  | "Core";

export interface ExerciseSummaryDto {
  id: string;
  slug: string;
  name: string;
  muscleGroup: PulseLiftMuscleGroup;
  equipment: string[];
  image: string | null;
}

export interface ExerciseDto extends ExerciseSummaryDto {
  aliases: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  movementPattern: string[];
  difficulty: string | null;
  mechanic: string | null;
  forceType: string | null;
  description: string;
  instructions: string[];
  video: string | null;
}

export interface WorkoutSet {
  id: string;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExerciseLog {
  exerciseId: string;
  exerciseSlug: string;
  name: string;
  muscleGroup: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  date: string;
  durationMinutes: number;
  totalVolumeKg: number;
  exercises: WorkoutExerciseLog[];
}

export interface WorkoutsResponse {
  workouts: WorkoutSession[];
  summary: {
    workoutsThisWeek: number;
    totalVolumeKg: number;
    lastWorkout: WorkoutSession | null;
  };
}

export type BiologicalSex = "male" | "female" | "other";

export interface BodyProfile {
  id?: string;
  email?: string;
  displayName: string;
  heightCm: number;
  age: number;
  sex: BiologicalSex;
  goal: string;
  weeklyTarget: number;
  onboarded: boolean;
}

export interface AuthResponse {
  token: string;
  user: BodyProfile & { id: string };
}

export interface BodyWeightEntry {
  id: string;
  date: string;
  weightKg: number;
}

export interface BodyWeightSummary {
  latestWeightKg: number | null;
  latestDate: string | null;
  deltaKg: number;
  bmi: number | null;
  bmiCategory: "Underweight" | "Healthy" | "Overweight" | "Obese" | null;
  expectedWeightKg: number;
  healthyMinKg: number;
  healthyMaxKg: number;
  isMovingTowardHealthy: boolean;
}

export interface BodyWeightResponse {
  entries: BodyWeightEntry[];
  profile: BodyProfile;
  summary: BodyWeightSummary;
}

export interface ProgressOverviewResponse {
  selectedExercise: {
    key: string;
    label: string;
    title: string;
    topWeightKg: number;
    deltaWeightKg: number;
    topReps: number;
    deltaReps: number;
    volumeKg: number;
    deltaVolumePct: number;
    series: number[];
  } | null;
  availableExercises: Array<{ key: string; label: string; title: string }>;
  bodyWeight: BodyWeightSummary;
  milestones: Array<{
    id: string;
    title: string;
    detail: string;
    delta: string;
    tone: "secondary" | "tertiary";
  }>;
}

export const api = {
  register: (payload: {
    email: string;
    password: string;
    displayName: string;
    heightCm: number;
    age: number;
    sex: BiologicalSex;
    goal?: string;
    weeklyTarget?: number;
  }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: () => request<{ user: BodyProfile & { id: string } }>("/auth/me"),

  createUser: (payload: {
    displayName: string;
    heightCm: number;
    age: number;
    sex: BiologicalSex;
    goal?: string;
    weeklyTarget?: number;
  }) =>
    request<BodyProfile & { id: string }>("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getUser: (id: string) => request<BodyProfile & { id: string }>(`/users/${id}`),

  updateUser: (id: string, payload: Partial<BodyProfile>) =>
    request<BodyProfile & { id: string }>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteUser: (id: string) =>
    request<{ deleted: boolean }>(`/users/${id}`, {
      method: "DELETE",
    }),

  getExercises: (params?: {
    search?: string;
    muscle?: string;
    equipment?: string;
    limit?: number;
    offset?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set("search", params.search);
    if (params?.muscle && params.muscle !== "All") sp.set("muscle", params.muscle);
    if (params?.equipment) sp.set("equipment", params.equipment);
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.offset) sp.set("offset", String(params.offset));
    const qs = sp.toString();
    return request<{ total: number; items: ExerciseSummaryDto[] }>(
      `/exercises${qs ? `?${qs}` : ""}`,
    );
  },

  getExercise: (idOrSlug: string) =>
    request<ExerciseDto>(`/exercises/${encodeURIComponent(idOrSlug)}`),

  getFavoriteExercises: () => request<string[]>("/exercises/favorites"),

  toggleFavoriteExercise: (slug: string) =>
    request<{ slug: string; favorite: boolean }>(`/exercises/favorites/${slug}`, {
      method: "PUT",
    }),

  getWorkouts: () => request<WorkoutsResponse>("/workouts"),

  createWorkout: (payload: {
    title: string;
    durationMinutes?: number;
    exercises: WorkoutExerciseLog[];
  }) =>
    request<WorkoutSession>("/workouts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getBodyWeight: () => request<BodyWeightResponse>("/body-weight"),

  updateBodyProfile: (payload: Partial<BodyProfile>) =>
    request<BodyProfile>("/body-weight/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  createBodyWeight: (payload: { date?: string; weightKg: number }) =>
    request<BodyWeightEntry>("/body-weight", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateBodyWeight: (id: string, payload: { date?: string; weightKg?: number }) =>
    request<BodyWeightEntry>(`/body-weight/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteBodyWeight: (id: string) =>
    request<{ deleted: boolean }>(`/body-weight/${id}`, {
      method: "DELETE",
    }),

  getProgress: (exercise?: string) =>
    request<ProgressOverviewResponse>(
      `/progress${exercise ? `?exercise=${encodeURIComponent(exercise)}` : ""}`,
    ),
};
