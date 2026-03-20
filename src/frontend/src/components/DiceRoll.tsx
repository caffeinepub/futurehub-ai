import { Button } from "@/components/ui/button";
import { Coins } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const BET_AMOUNTS = [10, 25, 50, 100];

interface DiceRollProps {
  coins: number;
  isVIP: boolean;
  onResult: (delta: number) => void;
}

type RollResultType = "exact" | "near" | "miss";

type ResultState = {
  rolled: number;
  chosen: number;
  delta: number;
  label: string;
  type: RollResultType;
} | null;

export default function DiceRoll({ coins, isVIP, onResult }: DiceRollProps) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [bet, setBet] = useState<number>(10);
  const [rolling, setRolling] = useState(false);
  const [displayFace, setDisplayFace] = useState(0);
  const [result, setResult] = useState<ResultState>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const canRoll = chosen !== null && (isVIP || coins >= bet) && !rolling;

  const clearRollInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => () => clearRollInterval(), [clearRollInterval]);

  const handleRoll = () => {
    if (!canRoll || chosen === null) return;
    setResult(null);
    setRolling(true);

    // Flicker animation
    intervalRef.current = setInterval(() => {
      setDisplayFace(Math.floor(Math.random() * 6));
    }, 80);

    setTimeout(() => {
      clearRollInterval();
      const rolled = Math.floor(Math.random() * 6) + 1; // 1-6
      setDisplayFace(rolled - 1);

      const diff = Math.abs(rolled - chosen);
      let delta = 0;
      let label = "";
      let type: RollResultType = "miss";

      if (diff === 0) {
        delta = bet * 4; // net +4x (win 5x, paid 1x)
        label = `🎯 Exact Match! You won ${bet * 5} coins!`;
        type = "exact";
      } else if (diff === 1) {
        delta = bet; // net +1x (win 2x, paid 1x)
        label = `✨ Near Miss! You won ${bet * 2} coins!`;
        type = "near";
      } else {
        delta = -bet;
        label = `😬 Rolled ${rolled}, you picked ${chosen}. Lost ${bet} coins.`;
        type = "miss";
      }

      setResult({ rolled, chosen, delta, label, type });
      onResult(delta);
      setRolling(false);
    }, 1500);
  };

  return (
    <div className="bg-casino-card rounded-2xl p-6 card-glow w-full max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="font-display font-extrabold text-white text-2xl mb-1">
          🎲 Dice Roll
        </h3>
        <p className="text-muted-foreground text-xs">
          Pick a number, place your bet, roll the dice!
        </p>
      </div>

      {/* Dice display */}
      <div className="flex justify-center mb-8">
        <motion.div
          animate={
            rolling
              ? {
                  rotate: [0, 15, -15, 10, -10, 0],
                  scale: [1, 1.1, 0.95, 1.08, 1],
                }
              : {}
          }
          transition={{
            duration: 0.15,
            repeat: rolling ? Number.POSITIVE_INFINITY : 0,
          }}
          className="w-24 h-24 bg-white/5 border-2 border-casino-gold/30 rounded-2xl flex items-center justify-center text-7xl select-none"
          data-ocid="dice.canvas_target"
        >
          {DICE_FACES[displayFace]}
        </motion.div>
      </div>

      {/* Pick number */}
      <div className="mb-6">
        <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-3">
          Pick a Number
        </p>
        <div className="grid grid-cols-6 gap-2" data-ocid="dice.number.select">
          {[1, 2, 3, 4, 5, 6].map((num) => (
            <button
              type="button"
              key={num}
              data-ocid={`dice.number.${num}.toggle`}
              onClick={() => setChosen(chosen === num ? null : num)}
              disabled={rolling}
              className={`h-12 rounded-xl text-xl font-bold transition-all border-2 disabled:opacity-40 ${
                chosen === num
                  ? "border-casino-gold bg-casino-gold/20 text-casino-gold scale-105 shadow-[0_0_12px_oklch(0.83_0.2_82/0.5)]"
                  : "border-border bg-white/5 text-muted-foreground hover:border-casino-gold/50 hover:text-white"
              }`}
            >
              {DICE_FACES[num - 1]}
            </button>
          ))}
        </div>
      </div>

      {/* Bet selector */}
      <div className="mb-6">
        <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-3">
          Bet Amount
        </p>
        <div className="grid grid-cols-4 gap-2" data-ocid="dice.bet.select">
          {BET_AMOUNTS.map((amount) => (
            <button
              type="button"
              key={amount}
              data-ocid={`dice.bet.${amount}.toggle`}
              onClick={() => setBet(amount)}
              disabled={rolling || (!isVIP && coins < amount)}
              className={`h-10 rounded-xl text-sm font-bold transition-all border-2 disabled:opacity-40 ${
                bet === amount
                  ? "border-casino-gold bg-casino-gold/20 text-casino-gold"
                  : "border-border bg-white/5 text-muted-foreground hover:border-casino-gold/50 hover:text-white"
              }`}
            >
              <Coins size={11} className="inline mr-1 mb-0.5" />
              {amount}
            </button>
          ))}
        </div>
      </div>

      {/* Payout info */}
      <div className="bg-white/5 rounded-xl p-3 mb-5 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-casino-gold font-bold text-sm">5x</p>
          <p className="text-muted-foreground text-xs">Exact Match</p>
        </div>
        <div>
          <p className="text-[oklch(0.7_0.15_160)] font-bold text-sm">2x</p>
          <p className="text-muted-foreground text-xs">±1 Near Miss</p>
        </div>
        <div>
          <p className="text-destructive font-bold text-sm">0x</p>
          <p className="text-muted-foreground text-xs">No Match</p>
        </div>
      </div>

      {/* Roll button */}
      <Button
        data-ocid="dice.roll.primary_button"
        onClick={handleRoll}
        disabled={!canRoll}
        className="w-full h-12 gradient-casino border-0 text-white font-display font-bold text-base hover:opacity-90 disabled:opacity-40 neon-glow"
      >
        {rolling
          ? "Rolling..."
          : chosen === null
            ? "Pick a Number First"
            : `Roll Dice! (${bet} coins)`}
      </Button>

      {!isVIP && coins < bet && chosen !== null && (
        <p
          data-ocid="dice.error_state"
          className="text-destructive text-xs text-center mt-2"
        >
          Not enough coins for this bet!
        </p>
      )}

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.label}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            data-ocid={
              result.type === "miss" ? "dice.error_state" : "dice.success_state"
            }
            className={`mt-4 rounded-xl p-4 text-center border ${
              result.type === "exact"
                ? "bg-casino-gold/10 border-casino-gold/40 text-casino-gold"
                : result.type === "near"
                  ? "bg-[oklch(0.7_0.15_160/0.1)] border-[oklch(0.7_0.15_160/0.4)] text-[oklch(0.7_0.15_160)]"
                  : "bg-destructive/10 border-destructive/40 text-destructive"
            }`}
          >
            <p className="font-bold text-sm">{result.label}</p>
            {result.type !== "miss" && (
              <p className="text-xs mt-1 opacity-70">
                +{result.delta} coins added to your balance
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
