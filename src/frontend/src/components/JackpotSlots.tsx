import { Button } from "@/components/ui/button";
import { Coins } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface JackpotSlotsProps {
  coins: number;
  isVIP: boolean;
  onResult: (delta: number) => void;
}

const SYMBOLS = ["🍒", "🍋", "🍊", "🔔", "💎", "🎰"];

function randomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

export default function JackpotSlots({
  coins,
  isVIP,
  onResult,
}: JackpotSlotsProps) {
  const [bet, setBet] = useState(20);
  const [isSpinning, setIsSpinning] = useState(false);
  const [reels, setReels] = useState(["🎰", "🎰", "🎰"]);
  const [spinReels, setSpinReels] = useState([false, false, false]);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const finalReels = useRef<string[]>([]);

  const handleSpin = () => {
    if (isSpinning) return;
    if (!isVIP && coins < bet) {
      toast.error("Not enough coins!");
      return;
    }

    const r1 = randomSymbol();
    const r2 = randomSymbol();
    const r3 = randomSymbol();
    finalReels.current = [r1, r2, r3];

    setIsSpinning(true);
    setSpinReels([true, true, true]);
    setResultMsg(null);

    // Stop reels sequentially
    setTimeout(() => setSpinReels([false, true, true]), 900);
    setTimeout(() => setSpinReels([false, false, true]), 1400);
    setTimeout(() => {
      setSpinReels([false, false, false]);
      setReels([r1, r2, r3]);

      const allSame = r1 === r2 && r2 === r3;
      const twoSame = r1 === r2 || r2 === r3 || r1 === r3;

      let multiplier = 0;
      if (allSame) multiplier = 20;
      else if (twoSame) multiplier = 2;

      if (multiplier === 0) {
        const loss = isVIP ? 0 : bet;
        onResult(-loss);
        setResultMsg(isVIP ? "No match" : `-${loss} coins`);
        toast.error(`No match — Lost ${loss} coins.`);
      } else {
        const winAmount = bet * multiplier;
        const delta = isVIP ? winAmount : winAmount - bet;
        onResult(delta);
        const label = allSame
          ? `🎉 JACKPOT! ${multiplier}x — +${winAmount} coins!`
          : `2 match! 2x — +${winAmount} coins`;
        setResultMsg(label);
        if (allSame) toast.success(label, { duration: 5000 });
        else toast.success(label);
      }

      setIsSpinning(false);
    }, 1900);
  };

  const BET_OPTIONS = [10, 20, 50, 100];

  return (
    <div className="bg-casino-card rounded-2xl p-6 card-glow">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-bold text-white text-xl">
            🎰 Jackpot Slots
          </h3>
          <p className="text-muted-foreground text-xs mt-1">
            Match 3 for 20x jackpot!
          </p>
        </div>
        <div className="text-right">
          <div className="text-casino-gold font-bold text-sm flex items-center gap-1">
            <Coins size={14} /> {coins.toLocaleString()}
          </div>
          {isVIP && (
            <span className="text-xs text-casino-gold">VIP — free play</span>
          )}
        </div>
      </div>

      {/* Reels */}
      <div className="flex justify-center gap-3 mb-6">
        {[0, 1, 2].map((i) => (
          <div
            key={["reel-left", "reel-center", "reel-right"][i]}
            className="w-20 h-20 bg-casino-dark rounded-xl flex items-center justify-center border-2 border-border overflow-hidden"
          >
            <SpinningReel symbol={reels[i]} spinning={spinReels[i]} />
          </div>
        ))}
      </div>

      {/* Payout info */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        <div className="bg-muted/40 rounded-lg p-3 text-center">
          <div className="text-casino-gold font-bold text-lg">20x</div>
          <div className="text-muted-foreground text-xs">
            3 matching symbols
          </div>
        </div>
        <div className="bg-muted/40 rounded-lg p-3 text-center">
          <div className="text-white font-bold text-lg">2x</div>
          <div className="text-muted-foreground text-xs">
            2 matching symbols
          </div>
        </div>
      </div>

      {/* Bet selector */}
      <div className="mb-4">
        <p className="text-muted-foreground text-xs mb-2">Bet Amount</p>
        <div className="flex gap-2">
          {BET_OPTIONS.map((b) => (
            <button
              key={b}
              type="button"
              data-ocid={`slots.bet.${b}.toggle`}
              onClick={() => setBet(b)}
              className={`flex-1 py-1 rounded-lg text-sm font-bold transition-all ${
                bet === b
                  ? "gradient-casino text-white"
                  : "bg-muted text-muted-foreground hover:text-white"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {resultMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`text-center font-bold text-sm mb-3 ${
              resultMsg.includes("+") ? "text-casino-gold" : "text-destructive"
            }`}
          >
            {resultMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        data-ocid="slots.primary_button"
        onClick={handleSpin}
        disabled={isSpinning || (!isVIP && coins < bet)}
        className="w-full gradient-casino border-0 text-white font-bold hover:opacity-90 neon-glow"
      >
        {isSpinning ? "Spinning..." : `Spin (${bet} coins)`}
      </Button>
    </div>
  );
}

function SpinningReel({
  symbol,
  spinning,
}: { symbol: string; spinning: boolean }) {
  const [display, setDisplay] = useState(symbol);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (spinning) {
      intervalRef.current = setInterval(() => {
        setDisplay(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
      }, 80);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDisplay(symbol);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [spinning, symbol]);

  return (
    <motion.span
      key={spinning ? "spin" : display}
      animate={{ scale: spinning ? [1, 1.1, 1] : 1 }}
      transition={{
        repeat: spinning ? Number.POSITIVE_INFINITY : 0,
        duration: 0.2,
      }}
      className="text-4xl select-none"
    >
      {display}
    </motion.span>
  );
}
