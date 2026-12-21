import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  className?: string;
}

function buildPages(current: number, total: number, siblings: number): Array<number | "..."> {
  if (total <= 5 + siblings * 2) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "..."> = [1];
  const left = Math.max(2, current - siblings);
  const right = Math.min(total - 1, current + siblings);

  if (left > 2) pages.push("...");
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblingCount = 1,
  className,
}: PaginationProps) {
  const { play } = useNervSfx();
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.max(1, Math.min(safeTotal, page));
  const items = buildPages(safePage, safeTotal, siblingCount);

  const go = (next: number) => {
    if (next < 1 || next > safeTotal || next === safePage) return;
    play("click");
    onPageChange(next);
  };

  return (
    <nav aria-label="Pagination" className={cx("nerv-pagination", className)}>
      <button
        type="button"
        className="nerv-page-btn nerv-pressable"
        disabled={safePage <= 1}
        aria-label="Prev page"
        onClick={() => go(safePage - 1)}
      >
        <span aria-hidden="true">◀</span> PREV
      </button>

      {items.map((item, idx) =>
        item === "..." ? (
          <span key={`e-${idx}`} className="nerv-page-ellipsis" aria-hidden="true">
            ···
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className="nerv-page-btn nerv-pressable"
            aria-current={item === safePage ? "page" : undefined}
            onClick={() => go(item)}
          >
            {String(item).padStart(2, "0")}
          </button>
        )
      )}

      <button
        type="button"
        className="nerv-page-btn nerv-pressable"
        disabled={safePage >= safeTotal}
        aria-label="Next page"
        onClick={() => go(safePage + 1)}
      >
        NEXT <span aria-hidden="true">▶</span>
      </button>
    </nav>
  );
}
