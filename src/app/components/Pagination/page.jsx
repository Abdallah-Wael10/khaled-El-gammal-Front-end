"use client";

import React, { useMemo } from "react";

function buildPageItems(current, totalPages) {
  if (totalPages <= 1) return [];

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items = new Set([1, totalPages, current, current - 1, current + 1]);
  if (current <= 3) {
    items.add(2);
    items.add(3);
    items.add(4);
  }
  if (current >= totalPages - 2) {
    items.add(totalPages - 1);
    items.add(totalPages - 2);
    items.add(totalPages - 3);
  }

  const sorted = [...items].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const withGaps = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const page = sorted[i];
    if (i > 0 && page - sorted[i - 1] > 1) {
      withGaps.push("…");
    }
    withGaps.push(page);
  }
  return withGaps;
}

/**
 * Shared pager for shop + admin product lists.
 * @param {{
 *   page: number,
 *   limit: number,
 *   total: number,
 *   totalPages: number,
 *   hasNext?: boolean,
 *   hasPrev?: boolean,
 *   onPageChange: (page: number) => void,
 *   className?: string,
 *   tone?: "shop" | "admin",
 * }} props
 */
const Pagination = ({
  page = 1,
  limit = 25,
  total = 0,
  totalPages = 0,
  hasNext = false,
  hasPrev = false,
  onPageChange,
  className = "",
  tone = "shop",
}) => {
  const pageItems = useMemo(() => buildPageItems(page, totalPages), [page, totalPages]);

  if (!total || totalPages <= 1) {
    if (!total) return null;
    const start = total === 0 ? 0 : (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);
    return (
      <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
        <p className={`text-sm font-semibold ${tone === "admin" ? "text-[#695f4c]" : "text-[#70664f]"}`}>
          Showing {start}–{end} of {total}
        </p>
      </div>
    );
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const btnBase =
    tone === "admin"
      ? "min-h-10 min-w-10 rounded-lg border border-[#ead9a5] bg-white px-3 text-sm font-bold text-[#211900] transition hover:bg-[#fff8e8] disabled:cursor-not-allowed disabled:opacity-40"
      : "min-h-10 min-w-10 rounded-xl border border-[#ead9a5] bg-[#fffdf8] px-3 text-sm font-bold text-[#211900] transition hover:bg-[#fff3d4] disabled:cursor-not-allowed disabled:opacity-40";

  const activeBtn =
    tone === "admin"
      ? "min-h-10 min-w-10 rounded-lg border border-[#b88710] bg-[#b88710] px-3 text-sm font-bold text-white"
      : "min-h-10 min-w-10 rounded-xl border border-[#b88710] bg-[#b88710] px-3 text-sm font-bold text-white";

  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}
      role="navigation"
      aria-label="Pagination"
    >
      <p className={`text-sm font-semibold ${tone === "admin" ? "text-[#695f4c]" : "text-[#70664f]"}`}>
        Showing {start}–{end} of {total}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={btnBase}
          disabled={!hasPrev && page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          aria-label="Previous page"
        >
          Prev
        </button>

        {pageItems.map((item, index) =>
          item === "…" ? (
            <span
              key={`gap-${index}`}
              className={`px-1 text-sm font-bold ${tone === "admin" ? "text-[#695f4c]" : "text-[#70664f]"}`}
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={item === page ? activeBtn : btnBase}
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className={btnBase}
          disabled={!hasNext && page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          aria-label="Next page"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
