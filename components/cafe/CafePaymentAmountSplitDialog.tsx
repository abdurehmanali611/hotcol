"use client";

import { useMemo } from "react";
import type { Order } from "@/lib/actions";
import { cafeOrderLineTotalETB } from "@/lib/cafeBankPayment";
import {
  buildSplitPaymentPlan,
  PAY_METHOD_LABEL,
  SPLIT_MODES,
  type PrimaryAmountChannel,
  type SplitMode,
} from "@/lib/cafeAmountPayment";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Banknote, Building2, Loader2, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

const METHOD_STYLE: Record<
  PrimaryAmountChannel,
  { icon: typeof Banknote; card: string }
> = {
  cash: {
    icon: Banknote,
    card: "border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20",
  },
  bank: {
    icon: Building2,
    card: "border-sky-200/70 bg-sky-50/40 dark:border-sky-900/50 dark:bg-sky-950/20",
  },
  telebirr: {
    icon: Smartphone,
    card: "border-violet-200/70 bg-violet-50/40 dark:border-violet-900/50 dark:bg-violet-950/20",
  },
};

const SPLIT_OPTIONS = Object.keys(SPLIT_MODES) as SplitMode[];

function formatETB(amount: number): string {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  orders: Order[];
  splitMode: SplitMode;
  onSplitModeChange: (mode: SplitMode) => void;
  amountInput: string;
  onAmountInputChange: (value: string) => void;
  saving: boolean;
  onConfirm: () => void;
};

export function CafePaymentAmountSplitDialog({
  open,
  onOpenChange,
  title,
  description,
  orders,
  splitMode,
  onSplitModeChange,
  amountInput,
  onAmountInputChange,
  saving,
  onConfirm,
}: Props) {
  const tableTotal = useMemo(
    () => orders.reduce((sum, order) => sum + cafeOrderLineTotalETB(order), 0),
    [orders],
  );

  const parsedAmount = useMemo(() => {
    const value = Number(amountInput.replace(/,/g, "").trim());
    return Number.isFinite(value) ? value : NaN;
  }, [amountInput]);

  const effectivePrimary = useMemo(() => {
    if (!Number.isFinite(parsedAmount)) return 0;
    return Math.min(Math.max(0, parsedAmount), tableTotal);
  }, [parsedAmount, tableTotal]);

  const remainderAmount = Math.max(0, tableTotal - effectivePrimary);
  const { entered, auto } = SPLIT_MODES[splitMode];
  const EnteredIcon = METHOD_STYLE[entered].icon;
  const enteredLabel = `${PAY_METHOD_LABEL[entered]} amount`;
  const autoLabel = `${PAY_METHOD_LABEL[auto]} (auto)`;

  const plan = useMemo(() => {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || orders.length === 0) {
      return null;
    }
    return buildSplitPaymentPlan(orders, parsedAmount, splitMode);
  }, [orders, parsedAmount, splitMode]);

  const canConfirm =
    !saving &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0 &&
    parsedAmount <= tableTotal + 0.001 &&
    plan != null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>{description}</p>

              <div className="rounded-lg border border-border/60 bg-muted/25 px-3 py-2.5 text-foreground">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Selection total
                </p>
                <p className="text-lg font-bold tabular-nums">
                  {formatETB(tableTotal)} ETB
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    · {orders.length} items
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-medium text-foreground">Customer paid with</p>
                <div className="inline-flex w-full flex-wrap gap-1 rounded-xl border border-border/50 bg-background/60 p-1">
                  {SPLIT_OPTIONS.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSplitModeChange(mode)}
                      className={cn(
                        "inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all",
                        splitMode === mode
                          ? "bg-background text-foreground shadow-sm ring-1 ring-border"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {SPLIT_MODES[mode].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div
                  className={cn("rounded-xl border px-3 py-3", METHOD_STYLE[entered].card)}
                >
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <EnteredIcon className="h-3.5 w-3.5" />
                    {enteredLabel}
                  </p>
                  <Input
                    inputMode="decimal"
                    placeholder="0.00"
                    value={amountInput}
                    onChange={(e) => onAmountInputChange(e.target.value)}
                    className="mt-2 h-10 bg-background/90 text-base font-semibold tabular-nums"
                  />
                </div>
                <div
                  className={cn("rounded-xl border px-3 py-3", METHOD_STYLE[auto].card)}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {autoLabel}
                  </p>
                  <p className="mt-2 text-xl font-bold tabular-nums">
                    {formatETB(remainderAmount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Selection total minus entered amount
                  </p>
                </div>
              </div>

              {plan ? (
                <p className="text-sm text-foreground">
                  <span className="font-medium">
                    {formatETB(plan?.enteredAmount ?? 0)} {PAY_METHOD_LABEL[entered]}
                  </span>
                  {" + "}
                  <span className="font-medium">
                    {formatETB(plan.autoAmount)} {PAY_METHOD_LABEL[auto]}
                  </span>
                </p>
              ) : null}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={!canConfirm}
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating…
              </>
            ) : (
              "Apply split"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
