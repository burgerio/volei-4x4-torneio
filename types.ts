
export interface Player {
  name: string;
}

export interface Team {
  id: string;
  name: string;
  players: string[];
  wins: number;
  losses: number;
  pointsScored: number;
  pointsConceded: number;
}

export interface Match {
  id: number;
  team1Id: string;
  team2Id: string;
  score1: number;
  score2: number;
  status: 'pending' | 'ongoing' | 'finished';
}

export type AppState = 'setup' | 'tournament' | 'results';
