import { useCallback, useEffect, useState } from "react";

export interface Winner {
  id: string;
  username: string;
  amount: number | "JACKPOT";
  timestamp: number;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  spins: number;
  winnings: number;
}

export interface GameState {
  isLoggedIn: boolean;
  phone: string;
  coins: number;
  isVIP: boolean;
  jackpot: number;
  recentWinners: Winner[];
  totalSpins: number;
  uid: string;
}

const OWNER_PHONE = "9022892295";
const INITIAL_JACKPOT = 5000;

function getOrCreateUID(): string {
  const saved = localStorage.getItem("fh_uid");
  if (saved) return saved;
  const uid = `UID${Math.floor(Math.random() * 900000 + 100000)}`;
  localStorage.setItem("fh_uid", uid);
  return uid;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, username: "SpinKing99", spins: 342, winnings: 48200 },
  { rank: 2, username: "LuckyDragon", spins: 289, winnings: 37650 },
  { rank: 3, username: "NightRider", spins: 256, winnings: 31400 },
  { rank: 4, username: "GoldRush88", spins: 198, winnings: 24800 },
  { rank: 5, username: "SalsaQueen", spins: 175, winnings: 19200 },
];

const SEED_WINNERS: Winner[] = [
  {
    id: "s1",
    username: "SpinKing99",
    amount: "JACKPOT",
    timestamp: Date.now() - 120000,
  },
  {
    id: "s2",
    username: "LuckyDragon",
    amount: 200,
    timestamp: Date.now() - 240000,
  },
  {
    id: "s3",
    username: "NightRider",
    amount: 100,
    timestamp: Date.now() - 360000,
  },
  {
    id: "s4",
    username: "GoldRush88",
    amount: 50,
    timestamp: Date.now() - 480000,
  },
  {
    id: "s5",
    username: "SalsaQueen",
    amount: 200,
    timestamp: Date.now() - 600000,
  },
];

function loadState(): GameState {
  try {
    const saved = localStorage.getItem("salsa_jackpot_state");
    if (saved) {
      const parsed = JSON.parse(saved) as GameState;
      if (!parsed.uid) parsed.uid = getOrCreateUID();
      return parsed;
    }
  } catch {
    // ignore
  }
  return {
    isLoggedIn: false,
    phone: "",
    coins: 0,
    isVIP: false,
    jackpot: INITIAL_JACKPOT,
    recentWinners: SEED_WINNERS,
    totalSpins: 0,
    uid: getOrCreateUID(),
  };
}

function saveState(state: GameState) {
  localStorage.setItem("salsa_jackpot_state", JSON.stringify(state));
}

export function useGameState() {
  const [state, setState] = useState<GameState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const login = useCallback((phone: string) => {
    const isVIP = phone === OWNER_PHONE;
    setState((prev) => ({
      ...prev,
      isLoggedIn: true,
      phone,
      isVIP,
      coins: isVIP ? 999999 : prev.coins || 100,
    }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isLoggedIn: false,
      phone: "",
      isVIP: false,
    }));
  }, []);

  const spin = useCallback((): {
    reward: number | "JACKPOT";
    segmentIndex: number;
  } | null => {
    if (!state.isVIP && state.coins < 10) return null;

    const rewards: Array<number | "JACKPOT"> = [
      10,
      20,
      50,
      100,
      200,
      "JACKPOT",
    ];
    const idx = Math.floor(Math.random() * rewards.length);
    const reward = rewards[idx];

    setState((prev) => {
      const isJackpotWin = reward === "JACKPOT";
      const coinsWon = isJackpotWin ? prev.jackpot : (reward as number);
      const newCoins = prev.isVIP
        ? prev.coins + coinsWon
        : prev.coins - 10 + coinsWon;

      const newWinner: Winner = {
        id: `w${Date.now()}`,
        username: `User${prev.phone.slice(-4)}`,
        amount: isJackpotWin ? "JACKPOT" : (reward as number),
        timestamp: Date.now(),
      };

      return {
        ...prev,
        coins: newCoins,
        jackpot: isJackpotWin ? INITIAL_JACKPOT : prev.jackpot + 50,
        totalSpins: prev.totalSpins + 1,
        recentWinners: [newWinner, ...prev.recentWinners].slice(0, 10),
      };
    });

    return { reward, segmentIndex: idx };
  }, [state.isVIP, state.coins]);

  const addCoins = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, coins: prev.coins + amount }));
  }, []);

  const addCoinsFromSubscription = useCallback(
    (amount: number) => {
      addCoins(amount);
    },
    [addCoins],
  );

  const getVipTier = (coins: number) => {
    if (coins >= 10000) return "Platinum";
    if (coins >= 2000) return "Gold";
    if (coins >= 500) return "Silver";
    if (coins >= 100) return "Bronze";
    return "None";
  };

  return {
    state,
    login,
    logout,
    spin,
    addCoins,
    addCoinsFromSubscription,
    getVipTier,
    leaderboard: MOCK_LEADERBOARD,
  };
}
