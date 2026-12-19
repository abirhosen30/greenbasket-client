import { ShoppingBasket } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gb-primary)] text-white shadow-sm animate-pulse">
        <ShoppingBasket className="h-7 w-7" />
      </div>
      <div className="text-center">
        <p className="font-serif text-lg font-semibold text-[var(--gb-text-primary)]">
          Loading GreenBasket
        </p>
        <p className="text-sm text-[var(--gb-text-secondary)]">
          Preparing fresh aisles and store inventory...
        </p>
      </div>
    </div>
  );
}
