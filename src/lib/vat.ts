// 순수 비즈니스 로직: React 도, DOM 도, RN 도 모릅니다 → 웹/앱 어디서든 그대로 재사용 가능

/** 부가세 포함 금액에서 부가세(10%) 분리. 원 단위 미만 절사 */
export function calcVat(totalAmount: number): number {
  return Math.floor(totalAmount / 11)
}

/** 공급가액 = 합계 - 부가세 */
export function calcSupply(totalAmount: number): number {
  return totalAmount - calcVat(totalAmount)
}
