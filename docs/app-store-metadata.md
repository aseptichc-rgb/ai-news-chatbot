# Anima — App Store Connect 메타데이터

App Store Connect의 **앱 정보 → 현지화(Localization)** 에 그대로 붙여 넣는 제출용 문서입니다.
지원 언어 4종(한국어 · English · Español · 中文 간체)별로 프로모션 텍스트·설명·키워드·URL을 정리했습니다.

## 공통 정보 (모든 현지화 공통)

| 항목 | 값 |
| --- | --- |
| 앱 이름(App Name) | Anima |
| 부제(Subtitle, 30자 이내) | 꿈을 이루게 해주는 앱 / The app that gets you to your dream |
| 번들 ID | `com.michaelkim.anima` |
| 지원 URL(Support URL) | `https://my-successful-future.vercel.app` |
| 마케팅 URL(Marketing URL, 선택) | `https://my-successful-future.vercel.app` |
| 개인정보처리방침 URL | `https://my-successful-future.vercel.app/privacy` |
| 이용약관 URL | `https://my-successful-future.vercel.app/terms` |
| 고객지원 이메일 | `aseptichc@gmail.com` |

> **지원 URL 안내** — App Store Connect의 지원 URL은 실제로 열리는 웹페이지여야 합니다. 위 운영 도메인 루트가 그대로 사용 가능하며,
> 별도 고객지원 페이지를 운영하지 않는다면 `/privacy`(연락처 섹션 포함)를 지원 URL로 지정해도 됩니다.
> 글자 수는 각 필드의 Apple 제한(프로모션 170자 · 설명 4000자 · 키워드 100자) 기준이며 모두 한도 이내입니다.

---

## 현지화 문구 (프로모션 텍스트 · 키워드 · 설명 · 릴리스 노트)

**원본은 [scripts/ios-update-metadata.mjs](../scripts/ios-update-metadata.mjs) 의 `COPY` 한 곳뿐이다.**
이 문서에 문구를 다시 복사하지 않는다 — 예전에는 이 문서와 스크립트가 각자 다른 문구를 들고 있어서,
문서는 "꿈" 버전인데 실제 App Store 에는 "확언 · 구독 영원히 없음" 버전이 올라가 있었다.

- 메시지(2026-12-15 통일): **꿈을 적으면 오늘의 한 걸음이 정해진다.** "나의 미래는 내가 믿는 대로
  된다" 는 본문의 한 단락. Play 등록정보([play-store-aso.md](play-store-aso.md))·랜딩과 같은 메시지다.
- "1회 구매 · 구독은 영원히 없음" 문구는 뺐다. 가격 모델이 구독으로 바뀔 수 있어서 약속을 남기지 않는다.
- 글자 수 상한은 스크립트가 API 호출 전에 검사해 초과 시 REJECT 한다.
- 반영: `node scripts/ios-update-metadata.mjs` (계획만) → `--apply`. 설명·키워드는 새 앱 버전과 함께
  심사를 거쳐야 바뀌고, 프로모션 텍스트만 라이브 버전에 즉시 반영된다.
