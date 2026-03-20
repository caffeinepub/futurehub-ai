import CardDraw from "@/components/CardDraw";
import DiceRoll from "@/components/DiceRoll";
import JackpotSlots from "@/components/JackpotSlots";
import LuckyNumber from "@/components/LuckyNumber";
import SpinWheel from "@/components/SpinWheel";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGameState } from "@/hooks/useGameState";
import type { Winner } from "@/hooks/useGameState";
import {
  ChevronRight,
  Coins,
  Crown,
  ExternalLink,
  Settings,
  Shield,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Twitter", href: "https://twitter.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "YouTube", href: "https://youtube.com" },
];

const COIN_PACKAGES = [
  {
    id: "small",
    label: "Small",
    desc: "Perfect for starters",
    coins: 100,
    price: "\u20B910",
    highlight: false,
  },
  {
    id: "medium",
    label: "Medium",
    desc: "Most popular choice",
    coins: 500,
    price: "\u20B950",
    highlight: true,
  },
  {
    id: "mega",
    label: "Mega",
    desc: "Great value pack",
    coins: 1000,
    price: "\u20B9100",
    highlight: false,
  },
  {
    id: "ultra",
    label: "Ultra",
    desc: "Best value, max coins",
    coins: 5000,
    price: "\u20B9500",
    highlight: false,
  },
];

const SUBSCRIPTION_PLANS = [
  {
    id: "basic",
    name: "Basic",
    price: "\u20B999",
    period: "month",
    coins: 200,
    badge: "Bronze VIP",
    badgeColor: "gradient-bronze",
    highlight: false,
    perks: [
      "200 coins/month",
      "Bronze VIP badge",
      "Access to all games",
      "Daily spin bonus",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "\u20B9299",
    period: "month",
    coins: 1000,
    badge: "Gold VIP",
    badgeColor: "gradient-gold",
    highlight: true,
    perks: [
      "1000 coins/month",
      "Gold VIP badge",
      "3x spin rewards",
      "Priority support",
      "VIP chat room",
    ],
  },
  {
    id: "vip-unlimited",
    name: "VIP Unlimited",
    price: "\u20B9999",
    period: "month",
    coins: 999999,
    badge: "Platinum",
    badgeColor: "gradient-platinum",
    highlight: false,
    perks: [
      "Unlimited coins",
      "Platinum badge",
      "All games free",
      "Free daily spins",
      "Owner access",
    ],
  },
];

const VIP_TIERS = [
  {
    name: "Bronze",
    min: 100,
    gradient: "gradient-bronze",
    perks: [
      "Access to all games",
      "Daily spin bonus",
      "Bronze badge",
      "Community chat",
    ],
  },
  {
    name: "Silver",
    min: 500,
    gradient: "gradient-silver",
    perks: [
      "All Bronze perks",
      "2x spin rewards",
      "Silver badge",
      "Priority support",
    ],
  },
  {
    name: "Gold",
    min: 2000,
    gradient: "gradient-gold",
    perks: [
      "All Silver perks",
      "3x spin rewards",
      "Gold badge",
      "VIP chat room",
    ],
  },
  {
    name: "Platinum",
    min: 10000,
    gradient: "gradient-platinum",
    perks: [
      "All Gold perks",
      "Free spins daily",
      "Platinum badge",
      "Owner access",
    ],
  },
];

const FOOTER_LINKS = [
  {
    title: "Game",
    links: ["Spin Wheel", "Dice Roll", "Leaderboard", "Jackpot", "Rewards"],
  },
  { title: "Community", links: ["Chat Rooms", "VIP Club", "Events", "Forum"] },
  {
    title: "Support",
    links: ["FAQ", "Contact Us", "Responsible Gaming", "Help Center"],
  },
];

const GAME_TABS = [
  { id: "spin", label: "Spin Wheel", emoji: "🎡" },
  { id: "dice", label: "Dice Roll", emoji: "🎲" },
  { id: "cards", label: "Card Draw", emoji: "🃏" },
  { id: "slots", label: "Jackpot Slots", emoji: "🎰" },
  { id: "lucky", label: "Lucky Number", emoji: "🎯" },
];

function formatTime(ts: number) {
  const diff = Date.now() - ts;
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return `${Math.floor(diff / 3600000)}h ago`;
}

function CoinIcon({ size = 16 }: { size?: number }) {
  return <Coins size={size} className="inline text-casino-gold" />;
}

function AdminPanel({ onClose }: { onClose: () => void }) {
  const [stripeKey, setStripeKey] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (stripeKey.startsWith("sk_")) {
      setSaved(true);
      toast.success("Stripe configuration saved!");
    } else {
      toast.error("Enter a valid Stripe secret key (starts with sk_)");
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        className="bg-casino-card border-border text-white max-w-md"
        data-ocid="admin.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-white flex items-center gap-2">
            <Settings size={16} className="text-casino-gold" /> Admin Settings
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Configure Stripe payment integration
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <label
              htmlFor="stripe-key-input"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Stripe Secret Key
            </label>
            <Input
              id="stripe-key-input"
              data-ocid="admin.stripe_key.input"
              type="password"
              placeholder="sk_live_... or sk_test_..."
              value={stripeKey}
              onChange={(e) => setStripeKey(e.target.value)}
              className="bg-muted border-border text-white placeholder:text-muted-foreground"
            />
          </div>
          {saved && (
            <div
              data-ocid="admin.success_state"
              className="text-xs text-green-400 flex items-center gap-1"
            >
              <Shield size={12} /> Stripe configured successfully
            </div>
          )}
          <Button
            data-ocid="admin.save.primary_button"
            onClick={handleSave}
            className="w-full gradient-casino border-0 text-white font-bold"
          >
            Save Configuration
          </Button>
          <Button
            data-ocid="admin.cancel_button"
            variant="ghost"
            onClick={onClose}
            className="w-full text-muted-foreground hover:text-white"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function App() {
  const {
    state,
    login,
    logout,
    spin,
    addCoins,
    addCoinsFromSubscription,
    getVipTier,
    leaderboard,
  } = useGameState();
  const [phone, setPhone] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinTarget, setSpinTarget] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [stripeModal, setStripeModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<
    (typeof COIN_PACKAGES)[0] | null
  >(null);
  const [subscriptionModal, setSubscriptionModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<
    (typeof SUBSCRIPTION_PLANS)[0] | null
  >(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const pendingResultRef = useRef<{ reward: number | "JACKPOT" } | null>(null);

  const vipTier = getVipTier(state.coins);
  const isAdmin = state.phone === "9022892295";

  const handleLogin = () => {
    if (phone.length < 10) {
      setLoginError("Please enter a valid 10-digit phone number.");
      return;
    }
    login(phone);
    toast.success(
      phone === "9022892295"
        ? "\uD83D\uDD25 VIP Access Granted!"
        : "Welcome to Salsa Jackpot!",
    );
  };

  const handleSpin = () => {
    if (isSpinning) return;
    const result = spin();
    if (!result) {
      toast.error("Not enough coins! Buy more to spin.");
      return;
    }
    pendingResultRef.current = { reward: result.reward };
    setSpinTarget(result.segmentIndex);
    setIsSpinning(true);
    setLastResult(null);
  };

  const handleSpinComplete = useCallback(() => {
    setIsSpinning(false);
    const pending = pendingResultRef.current;
    if (!pending) return;
    const isJackpot = pending.reward === "JACKPOT";
    const label = isJackpot
      ? `\uD83C\uDF89 JACKPOT! You won ${state.jackpot} coins!`
      : `+${pending.reward} coins!`;
    setLastResult(label);
    if (isJackpot) toast.success(label, { duration: 5000 });
    else toast.success(label);
    pendingResultRef.current = null;
  }, [state.jackpot]);

  const handleBuyCoins = (pkg: (typeof COIN_PACKAGES)[0]) => {
    setSelectedPackage(pkg);
    setStripeModal(true);
  };

  const handleSubscribe = (plan: (typeof SUBSCRIPTION_PLANS)[0]) => {
    setSelectedPlan(plan);
    setSubscriptionModal(true);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  if (!state.isLoggedIn) {
    return (
      <div className="min-h-screen gradient-casino flex items-center justify-center p-4">
        <Toaster />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-casino-card rounded-2xl p-8 w-full max-w-md card-glow"
        >
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">\uD83D\uDD25</div>
            <h1 className="text-3xl font-display font-extrabold text-white uppercase tracking-tight">
              Salsa Jackpot
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Enter your phone number to start spinning
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 bg-muted/50 rounded-full px-3 py-1.5">
              <span className="text-muted-foreground text-xs">Your ID:</span>
              <span className="font-mono text-casino-gold text-xs font-bold tracking-wider uid-glow">
                {state.uid}
              </span>
            </div>
          </div>
          <div className="space-y-4" data-ocid="login.section">
            <Input
              data-ocid="login.input"
              type="tel"
              placeholder="Enter 10-digit phone number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setLoginError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className="bg-muted border-border text-white placeholder:text-muted-foreground h-12"
              maxLength={10}
            />
            {loginError && (
              <p
                data-ocid="login.error_state"
                className="text-destructive text-sm"
              >
                {loginError}
              </p>
            )}
            <Button
              data-ocid="login.submit_button"
              onClick={handleLogin}
              className="w-full h-12 gradient-casino border-0 text-white font-bold text-base hover:opacity-90 neon-glow"
            >
              Login &amp; Play \uD83C\uDFB0
            </Button>
          </div>
          <p className="text-center text-muted-foreground text-xs mt-6">
            18+ only. Play responsibly.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster />

      {/* HEADER */}
      <header
        className="sticky top-0 z-50 bg-casino-dark border-b border-border"
        data-ocid="nav.section"
      >
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-full gradient-casino flex items-center justify-center text-xl">
              \uD83D\uDD25
            </div>
            <div className="hidden sm:block">
              <div className="font-display font-extrabold text-white text-lg leading-none">
                Salsa
              </div>
              <div className="font-display font-extrabold text-casino-gold text-lg leading-none">
                Jackpot
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5">
            {["home", "games", "subscribe", "vip", "leaderboard"].map(
              (section) => (
                <button
                  type="button"
                  key={section}
                  data-ocid={`nav.${section}.link`}
                  onClick={() => scrollTo(section)}
                  className="text-sm font-medium text-muted-foreground hover:text-white capitalize transition-colors"
                >
                  {section}
                </button>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* UID display */}
            <div className="hidden lg:flex items-center gap-1 bg-muted/40 rounded-full px-2.5 py-1">
              <span className="font-mono text-casino-gold text-xs font-bold tracking-wider uid-glow">
                {state.uid}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 bg-muted/60 rounded-full px-3 py-1.5">
              <CoinIcon size={14} />
              <span className="text-casino-gold font-bold text-sm">
                {state.coins.toLocaleString()}
              </span>
            </div>

            {state.isVIP && (
              <Badge className="hidden sm:flex gradient-gold border-0 text-[oklch(0.1_0_0)] text-xs font-bold">
                <Crown size={10} className="mr-1" /> VIP
              </Badge>
            )}

            <Avatar className="w-8 h-8 gradient-casino">
              <AvatarFallback className="bg-transparent text-white text-xs">
                {state.phone.slice(-2)}
              </AvatarFallback>
            </Avatar>

            {isAdmin && (
              <button
                type="button"
                data-ocid="nav.admin.open_modal_button"
                onClick={() => setAdminOpen(true)}
                className="text-muted-foreground hover:text-casino-gold transition-colors"
                title="Admin Settings"
              >
                <Settings size={16} />
              </button>
            )}

            <Button
              data-ocid="nav.buy_coins.primary_button"
              onClick={() => scrollTo("buy-coins")}
              size="sm"
              className="bg-white text-[oklch(0.1_0_0)] font-bold text-xs hover:bg-white/90 hidden sm:flex"
            >
              BUY COINS
            </Button>
            <Button
              data-ocid="nav.logout.button"
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-muted-foreground hover:text-white text-xs"
            >
              Exit
            </Button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        id="home"
        className="gradient-casino py-16 md:py-24"
        data-ocid="hero.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="flex justify-center">
              <SpinWheel
                targetSegment={spinTarget}
                isSpinning={isSpinning}
                onSpinComplete={handleSpinComplete}
              />
            </div>

            <div className="text-center md:text-left">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="font-display font-extrabold text-white uppercase text-4xl md:text-5xl leading-tight"
              >
                Spin The Hottest Wheel &amp; Win Big!
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-white/80 text-base mt-4 leading-relaxed"
              >
                Land on Jackpot &amp; win big! Each spin costs just 10 coins.
                VIP players spin free!
              </motion.p>

              {lastResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 bg-white/10 rounded-xl px-5 py-3 inline-block"
                >
                  <span className="text-casino-gold font-display font-extrabold text-xl">
                    {lastResult}
                  </span>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 flex flex-wrap gap-3 justify-center md:justify-start"
              >
                <Button
                  data-ocid="hero.spin.primary_button"
                  onClick={handleSpin}
                  disabled={isSpinning || (!state.isVIP && state.coins < 10)}
                  className="gradient-gold border-0 text-[oklch(0.1_0_0)] font-extrabold text-lg px-8 h-13 hover:opacity-90 neon-glow"
                >
                  {isSpinning ? "Spinning..." : "SPIN NOW"}
                </Button>
                <Button
                  data-ocid="hero.subscribe.secondary_button"
                  onClick={() => scrollTo("subscribe")}
                  variant="outline"
                  className="border-white/40 text-white hover:bg-white/10 font-bold"
                >
                  Subscribe
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-6 flex items-center gap-4 justify-center md:justify-start text-white/70 text-sm"
              >
                <span className="flex items-center gap-1">
                  <CoinIcon size={14} /> {state.coins.toLocaleString()} coins
                </span>
                <span className="flex items-center gap-1">
                  <Crown size={14} className="text-casino-gold" /> {vipTier}{" "}
                  tier
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* GAMES TABS */}
      <section
        id="games"
        className="gradient-near-black py-16"
        data-ocid="games.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display font-bold text-white text-3xl md:text-4xl mb-3">
              Money Games
            </h2>
            <p className="text-muted-foreground text-sm">
              5 games — bet your coins and multiply them fast
            </p>
          </div>

          <Tabs defaultValue="spin" data-ocid="games.tab">
            <TabsList className="grid grid-cols-5 w-full mb-8 bg-casino-dark border border-border h-auto p-1">
              {GAME_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  data-ocid={`games.${tab.id}.tab`}
                  className="flex flex-col items-center gap-0.5 py-2 px-1 text-xs font-bold data-[state=active]:bg-casino-card data-[state=active]:text-casino-gold"
                >
                  <span className="text-lg">{tab.emoji}</span>
                  <span className="hidden sm:block">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="spin">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="flex justify-center">
                  <SpinWheel
                    targetSegment={spinTarget}
                    isSpinning={isSpinning}
                    onSpinComplete={handleSpinComplete}
                  />
                </div>
                <div className="bg-casino-card rounded-2xl p-6 card-glow">
                  <h3 className="font-display font-bold text-white text-xl mb-2">
                    🎡 Spin Wheel
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Spin and win up to Jackpot! Costs 10 coins per spin.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {["10", "20", "50", "100", "200", "JACKPOT"].map((r) => (
                      <div
                        key={r}
                        className="bg-muted/40 rounded-lg px-3 py-2 text-center"
                      >
                        <span
                          className={`font-bold text-sm ${r === "JACKPOT" ? "text-casino-gold" : "text-white"}`}
                        >
                          {r}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Button
                    data-ocid="games.spin.primary_button"
                    onClick={handleSpin}
                    disabled={isSpinning || (!state.isVIP && state.coins < 10)}
                    className="w-full gradient-casino border-0 text-white font-bold hover:opacity-90 neon-glow"
                  >
                    {isSpinning ? "Spinning..." : "Spin (10 coins)"}
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="dice">
              <DiceRoll
                coins={state.coins}
                isVIP={state.isVIP}
                onResult={(delta) => addCoins(delta)}
              />
            </TabsContent>

            <TabsContent value="cards">
              <CardDraw
                coins={state.coins}
                isVIP={state.isVIP}
                onResult={(delta) => addCoins(delta)}
              />
            </TabsContent>

            <TabsContent value="slots">
              <JackpotSlots
                coins={state.coins}
                isVIP={state.isVIP}
                onResult={(delta) => addCoins(delta)}
              />
            </TabsContent>

            <TabsContent value="lucky">
              <LuckyNumber
                coins={state.coins}
                isVIP={state.isVIP}
                onResult={(delta) => addCoins(delta)}
              />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* SUBSCRIPTION PLANS */}
      <section
        id="subscribe"
        className="gradient-casino py-16"
        data-ocid="subscribe.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-white text-3xl md:text-4xl mb-3">
              Subscription Plans
            </h2>
            <p className="text-white/70 text-sm">
              Get monthly coins, VIP badges &amp; exclusive perks via Stripe
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6" data-ocid="subscribe.list">
            {SUBSCRIPTION_PLANS.map((plan, i) => (
              <motion.div
                key={plan.id}
                data-ocid={`subscribe.item.${i + 1}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`bg-casino-card rounded-2xl overflow-hidden card-glow flex flex-col ${
                  plan.highlight ? "ring-2 ring-casino-gold scale-105" : ""
                }`}
              >
                {plan.highlight && (
                  <div className="gradient-gold px-4 py-2 text-center">
                    <span className="text-[oklch(0.1_0_0)] text-xs font-extrabold uppercase tracking-wider">
                      ⭐ Most Popular
                    </span>
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${plan.badgeColor} text-[oklch(0.1_0_0)] text-xs font-bold w-fit mb-4`}
                  >
                    <Crown size={12} /> {plan.badge}
                  </div>
                  <h3 className="font-display font-extrabold text-white text-2xl">
                    {plan.name}
                  </h3>
                  <div className="mt-3 mb-5">
                    <span className="font-display font-extrabold text-4xl text-white">
                      {plan.price}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      /{plan.period}
                    </span>
                  </div>
                  <ul className="space-y-2 mb-6 flex-1">
                    {plan.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <Star size={12} className="text-casino-gold shrink-0" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                  <Button
                    data-ocid={`subscribe.${plan.id}.primary_button`}
                    onClick={() => handleSubscribe(plan)}
                    className={`w-full border-0 text-white font-bold hover:opacity-90 ${
                      plan.highlight
                        ? "gradient-gold text-[oklch(0.1_0_0)]"
                        : "gradient-casino"
                    }`}
                  >
                    <Shield size={14} className="mr-2" />
                    Subscribe via Stripe
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERBOARD */}
      <section
        id="leaderboard"
        className="gradient-near-black py-16"
        data-ocid="leaderboard.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display font-bold text-white text-3xl md:text-4xl mb-3">
              Leaderboard
            </h2>
            <p className="text-muted-foreground text-sm">
              Top players this week
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 bg-casino-card rounded-2xl overflow-hidden card-glow">
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <Trophy size={16} className="text-casino-gold" />
                <h3 className="font-display font-bold text-white text-lg">
                  Top Players
                </h3>
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground w-12">
                      Rank
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Player
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Spins
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Winnings
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry, i) => (
                    <TableRow
                      key={entry.username}
                      data-ocid={`leaderboard.item.${i + 1}`}
                      className="border-border hover:bg-muted/20"
                    >
                      <TableCell>
                        <span
                          className={`font-bold ${
                            entry.rank === 1
                              ? "text-casino-gold"
                              : entry.rank === 2
                                ? "text-white"
                                : "text-muted-foreground"
                          }`}
                        >
                          #{entry.rank}
                        </span>
                      </TableCell>
                      <TableCell className="text-white font-medium">
                        {entry.username}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {entry.spins}
                      </TableCell>
                      <TableCell className="text-casino-gold font-bold">
                        <CoinIcon size={12} /> {entry.winnings.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="space-y-6">
              <div className="bg-casino-card rounded-2xl p-5 card-glow">
                <h3 className="font-display font-bold text-white text-lg mb-4 flex items-center gap-2">
                  <Trophy size={16} className="text-casino-gold" /> Recent
                  Winners
                </h3>
                <div className="space-y-3" data-ocid="recent-winners.list">
                  {state.recentWinners
                    .slice(0, 6)
                    .map((w: Winner, i: number) => (
                      <div
                        key={w.id}
                        data-ocid={`recent-winners.item.${i + 1}`}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar className="w-7 h-7">
                            <AvatarFallback className="bg-muted text-xs text-white">
                              {w.username.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-white text-xs font-medium">
                              {w.username}
                            </div>
                            <div className="text-muted-foreground text-xs">
                              {formatTime(w.timestamp)}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            w.amount === "JACKPOT"
                              ? "text-casino-gold"
                              : "text-white"
                          }`}
                        >
                          {w.amount === "JACKPOT"
                            ? "\uD83C\uDF89 JACKPOT"
                            : `+${w.amount}`}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="bg-casino-card rounded-2xl p-5 card-glow gradient-casino">
                <h3 className="font-display font-bold text-white text-lg mb-3 flex items-center gap-2">
                  <Zap size={16} className="text-casino-gold" /> Current Jackpot
                </h3>
                <div className="text-center">
                  <div className="font-display font-extrabold text-4xl text-casino-gold coin-glow flex items-center justify-center gap-2">
                    <CoinIcon size={32} />
                    {state.jackpot.toLocaleString()}
                  </div>
                  <p className="text-white/70 text-xs mt-2">
                    Grows by 50 coins each spin!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VIP TIERS */}
      <section
        id="vip"
        className="gradient-near-black py-16"
        data-ocid="vip.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-white text-3xl md:text-4xl mb-3">
              VIP Tiers
            </h2>
            <p className="text-muted-foreground text-sm">
              Accumulate coins to unlock exclusive rewards
            </p>
            <div className="mt-3">
              <Badge className="gradient-casino border-0 text-white text-sm px-4 py-1">
                Your tier: <strong className="ml-1">{vipTier}</strong>
              </Badge>
            </div>
          </div>

          <div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
            data-ocid="vip.list"
          >
            {VIP_TIERS.map((tier, i) => {
              const isActive = vipTier === tier.name;
              return (
                <motion.div
                  key={tier.name}
                  data-ocid={`vip.item.${i + 1}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`bg-casino-card rounded-2xl overflow-hidden card-glow ${
                    isActive ? "ring-2 ring-casino-gold" : ""
                  }`}
                >
                  <div className={`${tier.gradient} px-5 py-4`}>
                    <h3 className="font-display font-extrabold text-[oklch(0.1_0_0)] text-xl">
                      {tier.name}
                    </h3>
                    <p className="text-[oklch(0.2_0_0)] text-xs font-medium">
                      {tier.min.toLocaleString()}+ coins
                    </p>
                  </div>
                  <div className="p-5 space-y-2">
                    {tier.perks.map((perk) => (
                      <div
                        key={perk}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <Star size={12} className="text-casino-gold shrink-0" />
                        {perk}
                      </div>
                    ))}
                    {isActive && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <Badge className="gradient-gold border-0 text-[oklch(0.1_0_0)] text-xs">
                          <Crown size={10} className="mr-1" /> Current Tier
                        </Badge>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BUY COINS */}
      <section
        id="buy-coins"
        className="gradient-casino py-16"
        data-ocid="buy-coins.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-white text-3xl md:text-4xl mb-3">
              Buy Coins
            </h2>
            <p className="text-white/70 text-sm">
              Securely via Stripe — instant delivery
            </p>
          </div>

          <div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
            data-ocid="buy-coins.list"
          >
            {COIN_PACKAGES.map((pkg, i) => (
              <motion.div
                key={pkg.id}
                data-ocid={`buy-coins.item.${i + 1}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`bg-casino-card rounded-2xl p-6 card-glow flex flex-col ${
                  pkg.highlight ? "ring-2 ring-white" : ""
                }`}
              >
                {pkg.highlight && (
                  <Badge className="self-start mb-3 bg-white text-[oklch(0.1_0_0)] text-xs font-bold">
                    Most Popular
                  </Badge>
                )}
                <h3 className="font-display font-bold text-white text-xl">
                  {pkg.label}
                </h3>
                <p className="text-muted-foreground text-xs mt-1">{pkg.desc}</p>
                <div className="mt-4 mb-6">
                  <div className="font-display font-extrabold text-4xl text-white">
                    {pkg.price}
                  </div>
                  <div className="text-casino-gold font-bold text-sm flex items-center gap-1 mt-1">
                    <CoinIcon size={14} /> {pkg.coins.toLocaleString()} Coins
                  </div>
                </div>
                <Button
                  data-ocid={`buy-coins.${pkg.id}.primary_button`}
                  onClick={() => handleBuyCoins(pkg)}
                  className="mt-auto w-full gradient-casino border-0 text-white font-bold hover:opacity-90 flex items-center gap-2"
                >
                  <Shield size={14} /> Buy via Stripe
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="bg-casino-dark border-t border-border py-12"
        data-ocid="footer.section"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-5 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full gradient-casino flex items-center justify-center text-xl">
                  \uD83D\uDD25
                </div>
                <div>
                  <div className="font-display font-extrabold text-white text-lg leading-none">
                    Salsa Jackpot
                  </div>
                  <div className="text-muted-foreground text-xs">
                    Spin. Win. Repeat.
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                The ultimate spin wheel gaming experience. Play responsibly and
                have fun!
              </p>
              <div className="flex items-center gap-3 mt-4">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors text-muted-foreground text-xs font-bold"
                  >
                    {social.label[0]}
                  </a>
                ))}
              </div>
            </div>

            {FOOTER_LINKS.map((col) => (
              <div key={col.title}>
                <h4 className="font-display font-bold text-white text-sm mb-3">
                  {col.title}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="https://caffeine.ai"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground text-xs hover:text-white transition-colors flex items-center gap-1"
                      >
                        <ChevronRight size={10} />
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-casino-gold" />
              <span className="text-muted-foreground text-xs font-medium">
                18+ Responsible Gaming
              </span>
            </div>
            <p className="text-muted-foreground text-xs">
              \u00A9 {new Date().getFullYear()}. Built with \u2764\uFE0F using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-casino-gold hover:underline inline-flex items-center gap-1"
              >
                caffeine.ai <ExternalLink size={10} />
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* STRIPE BUY COINS MODAL */}
      <AnimatePresence>
        {stripeModal && selectedPackage && (
          <Dialog open={stripeModal} onOpenChange={setStripeModal}>
            <DialogContent
              className="bg-casino-card border-border text-white max-w-sm"
              data-ocid="stripe.dialog"
            >
              <DialogHeader>
                <DialogTitle className="font-display text-white">
                  Complete Purchase
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  You&apos;re buying{" "}
                  <strong className="text-casino-gold">
                    {selectedPackage.coins.toLocaleString()} coins
                  </strong>{" "}
                  for{" "}
                  <strong className="text-white">
                    {selectedPackage.price}
                  </strong>
                  .
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Shield size={28} className="text-casino-gold" />
                </div>
                <p className="text-muted-foreground text-sm mb-4">
                  Secure Stripe checkout — {selectedPackage.price} for{" "}
                  {selectedPackage.coins.toLocaleString()} coins.
                </p>
                <Button
                  data-ocid="stripe.confirm_button"
                  onClick={() => {
                    addCoins(selectedPackage.coins);
                    setStripeModal(false);
                    toast.success(
                      `\u2705 ${selectedPackage.coins.toLocaleString()} coins added!`,
                    );
                  }}
                  className="w-full gradient-casino border-0 text-white font-bold"
                >
                  <Users size={14} className="mr-2" />
                  Simulate Payment (Demo)
                </Button>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Shield size={12} /> Secured by Stripe
              </div>
              <Button
                data-ocid="stripe.cancel_button"
                variant="ghost"
                onClick={() => setStripeModal(false)}
                className="w-full text-muted-foreground hover:text-white mt-1"
              >
                Cancel
              </Button>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>

      {/* SUBSCRIPTION MODAL */}
      <AnimatePresence>
        {subscriptionModal && selectedPlan && (
          <Dialog open={subscriptionModal} onOpenChange={setSubscriptionModal}>
            <DialogContent
              className="bg-casino-card border-border text-white max-w-sm"
              data-ocid="subscribe.dialog"
            >
              <DialogHeader>
                <DialogTitle className="font-display text-white">
                  Subscribe to {selectedPlan.name}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {selectedPlan.price}/month — {selectedPlan.badge}
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 text-center">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full ${selectedPlan.badgeColor} flex items-center justify-center`}
                >
                  <Crown size={28} className="text-[oklch(0.1_0_0)]" />
                </div>
                <p className="text-muted-foreground text-sm mb-2">
                  You&apos;re subscribing to{" "}
                  <strong className="text-white">{selectedPlan.name}</strong>{" "}
                  for{" "}
                  <strong className="text-casino-gold">
                    {selectedPlan.price}/month
                  </strong>
                  .
                </p>
                <ul className="text-left space-y-1 mb-4">
                  {selectedPlan.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Star size={12} className="text-casino-gold shrink-0" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Button
                  data-ocid="subscribe.confirm_button"
                  onClick={() => {
                    const coinAmount =
                      selectedPlan.coins === 999999
                        ? 10000
                        : selectedPlan.coins;
                    addCoinsFromSubscription(coinAmount);
                    setSubscriptionModal(false);
                    toast.success(
                      `\uD83C\uDF89 Subscribed to ${selectedPlan.name}! +${coinAmount} coins added!`,
                      { duration: 5000 },
                    );
                  }}
                  className="w-full gradient-casino border-0 text-white font-bold"
                >
                  <Shield size={14} className="mr-2" />
                  Subscribe via Stripe (Demo)
                </Button>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Shield size={12} /> Secured by Stripe
              </div>
              <Button
                data-ocid="subscribe.cancel_button"
                variant="ghost"
                onClick={() => setSubscriptionModal(false)}
                className="w-full text-muted-foreground hover:text-white mt-1"
              >
                Cancel
              </Button>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>

      {/* ADMIN PANEL */}
      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </div>
  );
}
