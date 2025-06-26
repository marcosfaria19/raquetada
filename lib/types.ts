
export interface Player {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: 'player' | 'admin';
  skill: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Game {
  id: string;
  scheduledDate: Date;
  player1Id: string;
  player2Id: string;
  player3Id: string;
  player4Id: string;
  team1Score: number;
  team2Score: number;
  sets?: GameSet[];
  status: 'scheduled' | 'in_progress' | 'finished';
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  player1: Player;
  player2: Player;
  player3: Player;
  player4: Player;
  comments: Comment[];
  reactions: Reaction[];
}

export interface GameSet {
  team1: number;
  team2: number;
  tiebreak?: boolean;
}

export interface Comment {
  id: string;
  content: string;
  gameId: string;
  userId: string;
  createdAt: Date;
  user: Player;
}

export interface Reaction {
  id: string;
  emoji: string;
  gameId: string;
  userId: string;
  createdAt: Date;
  user: Player;
}

export interface PlayerStats {
  playerId: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  setsWon: number;
  setsLost: number;
  setWinRate: number;
  ranking: number;
}

export interface GameFormData {
  sets: GameSet[];
  winner: 'team1' | 'team2';
}
