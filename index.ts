export type Locale = "uz" | "ru" | "en";
export type Role = "athlete" | "coach" | "organization";
export type Medal = "gold" | "silver" | "bronze" | "none";

export interface User {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: Role | "admin";
  followersCount?: number;
  isVerifiedAccount?: boolean;
  createdAt?: string;
}

export interface AthleteStats { achievements?: number; gold?: number; silver?: number; bronze?: number; competitions?: number }

/** Ommaviy sportchi kartasi (GET /athletes) */
export interface Athlete {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  verified: boolean;
  sport?: string;
  country: string;
  city: string;
  weightCategory: string;
  experienceLevel?: string;
  experienceYears: number;
  age: number | null;
  heightCm: number | null;
  bio: string;
  teamName: string;
  stats: AthleteStats;
}

/** Shaxsiy profil hujjati (GET /users/me/profile) */
export interface MyProfile {
  sport?: string;
  birthDate?: string;
  country?: string;
  city?: string;
  weightCategory?: string;
  heightCm?: number;
  experienceYears?: number;
  experienceLevel?: string;
  bio?: string;
  teamName?: string;
  stats?: AthleteStats;
}

export interface Achievement {
  id: string;
  competitionName: string;
  sport?: string;
  date: string;
  place?: number;
  medal: Medal;
  description?: string;
}

export interface Competition {
  id: string;
  title: string;
  description?: string;
  sport: string;
  date: string;
  endDate?: string;
  registrationDeadline: string;
  location?: { country?: string; city?: string; address?: string };
  maxParticipants?: number;
  participantsCount: number;
  status: string;
  isRegistrationOpen: boolean;
  organizer?: { username: string; firstName: string; lastName: string };
}

export interface Paged<T> {
  success: boolean;
  items: T[];
  pagination: { page: number; limit: number; total: number; pages: number };
}
