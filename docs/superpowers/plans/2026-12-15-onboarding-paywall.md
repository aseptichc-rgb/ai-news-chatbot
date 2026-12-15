# Onboarding Lifetime Offer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-enable the lifetime IAP and show a one-time lifetime offer as onboarding step 4 to app users who have not paid.

**Architecture:** A pure eligibility function (`lib/onboardingOffer.ts`) decides who sees the offer. All purchase/restore logic moves out of `app/settings/page.tsx` into one hook (`lib/useProPurchase.ts`) that both settings and onboarding use. One constant (`lib/constants/billing.ts`) turns purchases on or off.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Vitest, Firebase Auth custom claims.

**Spec:** [docs/superpowers/specs/2026-12-15-onboarding-paywall-design.md](../specs/2026-12-15-onboarding-paywall-design.md)

## Global Constraints

- No new event names. Exposure = `paywall_viewed { source: "onboarding" }`; tap = `purchase_started { platform, source }` with source `"onboarding" | "settings"`.
- Every new UI string exists in ko, en, es, zh dictionaries (`onboarding.offer.*`).
- Price is the store's local string (`getIosProPrice` / `getAndroidProPrice`); when absent, the button shows no price.
- Guests (`isGuest`) never get a buy button: they get "계정 연결하고 구매하기" → `/signup`, in onboarding and settings.
- `markOnboarded` + `onboarding_completed` run before the offer step; leaving the offer never sends the user back to onboarding.
- Settings behaviour is unchanged by the refactor except: purchases enabled, label = `settings.pro.buy` + local price, guest guard.
- CLAUDE.md quality bar: every async path in try/catch, no magic numbers, DRY.

## Review Focus

- Offer step reached and then `refreshUser()` makes `user.onboardedAt` truthy → the redirect effect must not yank the user off step 4 mid-purchase.
- Purchase cancelled → stay on step 4 silently; purchase failed/incomplete → notice, stay.
- Price lookup returns null (Android TWA without Digital Goods) → button still works, no price text.
- Web browser / Toss mini-app → `detectPurchaseEnv()` false → step 4 never shown, finish goes straight home.
- Unmount during native polling (user taps "무료 체험으로 시작" while polling) → poll aborted.

---

### Task 1: Purchase flag and eligibility function

**Files:**
- Create: `lib/constants/billing.ts`, `lib/onboardingOffer.ts`
- Test: `lib/onboardingOffer.test.ts`

**Interfaces:**
- Produces: `PURCHASES_ENABLED: boolean` (true); `shouldShowOnboardingOffer(input: { purchasesEnabled: boolean; purchaseEnv: boolean; paidPro: boolean; skipped: boolean }): boolean`.

- [ ] Tests: true only for `{true, true, false, false}`; false when each of flag off / web (purchaseEnv false) / paid / skipped. Guests are eligible (they see the link button instead).
- [ ] Implement; run `npx vitest run lib/onboardingOffer.test.ts` → PASS.

### Task 2: Shared purchase hook + settings refactor

**Files:**
- Create: `lib/useProPurchase.ts`
- Modify: `app/settings/page.tsx` (remove `waitForNativeEntitlement` + constants, purchase/restore handlers, price/entitlement effect; render from the hook)

**Interfaces:**
- Produces: `useProPurchase(): { available: boolean; price: string | null; proActive: boolean; purchasing: boolean; restoring: boolean; notice: ProNotice | null; clearNotice(): void; purchase(source: PurchaseSource): Promise<boolean>; restore(): Promise<boolean>; needsAccount: boolean }` where `PurchaseSource = "onboarding" | "settings"`, `ProNotice = { title; description?; tone? }`. `purchase`/`restore` resolve true when entitlement is granted.
- `proActive` uses `isPaidPro(readEntitlement(claims))`.
- `needsAccount = isGuest`; `purchase` returns false without starting when `needsAccount` or `!PURCHASES_ENABLED`.

- [ ] Move code verbatim (behaviour preserving), add `source` to `purchase_started`, wrap handler bodies in try/catch/finally.
- [ ] Settings: buy row label `settings.pro.buy`, price on the right; guest row → `onboarding.offer.linkAccount` → `/signup`.
- [ ] `npx tsc --noEmit` clean; `npx vitest run` passes.

### Task 3: Onboarding step 4

**Files:**
- Modify: `app/onboarding/page.tsx`, `lib/i18n/dictionaries/{ko,en,es,zh}.ts`

- [ ] `Step = 0|1|2|3|4`; `goNext` caps at 3 (step 4 is entered only from `finish`).
- [ ] `finish()`: markOnboarded + track as today; if `shouldShowOnboardingOffer(...)` → `setStep(4)` (no refresh yet), else refresh + `/home`.
- [ ] Redirect effect skips while `step === 4`.
- [ ] Step 4 UI per spec copy; `paywall_viewed {source:"onboarding"}` once on entry; buttons: buy (or link account for guests), "무료 체험으로 시작" → refresh + `/home`; restore link. Successful buy/restore → notice then home on dismiss.
- [ ] Header skip and back hidden on step 4.

### Task 4: Verify and ship

- [ ] `npx vitest run`, ESLint on changed files, `npm run build`.
- [ ] Local render check of step 4 eligibility on web (must not show).
- [ ] Commit, push, `git status` clean.
