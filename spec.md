# FutureHub AI - Games + UID + Stripe Subscription

## Current State
- App has 2 games: Spin Wheel and Dice Roll
- Phone-based login (10-digit phone, stored in localStorage)
- Coin system with VIP tiers (Bronze/Silver/Gold/Platinum)
- Stripe modal exists but is UI-only (no real payment wired)
- No UID display; avatar shows last 2 digits of phone

## Requested Changes (Diff)

### Add
- Auto-generated UID displayed on screen (format: `UID` + 6 random digits, persistent per session via localStorage)
- 3 new game components: Card Draw, Jackpot Slots, Lucky Number
- Games section showing all 5 games with navigation tabs
- Real Stripe subscription plans: Basic (₹99/mo), Pro (₹299/mo), VIP (₹999/mo) -- each tier adds monthly coins and unlocks perks
- Subscription modal using Stripe component (createCheckoutSession)
- Wallet balance prominently displayed alongside UID

### Modify
- Login screen: show auto UID after phone login (phone still used for VIP check)
- Header: show UID + wallet coins prominently
- Games section: tabbed layout with all 5 games
- useGameState: add UID generation logic, add subscription tier state
- Buy Coins section: add Subscription Plans alongside one-time coin packs

### Remove
- Nothing removed; existing Spin Wheel and Dice Roll stay as-is

## Implementation Plan
1. Create `CardDraw.tsx` -- flip a card, bet coins, suit/rank outcomes with multipliers
2. Create `JackpotSlots.tsx` -- 3-reel slot machine, spin reels, match symbols for prizes
3. Create `LuckyNumber.tsx` -- pick 1-9, random draw, exact=10x, near=2x, miss=lose bet
4. Update `useGameState.ts` -- add UID (auto-gen + persist in localStorage), add `addCoinsFromSubscription`
5. Update `App.tsx` -- show UID+wallet in header, tabbed games section with all 5 games, add Subscription Plans with Stripe createCheckoutSession calls
6. Wire Stripe component for subscription checkout
