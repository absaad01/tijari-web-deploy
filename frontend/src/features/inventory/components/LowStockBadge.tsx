type LowStockBadgeProps = {
  quantity: number;
  threshold: number;
};

export function LowStockBadge({ quantity, threshold }: LowStockBadgeProps) {
  if (quantity <= 0) {
    return (
      <span className="inline-flex shrink-0 whitespace-nowrap rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-center text-xs font-black text-red-300">
        Out of stock
      </span>
    );
  }

  if (quantity <= threshold) {
    return (
      <span className="inline-flex shrink-0 whitespace-nowrap rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-center text-xs font-black text-amber-300">
        Low stock
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 whitespace-nowrap rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-center text-xs font-black text-emerald-300">
      In stock
    </span>
  );
}
