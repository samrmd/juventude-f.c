import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db, auth } from '../firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firebaseErrors';

export type Position = 'Goleiro' | 'Zagueiro' | 'Lateral' | 'Meio-Campo' | 'Atacante';

export interface Player {
  id: string;
  name: string;
  nickname: string;
  position: Position;
  number: number;
  level: number; // 1-5
  photo?: string;
  stats: {
    goals: number;
    assists: number;
    cards: { yellow: number; red: number };
    matchesPlayed: number;
  };
  financial: {
    balance: number; // Positive = paid in advance, Negative = debt
    history: PaymentRecord[];
  };
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  type: 'payment' | 'charge';
  description: string;
}

export interface Match {
  id: string;
  date: string;
  location: string;
  opponent?: string;
  type: 'society' | 'field' | 'futsal';
  playersPerSide: 5 | 6 | 7 | 8 | 9 | 10 | 11;
  lineup: {
    teamA: string[]; // Player IDs
    teamB: string[]; // Player IDs
  };
  attendance: {
    [playerId: string]: 'confirmed' | 'declined' | 'maybe' | 'pending';
  };
  score?: { teamA: number; teamB: number };
  mvp?: string; // Player ID
}

interface AppState {
  players: Player[];
  matches: Match[];
  teamStats: { wins: number; draws: number; losses: number };
  isAuthReady: boolean;
  isAdmin: boolean;
  setAuthReady: (ready: boolean) => void;
  setAdmin: (isAdmin: boolean) => void;
  setPlayers: (players: Player[]) => void;
  setMatches: (matches: Match[]) => void;
  setTeamStats: (stats: { wins: number; draws: number; losses: number }) => void;
  addPlayer: (player: Omit<Player, 'id' | 'stats' | 'financial'>) => Promise<void>;
  updatePlayer: (id: string, updates: Partial<Player>) => Promise<void>;
  deletePlayer: (id: string) => Promise<void>;
  addMatch: (match: Omit<Match, 'id'>) => Promise<void>;
  updateMatch: (id: string, updates: Partial<Match>) => Promise<void>;
  deleteMatch: (id: string) => Promise<void>;
  updateAttendance: (matchId: string, playerId: string, status: Match['attendance'][string]) => Promise<void>;
  addPayment: (playerId: string, amount: number, description: string) => Promise<void>;
  addCharge: (playerId: string, amount: number, description: string) => Promise<void>;
  updateTeamStats: (stats: Partial<{ wins: number; draws: number; losses: number }>) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  players: [],
  matches: [],
  teamStats: { wins: 0, draws: 0, losses: 0 },
  isAuthReady: false,
  isAdmin: false,
  setAuthReady: (ready) => set({ isAuthReady: ready }),
  setAdmin: (isAdmin) => set({ isAdmin }),
  setPlayers: (players) => set({ players }),
  setMatches: (matches) => set({ matches }),
  setTeamStats: (stats) => set({ teamStats: stats }),

  addPlayer: async (playerData) => {
    if (!get().isAdmin) return;
    const newPlayer: Player = {
      ...playerData,
      id: uuidv4(),
      stats: { goals: 0, assists: 0, cards: { yellow: 0, red: 0 }, matchesPlayed: 0 },
      financial: { balance: 0, history: [] },
    };
    try {
      await setDoc(doc(db, `teams/juventude-fc/players`, newPlayer.id), newPlayer);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `teams/juventude-fc/players`);
    }
  },

  updatePlayer: async (id, updates) => {
    if (!get().isAdmin) return;
    const player = get().players.find(p => p.id === id);
    if (!player) return;
    const updatedPlayer = { ...player, ...updates };
    try {
      await setDoc(doc(db, `teams/juventude-fc/players`, id), updatedPlayer);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teams/juventude-fc/players`);
    }
  },

  deletePlayer: async (id) => {
    if (!get().isAdmin) return;
    try {
      await deleteDoc(doc(db, `teams/juventude-fc/players`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `teams/juventude-fc/players`);
    }
  },

  addMatch: async (matchData) => {
    if (!get().isAdmin) return;
    const newMatch: Match = { ...matchData, id: uuidv4() };
    try {
      await setDoc(doc(db, `teams/juventude-fc/matches`, newMatch.id), newMatch);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `teams/juventude-fc/matches`);
    }
  },

  updateMatch: async (id, updates) => {
    if (!get().isAdmin) return;
    const match = get().matches.find(m => m.id === id);
    if (!match) return;
    const updatedMatch = { ...match, ...updates };
    try {
      await setDoc(doc(db, `teams/juventude-fc/matches`, id), updatedMatch);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teams/juventude-fc/matches`);
    }
  },

  deleteMatch: async (id) => {
    if (!get().isAdmin) return;
    try {
      await deleteDoc(doc(db, `teams/juventude-fc/matches`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `teams/juventude-fc/matches`);
    }
  },

  updateAttendance: async (matchId, playerId, status) => {
    if (!get().isAdmin) return;
    const match = get().matches.find(m => m.id === matchId);
    if (!match) return;
    const updatedMatch = {
      ...match,
      attendance: { ...match.attendance, [playerId]: status }
    };
    try {
      await setDoc(doc(db, `teams/juventude-fc/matches`, matchId), updatedMatch);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teams/juventude-fc/matches`);
    }
  },

  addPayment: async (playerId, amount, description) => {
    if (!get().isAdmin) return;
    const player = get().players.find(p => p.id === playerId);
    if (!player) return;
    const updatedPlayer = {
      ...player,
      financial: {
        balance: player.financial.balance + amount,
        history: [
          ...player.financial.history,
          { id: uuidv4(), date: new Date().toISOString(), amount, type: 'payment' as const, description }
        ]
      }
    };
    try {
      await setDoc(doc(db, `teams/juventude-fc/players`, playerId), updatedPlayer);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teams/juventude-fc/players`);
    }
  },

  addCharge: async (playerId, amount, description) => {
    if (!get().isAdmin) return;
    const player = get().players.find(p => p.id === playerId);
    if (!player) return;
    const updatedPlayer = {
      ...player,
      financial: {
        balance: player.financial.balance - amount,
        history: [
          ...player.financial.history,
          { id: uuidv4(), date: new Date().toISOString(), amount, type: 'charge' as const, description }
        ]
      }
    };
    try {
      await setDoc(doc(db, `teams/juventude-fc/players`, playerId), updatedPlayer);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teams/juventude-fc/players`);
    }
  },

  updateTeamStats: async (stats) => {
    if (!get().isAdmin) return;
    const newStats = { ...get().teamStats, ...stats };
    try {
      await setDoc(doc(db, `teams/juventude-fc/stats`, 'teamStats'), newStats);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `teams/juventude-fc/stats`);
    }
  },
}));

