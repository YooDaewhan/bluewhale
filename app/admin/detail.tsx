"use client";

import { useRef, type ReactNode } from "react";
import type { Payment } from "../order-data";
import { won } from "../store";

export type DetailRow = [string, ReactNode];

// "상세" button + native <dialog> popup (Esc / backdrop click / 닫기 close it)
export function DetailButton({ title, rows }: { title: string; rows: DetailRow[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="border border-ink-900/20 px-3 py-2 text-xs hover:border-ink-950" onClick={() => ref.current?.showModal()}>
        상세
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] border border-ink-900/10 bg-white p-0 text-left text-ink-950 backdrop:bg-ink-950/40"
      >
        <div className="p-6">
          <p className="font-serif text-2xl">{title}</p>
          <dl className="mt-4 divide-y divide-ink-900/10 border-y border-ink-900/10 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-4 py-2.5">
                <dt className="w-24 shrink-0 text-ink-900/50">{k}</dt>
                <dd className="min-w-0 break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="btn mt-5 w-full !py-2" onClick={() => ref.current?.close()}>닫기</button>
        </div>
      </dialog>
    </>
  );
}

// payment section of a detail popup; `none` = what to say when there is no Toss payment
export function payRows(p: Payment | undefined, none: string): DetailRow[] {
  if (!p) return [["결제 방식", none]];
  return [
    ["결제 방식", `토스페이먼츠 · ${p.method}${p.provider ? ` (${p.provider})` : ""}`],
    ["결제 시각", p.approvedAt.slice(0, 16).replaceAll("-", ".")],
    ["결제 금액", won(p.amount)],
    ["영수증", p.receiptUrl ? <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="underline">영수증 보기</a> : "-"],
  ];
}
