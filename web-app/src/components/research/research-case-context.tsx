"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ResearchDispatch } from "@/lib/domain/research-dispatch";
import type { QuoteSnapshot } from "@/lib/domain/quote-data";
import type { Thesis } from "@/lib/domain/thesis";
import { getPortfolio } from "@/lib/storage/portfolio-store";
import { getPortfolioTransactions } from "@/lib/storage/portfolio-transactions-store";
import { getDispatches } from "@/lib/storage/research-dispatches-store";
import { getResearchPosition, type ResearchPosition } from "@/lib/research/research-position";
import { fmtDate, fmtMoney, fmtMoneySigned, fmtPct } from "@/lib/utils/format";

const PHASE_LABEL = { before_buy: "Before buying", at_buy: "At purchase", follow_up: "Follow-up" };
const TYPE_LABEL = { research: "Research", theory: "Theory", thought: "Thought" };

interface Props { symbol: string; quote?: QuoteSnapshot; thesis: Thesis }

export function ResearchCaseContext({ symbol, quote, thesis }: Props) {
  const [position, setPosition] = useState<ResearchPosition | null>(null);
  const [notes, setNotes] = useState<ResearchDispatch[]>([]);

  useEffect(() => {
    const refresh = () => {
      setPosition(getResearchPosition(symbol, getPortfolio(), getPortfolioTransactions(), quote));
      setNotes(getDispatches().filter((note) => note.ticker?.toUpperCase() === symbol.toUpperCase())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [symbol, quote]);

  const noteHref = `/research?view=dispatches&new=1&ticker=${encodeURIComponent(symbol)}`;
  const risk = Object.values(thesis.concerns).find((value) => typeof value === "string" && value.trim())
    ?? thesis.classifiedPoints.find((point) => point.type === "risk")?.point;
  return (
    <div className="space-y-4">
      <Card className="p-card-padding gap-2">
        <h2 className="font-h2 text-h2 text-text-primary">Current case · your assessment</h2>
        <p className="font-body-compact text-body-compact text-text-primary">{thesis.thesisPoints[0] ?? "Add a concise current view to your case."}</p>
        <p className="font-body-compact text-body-compact text-text-secondary">Risk: {risk || "No risk summary yet"}</p>
        {thesis.plannedAction ? <p className="font-body-compact text-body-compact text-text-secondary">Next action: {thesis.plannedAction}</p> : null}
      </Card>
      <Card className="p-card-padding gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-h2 text-h2 text-text-primary">Your position</h2>
          <Link href="/portfolio" className="font-body-compact text-body-compact text-primary hover:underline">Open Portfolio</Link>
        </div>
        {!position ? <p className="text-text-secondary">Loading position…</p> : (
          <>
            {position.status === "not_bought" ? <p className="text-text-secondary">Not bought. You can keep notes and build a case before purchasing.</p> : null}
            {position.status === "closed" ? <p className="text-text-secondary">No open position. Purchase history is available below; realized results remain in Portfolio.</p> : null}
            {position.position ? (
              <dl className="grid grid-cols-2 gap-3 font-body-compact text-body-compact sm:grid-cols-4">
                <div><dt className="text-text-secondary">Open shares · Portfolio</dt><dd className="font-data-mono">{position.position.quantity}</dd></div>
                <div><dt className="text-text-secondary">Average cost · Portfolio</dt><dd className="font-data-mono">{fmtMoney(position.position.avgPrice, position.position.currency)}</dd></div>
                <div><dt className="text-text-secondary">Last quote · {position.quote?.asOf ?? "unavailable"}</dt><dd className="font-data-mono">{position.status === "quote_missing" ? "Quote missing" : position.status === "currency_mismatch" ? "Currency mismatch" : fmtMoney(position.quote!.lastClose, position.quote!.currency)}</dd></div>
                <div><dt className="text-text-secondary">Unrealized · open position</dt><dd className="font-data-mono">{position.status === "ready" && position.pnl !== null && position.pnlPct !== null ? `${fmtMoneySigned(position.pnl, position.position.currency)} (${fmtPct(position.pnlPct)})` : "Unavailable"}</dd></div>
              </dl>
            ) : null}
            {position.purchases.length ? (
              <details className="border-t border-border-subtle pt-2">
                <summary className="cursor-pointer font-body-compact text-body-compact text-text-primary">Show purchases ({position.purchases.length})</summary>
                <p className="mt-2 text-xs text-text-secondary">Purchase history can include shares later sold. The position above uses the current open holdings.</p>
                <ul className="mt-2 divide-y divide-border-subtle">
                  {position.purchases.map((buy) => <li key={buy.id} className="flex flex-wrap justify-between gap-2 py-2 font-body-compact text-body-compact"><span>{fmtDate(buy.date)} · {buy.quantity} shares</span><span className="font-data-mono">{fmtMoney(buy.price, buy.currency)} per share</span></li>)}
                </ul>
              </details>
            ) : null}
          </>
        )}
      </Card>
      <Card className="p-card-padding gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-h2 text-h2 text-text-primary">Your notes</h2>
          <Button asChild size="sm"><Link href={noteHref}>Write follow-up</Link></Button>
        </div>
        {notes.length ? <ol className="space-y-3">{notes.map((note) => (
          <li key={note.id} className="border-t border-border-subtle pt-3">
            <Link href={`/research?view=dispatches&id=${encodeURIComponent(note.id)}`} className="font-body-compact text-body-compact font-semibold text-text-primary hover:underline">{note.title}</Link>
            <p className="text-xs text-text-secondary">{fmtDate(note.createdAt)}{note.type ? ` · ${TYPE_LABEL[note.type]}` : ""}{note.phase ? ` · ${PHASE_LABEL[note.phase]}` : ""}</p>
            {note.body ? <p className="line-clamp-2 font-body-compact text-body-compact text-text-secondary">{note.body}</p> : null}
            {note.metrics?.length ? <p className="mt-1 text-xs text-text-secondary">Your numbers: {note.metrics.map((metric) => `${metric.label} ${metric.value}`).join(" · ")}</p> : null}
          </li>
        ))}</ol> : <p className="font-body-compact text-body-compact text-text-secondary">No notes for {symbol} yet. Add one without changing your current thesis.</p>}
      </Card>
    </div>
  );
}
