/**
 * App Store Connect — 스토어 문구(메타데이터)를 "꿈을 적으면 오늘의 한 걸음" 메시지로 갱신한다.
 *
 * 문구 원본: 아래 COPY (4개 언어) — 이 파일이 유일한 원본이다. 설명·키워드는 출시된 버전에서 수정할 수
 * 없으므로(Apple 정책) 편집 가능한 새 앱 버전을 만들어 스테이징하고, 심사 없이 즉시 반영되는
 * 프로모션 텍스트만 라이브 버전에 바로 적용한다.
 *
 * 하는 일:
 *   1) 편집 가능한 앱 버전이 없으면 새 버전(기본: 라이브 +1, 예 1.0.2)을 만든다.
 *   2) 그 버전에 en-US·ko·es-ES·zh-Hans 4개 로케일의 설명/키워드/프로모션/릴리스 노트/URL을
 *      업서트한다. (스크린샷이 없는 로케일은 기본 언어 스크린샷으로 자동 폴백된다.)
 *   3) 라이브 버전의 프로모션 텍스트를 새 문구로 즉시 갱신한다 (심사 불필요).
 *
 * 사용:
 *   node scripts/ios-update-metadata.mjs                  # 상태 점검 + 변경 계획만 (아무것도 안 바꿈)
 *   node scripts/ios-update-metadata.mjs --apply          # 실제 적용
 *   node scripts/ios-update-metadata.mjs --apply --version 1.0.2   # 새 버전 번호 지정
 *   node scripts/ios-update-metadata.mjs --apply --no-live-promo   # 라이브 프로모션 텍스트는 건드리지 않음
 *
 * 이후 절차: 새 버전 번호와 같은 마케팅 버전의 빌드를 업로드한 뒤
 *   node scripts/ios-appstore-submit.mjs --submit   ← 빌드를 붙여 심사 제출 (설명 변경도 함께 심사됨)
 *
 * 인증(App Store Connect API 키):
 *   ASC_API_KEY_PATH   (필수) AuthKey_XXXXXXXXXX.p8 파일 경로
 *   ASC_API_KEY_ID     (선택) 기본값 아래 DEFAULT_KEY_ID
 *   ASC_API_ISSUER_ID  (선택) 기본값 아래 DEFAULT_ISSUER_ID
 */
import { readFileSync } from "node:fs";
import { createSign } from "node:crypto";

// ─────────────────────────────── 상수 ───────────────────────────────
// makeToken/api 는 ios-appstore-submit.mjs 와 의도적 중복 — 이 저장소의 배포 스크립트는
// play-*.mjs 와 마찬가지로 파일 하나로 자기완결이 컨벤션이다.
const API = "https://api.appstoreconnect.apple.com";
const BUNDLE_ID = "com.michaelkim.anima";
const PLATFORM = "IOS";

const DEFAULT_KEY_ID = "8ZJ3Y6N6J7";
const DEFAULT_ISSUER_ID = "daa5537d-77cb-44e3-904f-6df67f61ffde";

const JWT_TTL_SEC = 15 * 60;
const HTTP_TIMEOUT_MS = 60_000;
const VERSION_PAGE_LIMIT = 10;
const LOCALIZATION_PAGE_LIMIT = 50;
const NO_CONTENT = 204;
const PREVIEW_CHARS = 40;

/** Apple 필드별 글자 수 상한 — 초과분이 하나라도 있으면 API 호출 전에 REJECT 한다. */
const FIELD_LIMITS = {
  promotionalText: 170,
  keywords: 100,
  description: 4000,
  whatsNew: 4000,
};

const EDITABLE_VERSION_STATES = new Set([
  "PREPARE_FOR_SUBMISSION",
  "DEVELOPER_REJECTED",
  "REJECTED",
  "METADATA_REJECTED",
  "INVALID_BINARY",
]);

const LIVE_VERSION_STATES = new Set(["READY_FOR_DISTRIBUTION", "ACCEPTED"]);

const SUPPORT_URL = "https://my-successful-future.vercel.app";
const MARKETING_URL = "https://my-successful-future.vercel.app";

// ───────────── 문구 (유일한 원본 — docs/app-store-metadata.md 는 이곳을 가리킨다) ─────────────

const COPY = {
  "en-US": {
    promotionalText:
      "Write your dream and Anima turns it into today's step, with a morning line from your future self to help you take it. 14 days free, no ads.",
    keywords:
      "motivation,affirmations,daily quote,goals,habits,widget,self care,dream,mindset",
    whatsNew:
      "Start without an account: try Anima first and link your account later, when you want to keep your records. Onboarding now offers example dreams you can tap to fill in. Share your streak as a card. The morning affirmation notification no longer disappears after a day, and a small in-app card lets you tell us what to improve. Plus small fixes.",
    description: `Write your dream. Get today's step toward it.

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
· Home Screen and Lock Screen widgets — today's line and checklist at a glance
· Gentle reminders — morning and evening, and quiet once you've checked in

■ Calm by design
· No ads, no tracking — we never collect your advertising ID
· 14-day free trial — try everything before you decide
· Four languages — English, 한국어, Español, 中文

Your dream doesn't need a perfect plan. It needs a first step, taken today.

Take it with Anima.`,
  },
  ko: {
    promotionalText:
      "꿈을 적으면 오늘의 한 걸음이 정해지고, 매일 아침 미래의 나의 한 마디가 그 걸음을 밀어 줍니다. 14일 무료, 광고 없음.",
    keywords:
      "동기부여,확언,다짐,명언,목표,습관,위젯,자기계발,꿈,성공,멘토,루틴,마인드셋,긍정,자존감",
    whatsNew:
      "로그인 없이 바로 시작할 수 있어요 — 먼저 써 보고, 기록을 지키고 싶어지면 그때 계정을 연결하세요. 온보딩에서 꿈 예시를 탭해 바로 채울 수 있고, 스트릭을 카드로 공유할 수 있어요. 아침 다짐 알림이 하루 만에 사라지던 문제를 고쳤고, 앱 안에서 짧게 의견을 보낼 수 있는 카드가 생겼어요. 소소한 개선도 함께 했습니다.",
    description: `꿈을 적으세요. 오늘의 한 걸음이 정해집니다.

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
· 홈 화면·잠금화면 위젯 — 오늘의 한 줄과 체크리스트를 한눈에
· 조용한 알림 — 아침과 저녁 한 번씩, 이미 했으면 울리지 않아요

■ 방해하지 않는 설계
· 광고 0, 추적 0 — 광고 식별자를 수집하지 않습니다
· 14일 무료 체험 — 모든 기능을 써 보고 결정하세요
· 4개 언어 — 한국어, English, Español, 中文

당신의 꿈에 완벽한 계획은 필요 없습니다. 오늘 뗀 첫걸음이면 충분합니다.

Anima와 함께 그 걸음을 떼세요.`,
  },
  "es-ES": {
    promotionalText:
      "Escribe tu sueño y Anima lo convierte en el paso de hoy, con una frase de tu yo del futuro cada mañana para que lo des. 14 días gratis, sin anuncios.",
    keywords:
      "motivación,afirmaciones,frase diaria,metas,hábitos,widget,sueño,mentalidad",
    whatsNew:
      "Empieza sin cuenta: prueba Anima primero y vincula tu cuenta más tarde, cuando quieras conservar tus registros. El onboarding ahora ofrece sueños de ejemplo que puedes tocar para rellenar. Comparte tu racha como una tarjeta. La notificación matutina de la afirmación ya no desaparece al día siguiente, y una pequeña tarjeta dentro de la app te permite decirnos qué mejorar. Además, pequeñas correcciones.",
    description: `Escribe tu sueño. Recibe el paso de hoy hacia él.

Anima convierte el sueño que persigues en un pequeño paso para hoy y, cada mañana, te trae una frase de tu yo del futuro para ayudarte a darlo. Sin agendas complicadas. Cerca de un minuto al día.

■ Tu sueño marca el paso de hoy
Escribe el sueño que persigues. Anima lo divide en las acciones de hoy, tan pequeñas que de verdad las harás, y las marcas con un solo toque.

■ Tu futuro se convierte en lo que crees
La mente se mueve hacia aquello que le repites. Escribe en quién te estás convirtiendo, vuelve a escribir esa afirmación cada mañana y mira crecer tu racha. Las pequeñas repeticiones se convierten en identidad.

■ Una frase de tu yo del futuro, cada mañana
La tarjeta de cada día se basa en tu sueño y en tus acciones de hoy, con palabras de mentores reales, de Séneca a voces actuales. Nunca una cita inventada.

■ Cierra el día con tres logros
Cada noche, anota lo que salió bien. Contrarresta el sesgo negativo y te deja ver cómo tu crecimiento se acumula día a día.

■ Empezar lo es todo
La mayoría de los sueños no mueren por falta de talento. Mueren porque el primer paso nunca ocurre. Haz de hoy ese primer paso.

■ Qué incluye
· Acciones de hoy — tu sueño, dividido en pasos diarios de un toque
· Afirmaciones diarias — reescribe la frase de tu yo del futuro y suma una racha
· Motivación personalizada — una frase diaria según tu sueño y tus metas de hoy
· Coach con IA — pregunta por tus metas y recibe respuestas basadas en tu sueño
· Mentores reales, palabras reales — citas seleccionadas, nunca inventadas
· Diario de tres logros — date el crédito cada noche
· Widgets de pantalla de inicio y bloqueo — la frase y la lista de hoy de un vistazo
· Recordatorios suaves — mañana y noche, y en silencio cuando ya cumpliste

■ Calma por diseño
· Sin anuncios ni rastreo — nunca recopilamos tu identificador de publicidad
· 14 días de prueba gratis — pruébalo todo antes de decidir
· Cuatro idiomas — English, 한국어, Español, 中文

Tu sueño no necesita un plan perfecto. Necesita un primer paso, dado hoy.

Dalo con Anima.`,
  },
  "zh-Hans": {
    promotionalText:
      "写下你的梦想，Anima 会把它变成今天的一步，每天清晨再送上一句来自未来自己的话，助你迈出这一步。14 天免费，无广告。",
    keywords:
      "励志,正能量,每日金句,目标,习惯,小组件,自我提升,梦想,名言,成功,坚持,语录,心态,自律,打卡",
    whatsNew:
      "无需登录即可开始：先用起来，想保留记录时再关联账号。引导页新增可一键填入的梦想示例；连续打卡可以生成卡片分享。修复了晨间肯定语通知第二天消失的问题，并新增应用内简短反馈卡片。另有若干小改进。",
    description: `写下你的梦想，收到今天的一步。

Anima 把你追逐的梦想变成今天的一小步，每天清晨再送上一句来自未来自己的话，帮你迈出这一步。不需要复杂的计划表，每天大约一分钟。

■ 梦想决定今天的一步
写下你想实现的梦想，Anima 会把它拆成今天的行动，小到你真的会去做，完成后轻点一下即可打卡。

■ 你相信什么，就会成为什么
心，会朝着你不断对它说的话前进。写下你正在成为的那个人，每天清晨照着抄写这句肯定语，看着连续天数不断增长。微小的重复，终将成为你的身份。

■ 每天清晨，来自未来自己的一句话
每天的卡片依据你的梦想和今天的行动生成，并附上真实导师的话语——从塞内卡到当代的声音，绝无杜撰的名言。

■ 用三件好事结束一天
每天晚上，记下今天做得好的事。它能对抗负面偏差，让你看见成长一天天累积。

■ 开始，就是一切
大多数梦想不是因为缺乏才华而消亡，而是因为第一步始终没有迈出。把今天当作第一步。

■ 内含什么
· 今日行动——把梦想拆成一键打卡的每日步骤
· 每日肯定语——抄写未来自己的那句话，累积连续天数
· 个性化激励——依据梦想与今日目标的每日一句
· AI 教练——问起你的目标，获得基于你梦想的回答
· 真实导师，真实话语——精选名言，绝不杜撰
· 三件好事日记——每晚给自己应得的肯定
· 主屏与锁屏小组件——今日一句与清单一目了然
· 温和提醒——早晚各一次，已完成就保持安静

■ 以宁静为设计
· 无广告、无追踪——我们从不收集你的广告标识符
· 14 天免费试用——先体验全部功能再决定
· 四种语言——English、한국어、Español、中文

你的梦想不需要完美的计划，只需要今天迈出的第一步。

与 Anima 一起，迈出这一步。`,
  },
};

const log = (msg) => console.log(`[ios-metadata] ${msg}`);

function fail(msg) {
  console.error(`[ios-metadata] REJECT: ${msg}`);
  process.exit(1);
}

const maskId = (id) => (id && id.length > 4 ? `${id.slice(0, 4)}${"*".repeat(id.length - 4)}` : "****");

/** 글자 수는 코드포인트 기준 — 서로게이트 쌍(이모지 등)을 2자로 세는 오차를 막는다. */
const charLen = (s) => [...s].length;

const preview = (s) => {
  const flat = s.replace(/\s+/g, " ").trim();
  return charLen(flat) > PREVIEW_CHARS ? `${[...flat].slice(0, PREVIEW_CHARS).join("")}…` : flat;
};

/** "1.0.1" → "1.0.2". 제안용일 뿐 --version 으로 언제든 덮어쓸 수 있다. */
function suggestNextVersion(current) {
  if (!current) return "1.0.1";
  const parts = current.split(".").map(Number);
  if (parts.some(Number.isNaN)) return "1.0.1";
  while (parts.length < 3) parts.push(0);
  parts[parts.length - 1] += 1;
  return parts.join(".");
}

/** 모든 로케일 문구가 Apple 상한 이내인지 API 호출 전에 검증한다. */
function validateCopy() {
  for (const [locale, fields] of Object.entries(COPY)) {
    for (const [field, limit] of Object.entries(FIELD_LIMITS)) {
      const value = fields[field];
      if (typeof value !== "string" || !value.trim()) {
        fail(`${locale}.${field} 문구가 비어 있습니다.`);
      }
      if (charLen(value) > limit) {
        fail(`${locale}.${field} 가 상한 ${limit}자를 초과합니다 (현재 ${charLen(value)}자).`);
      }
    }
  }
}

// ─────────────────────────────── 인자 ───────────────────────────────
const argv = process.argv.slice(2);
const hasFlag = (name) => argv.includes(name);
function argValue(name) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null;
}

const opts = {
  apply: hasFlag("--apply"),
  versionString: argValue("--version"),
  updateLivePromo: !hasFlag("--no-live-promo"),
};

// ───────────────────────────── ASC 클라이언트 ─────────────────────────────

function makeToken(keyId, issuerId, keyPath) {
  let privateKey;
  try {
    privateKey = readFileSync(keyPath, "utf8");
  } catch (e) {
    fail(`.p8 키를 읽지 못했습니다 (${keyPath}): ${e.message}`);
  }
  const now = Math.floor(Date.now() / 1000);
  const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const header = b64url({ alg: "ES256", kid: keyId, typ: "JWT" });
  const payload = b64url({ iss: issuerId, iat: now, exp: now + JWT_TTL_SEC, aud: "appstoreconnect-v1" });
  const signingInput = `${header}.${payload}`;
  try {
    const signer = createSign("SHA256");
    signer.update(signingInput);
    // ASC 는 JOSE 형식(r||s 고정 64바이트) 서명을 요구한다. DER 이 아니다.
    const sig = signer.sign({ key: privateKey, dsaEncoding: "ieee-p1363" });
    return `${signingInput}.${sig.toString("base64url")}`;
  } catch (e) {
    fail(`.p8 키로 JWT 서명에 실패했습니다 (키 형식이 EC P-256 이 맞는지 확인): ${e.message}`);
  }
}

let TOKEN = null;

async function api(method, path, body, { soft = false } = {}) {
  const url = path.startsWith("http") ? path : API + path;
  const bail = (msg) => {
    if (soft) return null;
    fail(msg);
  };

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(HTTP_TIMEOUT_MS),
    });
  } catch (e) {
    return bail(`네트워크 오류 (${method} ${path}): ${e.message}`);
  }

  const raw = await res.text().catch(() => "");
  if (!res.ok) {
    let detail = raw;
    try {
      const parsed = JSON.parse(raw);
      detail =
        (parsed.errors || [])
          .map((err) => `${err.title}${err.detail ? ` — ${err.detail}` : ""}`)
          .join(" / ") || raw;
    } catch {
      /* 본문이 JSON 이 아니면 원문 그대로 노출한다. */
    }
    return bail(`API ${method} ${path} → ${res.status}: ${detail}`);
  }
  if (res.status === NO_CONTENT || !raw) return {};
  try {
    return JSON.parse(raw);
  } catch (e) {
    return bail(`API 응답을 JSON 으로 파싱하지 못했습니다 (${method} ${path}): ${e.message}`);
  }
}

// ─────────────────────────── 조회/변경 헬퍼 ───────────────────────────

async function fetchApp() {
  const res = await api("GET", `/v1/apps?filter[bundleId]=${encodeURIComponent(BUNDLE_ID)}&limit=1`);
  const app = res.data?.[0];
  if (!app) fail(`번들 ID ${BUNDLE_ID} 인 앱을 찾지 못했습니다. API 키 권한/팀을 확인하세요.`);
  return app;
}

async function fetchVersions(appId) {
  const res = await api(
    "GET",
    `/v1/apps/${appId}/appStoreVersions?filter[platform]=${PLATFORM}&limit=${VERSION_PAGE_LIMIT}`,
  );
  return (res.data || []).map((v) => ({
    id: v.id,
    versionString: v.attributes?.versionString,
    state: v.attributes?.appVersionState ?? v.attributes?.appStoreState,
  }));
}

async function fetchLocalizations(versionId) {
  const res = await api(
    "GET",
    `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations?limit=${LOCALIZATION_PAGE_LIMIT}`,
  );
  return (res.data || []).map((l) => ({
    id: l.id,
    locale: l.attributes?.locale,
    promotionalText: l.attributes?.promotionalText,
  }));
}

async function createVersion(appId, versionString) {
  const res = await api("POST", "/v1/appStoreVersions", {
    data: {
      type: "appStoreVersions",
      attributes: { platform: PLATFORM, versionString },
      relationships: { app: { data: { type: "apps", id: appId } } },
    },
  });
  return { id: res.data.id, versionString, state: res.data.attributes?.appVersionState };
}

/** 편집 버전의 로케일 문구를 업서트한다 — 있으면 PATCH, 없으면 POST. */
async function upsertLocalization(versionId, locale, existing) {
  const attributes = {
    ...COPY[locale],
    supportUrl: SUPPORT_URL,
    marketingUrl: MARKETING_URL,
  };
  if (existing) {
    await api("PATCH", `/v1/appStoreVersionLocalizations/${existing.id}`, {
      data: { type: "appStoreVersionLocalizations", id: existing.id, attributes },
    });
    log(`  · ${locale} 갱신 완료 — "${preview(attributes.description)}"`);
    return;
  }
  await api("POST", "/v1/appStoreVersionLocalizations", {
    data: {
      type: "appStoreVersionLocalizations",
      attributes: { ...attributes, locale },
      relationships: {
        appStoreVersion: { data: { type: "appStoreVersions", id: versionId } },
      },
    },
  });
  log(`  · ${locale} 신규 추가 — "${preview(attributes.description)}"`);
}

// ─────────────────────────────── 메인 ───────────────────────────────

async function main() {
  validateCopy();

  const keyPath = process.env.ASC_API_KEY_PATH;
  if (!keyPath) fail("ASC_API_KEY_PATH 환경변수에 .p8 키 파일 경로를 지정하세요.");
  const keyId = process.env.ASC_API_KEY_ID || DEFAULT_KEY_ID;
  const issuerId = process.env.ASC_API_ISSUER_ID || DEFAULT_ISSUER_ID;
  TOKEN = makeToken(keyId, issuerId, keyPath);
  log(`인증: key ${maskId(keyId)} / issuer ${maskId(issuerId)}`);

  const app = await fetchApp();
  log(`앱: ${app.attributes?.name} (${BUNDLE_ID}) — id ${app.id}`);

  const versions = await fetchVersions(app.id);
  const liveVersion = versions.find((v) => LIVE_VERSION_STATES.has(v.state));
  let editableVersion = versions.find((v) => EDITABLE_VERSION_STATES.has(v.state));

  for (const v of versions) log(`버전: ${v.versionString} — ${v.state}`);

  const targetVersionString =
    opts.versionString ?? editableVersion?.versionString ?? suggestNextVersion(liveVersion?.versionString);

  if (!opts.apply) {
    log("── 변경 계획 (--apply 없이는 아무것도 바꾸지 않습니다) ──");
    if (editableVersion) {
      log(`편집 버전 ${editableVersion.versionString} 에 ${Object.keys(COPY).length}개 로케일 문구 업서트`);
    } else {
      log(`새 버전 ${targetVersionString} 생성 후 ${Object.keys(COPY).length}개 로케일 문구 업서트`);
    }
    if (opts.updateLivePromo && liveVersion) {
      log(`라이브 ${liveVersion.versionString} 프로모션 텍스트 즉시 갱신 (심사 불필요)`);
    }
    log("실행하려면: node scripts/ios-update-metadata.mjs --apply");
    return;
  }

  // 1) 편집 가능한 버전 확보
  if (!editableVersion) {
    editableVersion = await createVersion(app.id, targetVersionString);
    log(`새 앱 버전 생성: ${editableVersion.versionString} (${editableVersion.state})`);
  } else {
    log(`기존 편집 버전 사용: ${editableVersion.versionString} (${editableVersion.state})`);
  }

  // 2) 4개 로케일 문구 업서트
  const staged = await fetchLocalizations(editableVersion.id);
  const stagedByLocale = new Map(staged.map((l) => [l.locale, l]));
  log(`편집 버전 ${editableVersion.versionString} 문구 업데이트:`);
  for (const locale of Object.keys(COPY)) {
    await upsertLocalization(editableVersion.id, locale, stagedByLocale.get(locale));
  }

  // 3) 라이브 프로모션 텍스트 즉시 갱신
  if (opts.updateLivePromo && liveVersion) {
    const liveLocales = await fetchLocalizations(liveVersion.id);
    for (const loc of liveLocales) {
      const copy = COPY[loc.locale];
      if (!copy) {
        log(`라이브 ${loc.locale}: 준비된 문구가 없어 건너뜀`);
        continue;
      }
      if (loc.promotionalText === copy.promotionalText) {
        log(`라이브 ${loc.locale}: 프로모션 텍스트가 이미 최신`);
        continue;
      }
      const res = await api(
        "PATCH",
        `/v1/appStoreVersionLocalizations/${loc.id}`,
        {
          data: {
            type: "appStoreVersionLocalizations",
            id: loc.id,
            attributes: { promotionalText: copy.promotionalText },
          },
        },
        { soft: true },
      );
      if (res === null) {
        log(`라이브 ${loc.locale}: 프로모션 텍스트 갱신 실패 — 편집 버전 쪽 문구는 이미 반영됨`);
      } else {
        log(`라이브 ${loc.locale}: 프로모션 텍스트 즉시 갱신 완료 (심사 불필요)`);
      }
    }
  }

  log("── 완료 ──");
  log(`남은 절차: 마케팅 버전 ${editableVersion.versionString} 빌드를 업로드한 뒤`);
  log("  node scripts/ios-appstore-submit.mjs --submit   ← 빌드 첨부 + 심사 제출");
}

main().catch((e) => fail(`예상치 못한 오류: ${e.stack || e.message}`));
