export interface GameVersion {
  id: number;
  slug: string;
  name: string;
  theme: string;
  tags: string[];
  players: string;
  time: string;
  difficulty: "низкая" | "средняя" | "высокая";
  age: number;
  rating: string;
  ratingsCount: number;
  description: string;
  box: string[];
  photo: string;
}

export interface Review {
  id: number;
  author: string;
  score: string;
  text: string;
}

export interface CollectionItem {
  slug: string;
  status: string;
  ok: boolean;
  note: string;
  rating: string;
}

export interface Friend {
  id: number;
  initials: string;
  color: string;
  name: string;
  status: string;
  canInvite: boolean;
}

export interface FriendCandidate {
  id: number;
  initials: string;
  color: string;
  name: string;
  status: string;
}
