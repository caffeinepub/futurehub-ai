import { Button } from "@/components/ui/button";
import { Coins } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface LuckyNumberProps {
  coins: number;
  isVIP: boolean;
  onResult: (delta: number) => void;
}

export default function LuckyNumber({
  coins,
  isVIP,
  onResult,
}: LuckyNumberProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [bet, setBet] = useState(10);
  const [drawn, setDrawn] = useState<number | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const handlePlay = () => {
    if (!selected) {
      toast.error("Pick a number first!");
      return;
    }
    if (!isVIP && coins < bet) {
      toast.error("Not enough coins!");
      return;
    }

    setIsDrawing(true);
    setDrawn(null);
    setResultMsg(null);

    // Animate rolling number
    let ticks = 0;
    const interval = setInterval(() => {
      setDrawn(Math.floor(Math.random() * 9) + 1);
      ticks++;
      if (ticks >= 15) {
        clearInterval(interval);
        const finalNum = Math.floor(Math.random() * 9) + 1;
        setDrawn(finalNum);
        setIsDrawing(false);

        const diff = Math.abs(finalNum - selected);
        let multiplier = 0;
        if (diff === 0) multiplier = 10;
        else if (diff === 1) multiplier = 2;

        if (multiplier === 0) {
          const loss = isVIP ? 0 : bet;
          onResult(-loss);
          setResultMsg(isVIP ? "No match" : `-${loss} coins`);
          toast.error(`Drew ${finalNum}. No match. Lost ${loss} coins.`);
        } else {
          const winAmount = bet * multiplier;
          const delta = isVIP ? winAmount : winAmount - bet;
          onResult(delta);
          const label =
            multiplier === 10
              ? `🎯 Exact match! 10x — +${winAmount} coins!`
              : `±1 close! 2x — +${winAmount} coins`;
          setResultMsg(label);
          if (multiplier === 10) toast.success(label, { duration: 5000 });
          else toast.success(label);
        }
      }
    }, 100);
  };

  const BET_OPTIONS = [5, 10, 25, 50];

  return (
    <div className="bg-casino-card rounded-2xl p-6 card-glow">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-bold text-white text-xl">
            🎯 Lucky Number
          </h3>
          <p className="text-muted-foreground text-xs mt-1">
            Pick 1-9, match exactly for 10x!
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

      {/* Number grid */}
      <div className="grid grid-cols-9 gap-1.5 mb-6">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            data-ocid={`lucky.num.${n}.toggle`}
            onClick={() => setSelected(n)}
            className={`aspect-square rounded-xl text-lg font-extrabold transition-all ${
              selected === n
                ? "gradient-casino text-white scale-110 neon-glow"
                : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-white"
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      {/* Draw result */}
      <div className="flex justify-center mb-6">
        <div className="w-24 h-24 rounded-full bg-casino-dark border-4 border-border flex items-center justify-center">
          {drawn !== null ? (
            <motion.span
              key={drawn}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="font-display font-extrabold text-4xl text-casino-gold"
            >
              {drawn}
            </motion.span>
          ) : (
            <span className="text-muted-foreground text-2xl">?</span>
          )}
        </div>
      </div>

      {/* Payout info */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-muted/40 rounded-lg p-2 text-center">
          <div className="text-casino-gold font-bold">10x</div>
          <div className="text-muted-foreground text-xs">Exact match</div>
        </div>
        <div className="bg-muted/40 rounded-lg p-2 text-center">
          <div className="text-white font-bold">2x</div>
          <div className="text-muted-foreground text-xs">±1 off</div>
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
              data-ocid={`lucky.bet.${b}.toggle`}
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
        data-ocid="lucky.primary_button"
        onClick={handlePlay}
        disabled={isDrawing || !selected || (!isVIP && coins < bet)}
        className="w-full gradient-casino border-0 text-white font-bold hover:opacity-90 neon-glow"
      >
        {isDrawing ? "Drawing..." : `Play (${bet} coins)`}
      </Button>
    </div>
  );
}
