"use client";

import { useStore, won } from "./store";

// 무통장입금 안내 (주문·예약 완료 화면). The account comes from the BANK_ACCOUNT env on the server.
export function BankNotice({ amount }: { amount: number }) {
  const { settings } = useStore();
  return (
    <div className="mt-6 border border-gold-600/40 bg-gold-300/20 p-4 text-sm">
      <p className="font-semibold">무통장입금 안내</p>
      <p className="mt-1">{settings.bankAccount || "입금 계좌는 연락처로 안내해 드립니다."}</p>
      <p className="mt-1 text-ink-600">입금액 {won(amount)} · 입금자명은 주문하신 분 성함으로 해 주세요.</p>
    </div>
  );
}
