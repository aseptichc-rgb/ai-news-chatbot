import { describe, expect, it } from "vitest";
import { shouldShowOnboardingOffer, type OnboardingOfferInput } from "./onboardingOffer";

const eligible: OnboardingOfferInput = {
  purchasesEnabled: true,
  purchaseEnv: true,
  paidPro: false,
  skipped: false,
};

describe("shouldShowOnboardingOffer", () => {
  it("앱에서 아직 결제하지 않은 사용자가 온보딩을 끝까지 마치면 보여준다", () => {
    expect(shouldShowOnboardingOffer(eligible)).toBe(true);
  });

  it("구매가 꺼져 있으면 보여주지 않는다", () => {
    expect(shouldShowOnboardingOffer({ ...eligible, purchasesEnabled: false })).toBe(false);
  });

  it("웹·토스처럼 결제 수단이 없는 환경이면 보여주지 않는다", () => {
    expect(shouldShowOnboardingOffer({ ...eligible, purchaseEnv: false })).toBe(false);
  });

  it("이미 유료 권한이 있으면 보여주지 않는다", () => {
    expect(shouldShowOnboardingOffer({ ...eligible, paidPro: true })).toBe(false);
  });

  it("온보딩을 건너뛰기로 끝냈으면 보여주지 않는다", () => {
    expect(shouldShowOnboardingOffer({ ...eligible, skipped: true })).toBe(false);
  });
});
