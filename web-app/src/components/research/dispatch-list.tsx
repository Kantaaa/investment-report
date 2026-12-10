"use client";

import { SectionHeader, Tag } from "@/components/ui/stitch";
import type { ResearchDispatch } from "@/lib/domain/research-dispatch";
import { fmtDate } from "@/lib/utils/format";

interface DispatchListProps {
  items: ResearchDispatch[];
  onSelect: (id: string) => void;
  query: string;
}

const PHASE_LABEL = { before_buy: "Before buying", at_buy: "At purchase", follow_up: "Follow-up" };
const TYPE_LABEL = { research: "Research", theory: "Theory", thought: "Thought" };

export function DispatchList({ items, onSelect, query }: DispatchListProps) {
  const needle = query.trim().toLowerCase();
  const visible = items.filter((item) => !needle || [item.title, item.body, item.ticker, item.type, item.phase, ...(item.metrics?.flatMap((metric) => [metric.label, metric.value]) ?? [])].some((value) => value?.toLowerCase().includes(needle)));
  return (
    <div className="space-y-4">
      <SectionHeader
        title="Your notes"
        caption="Research, theories, and thoughts before and after a purchase."
      />
      {items.length === 0 && !needle ? (
        <div className="rounded-lg border border-border-subtle bg-surface p-card-padding font-body-compact text-body-compact text-text-secondary">
          No notes yet. Write your first thought; a ticker is optional.
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-lg border border-border-subtle bg-surface p-card-padding text-text-secondary">No notes match your search.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((d) => (
            <li key={d.id}>
              <button
                type="button"
                onClick={() => onSelect(d.id)}
                className="w-full text-left rounded-lg border border-border-subtle bg-surface px-card-padding py-3 hover:bg-surface-variant/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <h3 className="font-h2 text-h2 text-text-primary truncate">{d.title}</h3>
                  {d.ticker ? <Tag className="font-data-mono shrink-0">{d.ticker}</Tag> : null}
                </div>
                <div className="flex items-center gap-2 font-label-caps text-label-caps text-text-secondary uppercase">
                  <span>{fmtDate(d.createdAt)}</span>
                  {d.updatedAt ? <span>· edited {fmtDate(d.updatedAt)}</span> : null}
                  {d.type ? <span>· {TYPE_LABEL[d.type]}</span> : null}
                  {d.phase ? <span>· {PHASE_LABEL[d.phase]}</span> : null}
                </div>
                {d.body ? (
                  <p className="mt-2 font-body-compact text-body-compact text-text-secondary line-clamp-2">
                    {d.body}
                  </p>
                ) : null}
                {d.metrics?.[0] ? <p className="mt-1 font-body-compact text-body-compact text-text-secondary">Your number · {d.metrics[0].label}: {d.metrics[0].value}</p> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
