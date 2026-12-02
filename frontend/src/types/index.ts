export type Locale = "uz" | "ru" | "en";
export type Role = "athlete" | "coach" | "organization";
export interface User { _id?: string; id?: string; firstName: string; lastName: string; username: string; email: string; role: Role; avatar?: string; }
export interface Athlete { id: string; name: string; username: string; sport: string; location: string; age: number; weight: number; experience: string; rating: number; initials: string; verified?: boolean; }
