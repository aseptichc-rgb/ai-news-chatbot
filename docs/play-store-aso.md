# Anima — Google Play Store Listing (ASO)

> Goal: keep the new app from being buried under the well-known "Anima" AI-companion app by
> putting real search keywords into the **3 indexed fields (App name · Short description · Full description)**.
> Google Play has **no separate keyword field** — it indexes these 3 fields + reviews/installs.
> **Store-listing edits need NO AAB rebuild** — they apply on save (search indexing takes hours to a few days).

> **2026-12-15 — message unified across Play · App Store · landing · ads.**
> Lead message: **"Write your dream → get today's step."** (꿈을 적으면 오늘의 한 걸음이 정해진다)
> The user's belief line **"Your future becomes what you believe."** (나의 미래는 내가 믿는 대로 된다)
> stays as one section of the description, not the headline. The search term "affirmations" moved
> from the title into the short description. The App Store copy lives in
> [scripts/ios-update-metadata.mjs](../scripts/ios-update-metadata.mjs) and carries the same message.
>
> Removed on purpose: "One-time purchase — no subscriptions, ever". Pricing may move to a
> subscription; a promise in the listing would have to be broken first. The 14-day free trial
> line replaces it.
>
> Widget: listed as **one feature line only** (Android = home-screen widget). Delete that line before
> pasting if the widget is being dropped.

---

## 1) App name — max 30 chars

Highest search weight. Brand "Anima" + the dream message, clearly separating it from the AI-friend "Anima".

### ✅ EN: `Anima: Step Toward Your Dream`  (29 chars)
### ✅ KO: `Anima: 꿈을 이루는 하루`  (16 chars)

Previous EN title (replaced): `Anima: Daily Affirmations` — strongest keyword, but it told a different
story from the ads and landing page, which all say "dream → today's step".

> Avoid keyword-stuffing the title (policy risk). 1–2 keywords, clean.

---

## 2) Short description — max 80 chars

Indexed + first-impression conversion. Dream hook + the top search keywords.

**EN:**
```
Write your dream, get today's step. Daily affirmations & motivation for it.
```

**KO:**
```
꿈을 적으면 오늘의 한 걸음이 정해져요. 매일의 확언과 동기부여로 끝까지.
```

---

## 3) Full description — max 4000 chars

Keywords woven naturally (no stuffing). Paste as-is.

**EN:**
```
Write your dream. Get today's step toward it.

Anima turns the dream you're chasing into one small step for today — and every morning, a line from your future self to help you take it. No elaborate planner. About a minute a day.

■ Your dream sets today's step
Write the dream you're going after. Anima breaks it into today's actions, small enough that you'll actually do them, and you check each one off with a single tap.

■ Your future becomes what you believe
Your mind moves toward whatever you keep telling it. Write down the person you're becoming, retype that affirmation each morning, and watch your streak grow. Small repetitions become identity.

■ A line from your future self, every morning
Each day's card is shaped by your dream and today's actions, with words from real mentors — from Seneca to modern voices. Never a fabricated quote.

■ End the day with three wins
Each evening, note what went well. It counters negativity bias and lets you see your growth add up, day by day.

■ Starting is the whole thing
Most dreams don't die from a lack of talent. They die because the first step never happens. Make today the first step.

■ What's inside
· Today's actions — your dream, broken into one-tap daily steps
· Daily affirmations — retype your future-self line and build a streak
· Personalized motivation — a daily line matched to your dream and today's goals
· AI coach — ask about your goals and get answers shaped by your dream
· Real mentors, real words — curated quotes, never fabricated
· Three wins journal — give yourself credit every evening
· Home-screen widget — today's line and checklist at a glance
· Gentle reminders — morning and evening, and quiet once you've checked in

■ Calm by design
· No ads, no tracking — we never collect your advertising ID
· 14-day free trial — try everything before you decide
· Four languages — English, 한국어, Español, 中文

Your dream doesn't need a perfect plan. It needs a first step, taken today.

Take it with Anima.
```

**KO:**
```
꿈을 적으세요. 오늘의 한 걸음이 정해집니다.

Anima는 당신이 좇는 꿈을 오늘 할 작은 한 걸음으로 바꾸고, 매일 아침 그 걸음을 떼게 해 줄 미래의 나의 한 마디를 건넵니다. 거창한 계획표는 필요 없어요. 하루 1분이면 충분합니다.

■ 꿈이 오늘의 한 걸음을 정합니다
이루고 싶은 꿈을 적어두면, Anima가 그 꿈을 실제로 해낼 만큼 작은 오늘의 행동으로 나눠 줍니다. 해낸 행동은 한 번만 탭해서 체크하세요.

■ 나의 미래는 내가 믿는 대로 됩니다
마음은 당신이 계속 들려주는 말을 향해 움직입니다. 되어가고 싶은 나를 다짐으로 적어두고 매일 아침 따라 쓰며 연속일을 쌓아 보세요. 작은 반복이 정체성이 됩니다.

■ 매일 아침, 미래의 나의 한 마디
오늘의 카드는 당신의 꿈과 오늘의 행동에 맞춰 만들어지고, 세네카부터 현대의 목소리까지 실존 멘토의 문장이 함께 도착합니다. 지어낸 명언은 없습니다.

■ 잘한 일 3가지로 하루를 마무리
저녁마다 오늘 잘한 일을 적어 보세요. 부정 편향을 누르고, 날마다 쌓이는 성장을 눈으로 확인하게 됩니다.

■ 시작이 전부입니다
대부분의 꿈은 재능이 부족해서 사라지지 않습니다. 첫걸음을 끝내 떼지 못해서 사라집니다. 오늘을 첫걸음으로 만드세요.

■ 이런 것들이 담겨 있어요
· 오늘의 행동 — 꿈을 원탭으로 체크하는 매일의 걸음으로
· 매일의 확언 — 미래의 나를 담은 다짐을 따라 쓰며 연속일 쌓기
· 나에게 맞춘 동기부여 — 꿈과 오늘의 목표에 맞춘 매일의 한 줄
· AI 코치 — 목표에 대해 물으면 내 꿈에 맞춘 답을 건넵니다
· 진짜 멘토의 진짜 문장 — 엄선한 명언만, 지어낸 문장은 없습니다
· 잘한 일 기록 — 저녁마다 스스로에게 공을 돌려주세요
· 홈 화면 위젯 — 오늘의 한 줄과 체크리스트를 한눈에
· 조용한 알림 — 아침과 저녁 한 번씩, 이미 했으면 울리지 않아요

■ 방해하지 않는 설계
· 광고 0, 추적 0 — 광고 식별자를 수집하지 않습니다
· 14일 무료 체험 — 모든 기능을 써 보고 결정하세요
· 4개 언어 — 한국어, English, Español, 中文

당신의 꿈에 완벽한 계획은 필요 없습니다. 오늘 뗀 첫걸음이면 충분합니다.

Anima와 함께 그 걸음을 떼세요.
```

---

## 4) Non-text ASO levers (biggest for a brand-new app)

1. **Early installs & ratings** — the strongest ranking signal. Share the production link
   (`https://play.google.com/store/apps/details?id=com.michaelkim.anima`) to gather first installs & reviews.
2. **Screenshots 1–2** — drive conversion. Lead with "write your dream → today's step" (onboarding
   dream input, then the today tab with checked actions), then the daily card.
3. **Locale** — keep EN (global) and add KO as a separate locale with the KO copy above.
4. **No title stuffing** — policy penalties hurt visibility.

## 5) Where to paste (Play Console)
Grow → Store presence → Main store listing → App name / Short description / Full description → Save
(no rebuild required). For KO: Manage translations → Korean → same three fields.

---

## Appendix) Korean locale notes

- 국내 사용자가 실제로 치는 검색어는 **확언 · 자기확언 · 긍정확언 · 동기부여 · 명언 · 아침 루틴 · 다짐**
  계열이다. 제목에서 빠진 "확언"은 간단한 설명과 본문에 들어 있다.
- 자세한 설명 본문에는 키워드 계열을 자연스럽게 2~3회씩만 노출한다(스터핑 금지).
- 글자 수 제한(30 / 80 / 4000자)은 한글·영문 구분 없이 같다.
- 한국어 로케일을 추가해도 영문 등록정보는 그대로 유지되며, 언어별로 따로 저장해야 반영된다.
