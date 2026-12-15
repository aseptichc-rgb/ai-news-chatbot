/**
 * 온보딩 직후 평생권 제안 화면(onboarding Step 4)을 보여줄지 판정한다.
 *
 * 순수 함수로 둔 이유: 노출 조건이 곧 수익과 사용자 경험의 경계라, 환경 감지·권한 조회와 떼어
 * 단위 테스트로 고정한다. 호출부(app/onboarding)가 각 입력을 계산해 넘긴다.
 *
 * 게스트(익명 계정)는 여기서 거르지 않는다 — 화면은 보여주되 구매 대신 계정 연결 버튼을 준다
 * (lib/useProPurchase 의 needsAccount).
 */
export interface OnboardingOfferInput {
  /** lib/constants/billing 의 PURCHASES_ENABLED. */
  purchasesEnabled: boolean;
  /** lib/purchaseEnv 의 detectPurchaseEnv() — iOS StoreKit / 안드로이드 앱에서만 true. */
  purchaseEnv: boolean;
  /** lib/entitlement 의 isPaidPro — 이미 결제한 사용자. */
  paidPro: boolean;
  /** 온보딩을 "건너뛰기"로 끝냈는가. */
  skipped: boolean;
}

export function shouldShowOnboardingOffer(input: OnboardingOfferInput): boolean {
  return input.purchasesEnabled && input.purchaseEnv && !input.paidPro && !input.skipped;
}
