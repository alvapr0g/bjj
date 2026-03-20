export type Belt = 'White' | 'Blue' | 'Purple' | 'Brown' | 'Black';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  belt?: Belt;
  stripeCount?: number;
  joinDate?: string;
}

export interface ClassLog {
  id?: string;
  uid: string;
  date: string;
  techniqueName: string;
  description: string;
  intensity: number;
  duration: number;
  notes: string;
}

export interface Technique {
  id?: string;
  uid: string;
  name: string;
  category: string;
  description: string;
  videoUrl?: string;
  difficulty: Difficulty;
  tags: string[];
}
