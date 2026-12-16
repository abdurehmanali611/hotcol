import type { ReactNode } from "react";
import { Banknote, Building2, CreditCard, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

export type PaymentMethodKey = "cash" | "bank" | "telebirr" | "credit";

export type PaymentMethodTotal = {
  amount: number;
  count: number;
  note?: string;
  /** Extra content under the totals, e.g. items by category. */
  details?: ReactNode;
};

const METHODS = [
  {
    key: "cash",
    label: "Cash",
    icon: Banknote,
    bar: "bg-emerald-500",
    card: "from-emerald-500/10 border-emerald-500/25",
    chip: "bg-emerald-500 shadow-emerald-500/30",
    badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "bank",
    label: "Bank",
    icon: Building2,
    bar: "bg-sky-500",
    card: "from-sky-500/10 border-sky-500/25",
    chip: "bg-sky-500 shadow-sky-500/30",
    badge: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  },
  {
    key: "telebirr",
    label: "Telebirr",
    icon: Smartphone,
    bar: "bg-violet-500",
    card: "from-violet-500/10 border-violet-500/25",
    chip: "bg-violet-500 shadow-violet-500/30",
    badge: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  },
  {
    key: "credit",
    label: "Credit",
    icon: CreditCard,
    bar: "bg-amber-500",
    card: "from-amber-500/10 border-amber-500/25",
    chip: "bg-amber-500 shadow-amber-500/30",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
] as const;

export function PaymentMethodSummary({
  totals,
}: {
  totals: Record<PaymentMethodKey, PaymentMethodTotal>;
}) {
  const sum = METHODS.reduce(
    (acc, m) => acc + Math.max(0, totals[m.key].amount),
    0,
  );
  const share = (amount: number) =>
    sum > 0 ? (Math.max(0, amount) / sum) * 100 : 0;

  return (
    <section className="space-y-4 rounded-2xl border border-border/60 bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold">Payment methods</h3>
        <p className="text-sm text-muted-foreground">
          Collected{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {sum.toLocaleString()} ETB
          </span>
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted">
          {METHODS.map((m) =>
            share(totals[m.key].amount) > 0 ? (
              <div
                key={m.key}
                className={m.bar}
                style={{ width: `${share(totals[m.key].amount)}%` }}
                title={`${m.label} ${share(totals[m.key].amount).toFixed(1)}%`}
              />
            ) : null,
          )}
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          {METHODS.map((m) => (
            <li key={m.key} className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full", m.bar)} />
              {m.label}
              <span className="font-semibold tabular-nums text-foreground">
                {share(totals[m.key].amount).toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {METHODS.map((m) => {
          const { amount, count, note, details } = totals[m.key];
          const Icon = m.icon;
          return (
            <article
              key={m.key}
              className={cn(
                "flex min-w-0 flex-col rounded-xl border bg-linear-to-br to-transparent to-60% p-4 sm:p-5",
                m.card,
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-md",
                    m.chip,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold">{m.label}</h4>
                  <p className="text-xs text-muted-foreground">
                    {count} order{count === 1 ? "" : "s"}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums",
                    m.badge,
                  )}
                >
                  {share(amount).toFixed(1)}%
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">
                {amount.toLocaleString()}
                <span className="ml-1.5 text-sm font-medium text-muted-foreground">
                  ETB
                </span>
              </p>
              {note ? (
                <p className="mt-1 text-xs text-muted-foreground">{note}</p>
              ) : null}
              {details}
            </article>
          );
        })}
      </div>
    </section>
  );
}
