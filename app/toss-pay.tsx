"use client";

import { useEffect, useRef, useState } from "react";
import { won, type Pay } from "./store";

// ── 토스페이먼츠 결제위젯 (SDK v2) ──
type Widgets = {
  setAmount(a: { currency: "KRW"; value: number }): Promise<void>;
  renderPaymentMethods(o: { selector: string; variantKey: string }): Promise<unknown>;
  renderAgreement(o: { selector: string; variantKey: string }): Promise<unknown>;
  requestPayment(o: Record<string, string>): Promise<void>;
};
type TossSdk = ((clientKey: string) => { widgets(o: { customerKey: string }): Widgets }) & { ANONYMOUS: string };
declare global {
  interface Window {
    TossPayments?: TossSdk;
  }
}
const loadToss = () =>
  new Promise<TossSdk>((ok, no) => {
    if (window.TossPayments) return ok(window.TossPayments);
    const s = document.createElement("script");
    s.src = "https://js.tosspayments.com/v2/standard";
    s.onload = () => ok(window.TossPayments!);
    s.onerror = () => no(new Error("결제 모듈을 불러오지 못했습니다."));
    document.head.appendChild(s);
  });

export function TossPay({ pay, onBack }: { pay: Pay & { name: string; phone: string }; onBack: () => void }) {
  const [widgets, setWidgets] = useState<Widgets | null>(null);
  const [error, setError] = useState("");
  const started = useRef(false); // dev StrictMode runs effects twice; the widget must render once

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const toss = await loadToss();
      const w = toss(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!).widgets({ customerKey: toss.ANONYMOUS });
      await w.setAmount({ currency: "KRW", value: pay.amount });
      await Promise.all([
        w.renderPaymentMethods({ selector: "#toss-methods", variantKey: "DEFAULT" }),
        w.renderAgreement({ selector: "#toss-agreement", variantKey: "AGREEMENT" }),
      ]);
      setWidgets(w);
    })().catch((e: Error) => setError(e.message));
  }, [pay.amount]);

  async function payNow() {
    setError("");
    try {
      await widgets!.requestPayment({
        orderId: pay.orderId,
        orderName: pay.orderName,
        customerName: pay.name,
        customerMobilePhone: pay.phone.replace(/\D/g, ""),
        successUrl: `${location.origin}/pay/success`,
        failUrl: `${location.origin}/pay/fail`,
      });
    } catch (e) {
      setError((e as Error).message); // e.g. the customer closed the payment window
    }
  }

  return (
    <div className="mt-4">
      <div id="toss-methods" />
      <div id="toss-agreement" />
      <button type="button" className="btn w-full py-3" disabled={!widgets} onClick={payNow}>{won(pay.amount)} 결제하기</button>
      <button type="button" className="mt-2 w-full text-sm text-ink-900/50 underline" onClick={onBack}>주문 정보 수정</button>
      {error && <p className="mt-3 text-sm text-coral-500">{error}</p>}
    </div>
  );
}
