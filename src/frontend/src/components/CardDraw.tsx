import { Button } from "@/components/ui/button";
import { Coins } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface CardDrawProps {
  coins: number;
  isVIP: boolean;
  onResult: (delta: number) => void;
}

type Suit = "♠" | "♥" | "♦" | "♣";
type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

const SUITS: Suit[] = ["♠", "♥", "♦", "♣"];
const RANKS: Rank[] = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

function getMultiplier(rank: Rank): number {
  if (rank === "A") return 10;
  if (["J", "Q", "K"].includes(rank)) return 3;
  if (["7", "8", "9"].includes(rank)) return 2;
  return 0;
}

function getCardColor(suit: Suit): string {
  return suit === "♥" || suit === "♦" ? "text-red-400" : "text-white";
}

export default function CardDraw({ coins, isVIP, onResult }: CardDrawProps) {
  const [bet, setBet] = useState(10);
  const [isFlipping, setIsFlipping] = useState(false);
  const [drawnCard, setDrawnCard] = useState<{ rank: Rank; suit: Suit } | null>(
    null,
  );
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);

  const canPlay = isVIP || coins >= bet;

  const handleDraw = () => {
    if (isFlipping) return;
    if (!canPlay) {
      toast.error("Not enough coins!");
      return;
    }

    const rank = RANKS[Math.floor(Math.random() * RANKS.length)];
    const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
    const multiplier = getMultiplier(rank);

    setIsFlipping(true);
    setFlipped(false);
    setDrawnCard(null);
    setResultMsg(null);

    setTimeout(() => {
      setDrawnCard({ rank, suit });
      setFlipped(true);
    }, 300);

    setTimeout(() => {
      setIsFlipping(false);
      if (multiplier === 0) {
        const loss = isVIP ? 0 : bet;
        onResult(-loss);
        setResultMsg(isVIP ? "No win this time" : `-${loss} coins`);
        toast.error(`${rank}${suit} — No win. Lost ${loss} coins.`);
      } else {
        const winAmount = bet * multiplier;
        const delta = isVIP ? winAmount : winAmount - bet;
        onResult(delta);
        setResultMsg(`+${winAmount} coins (${multiplier}x)`);
        toast.success(
          `${rank}${suit} — ${multiplier}x win! +${winAmount} coins`,
        );
      }
    }, 900);
  };

  const BET_OPTIONS = [5, 10, 25, 50, 100];

  return (
    <div className="bg-casino-card rounded-2xl p-6 card-glow">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-bold text-white text-xl">
            🃏 Card Draw
          </h3>
          <p className="text-muted-foreground text-xs mt-1">
            Draw a card and win big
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

      {/* Card flip area */}
      <div className="flex justify-center mb-6">
        <div className="relative w-28 h-40" style={{ perspective: "600px" }}>
          <motion.div
            animate={{ rotateY: flipped ? 0 : 180 }}
            transition={{ duration: 0.5 }}
            style={{ transformStyle: "preserve-3d" }}
            className="w-full h-full relative"
          >
            {/* Front */}
            <div
              className="absolute inset-0 bg-white rounded-xl flex flex-col items-center justify-center shadow-xl"
              style={{ backfaceVisibility: "hidden" }}
            >
              {drawnCard ? (
                <>
                  <span
                    className={`text-4xl font-extrabold ${getCardColor(drawnCard.suit)}`}
                  >
                    {drawnCard.rank}
                  </span>
                  <span className={`text-3xl ${getCardColor(drawnCard.suit)}`}>
                    {drawnCard.suit}
                  </span>
                </>
              ) : (
                <span className="text-4xl">🃏</span>
              )}
            </div>
            {/* Back */}
            <div
              className="absolute inset-0 gradient-casino rounded-xl flex items-center justify-center shadow-xl"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <span className="text-5xl">🎴</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Payout table */}
      <div className="grid grid-cols-3 gap-2 mb-6 text-center">
        {[
          { label: "Ace", mult: "10x", color: "text-casino-gold" },
          { label: "J/Q/K", mult: "3x", color: "text-white" },
          { label: "7-9", mult: "2x", color: "text-muted-foreground" },
        ].map((row) => (
          <div key={row.label} className="bg-muted/40 rounded-lg p-2">
            <div className={`font-bold text-sm ${row.color}`}>{row.mult}</div>
            <div className="text-muted-foreground text-xs">{row.label}</div>
          </div>
        ))}
      </div>

      {/* Bet selector */}
      <div className="mb-4">
        <p className="text-muted-foreground text-xs mb-2">Bet Amount</p>
        <div className="flex gap-2 flex-wrap">
          {BET_OPTIONS.map((b) => (
            <button
              key={b}
              type="button"
              data-ocid={`card-draw.bet.${b}.toggle`}
              onClick={() => setBet(b)}
              className={`px-3 py-1 rounded-lg text-sm font-bold transition-all ${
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
              resultMsg.startsWith("+")
                ? "text-casino-gold"
                : "text-destructive"
            }`}
          >
            {resultMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        data-ocid="card-draw.primary_button"
        onClick={handleDraw}
        disabled={isFlipping || (!isVIP && coins < bet)}
        className="w-full gradient-casino border-0 text-white font-bold hover:opacity-90 neon-glow"
      >
        {isFlipping ? "Drawing..." : `Draw Card (${bet} coins)`}
      </Button>
    </div>
  );
}
