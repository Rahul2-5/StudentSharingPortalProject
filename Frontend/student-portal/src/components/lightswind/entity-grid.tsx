// Lightswind UI "High-Density Entity Grid with Faceted Filters & Batch Actions", with the pager of
// its "SaaS User Management Table". The sample companies and people, the badges and the Export and
// Add buttons are left out. Added for the portal: working sorting, real checkboxes with names, and
// rows that become cards on narrow screens. The roles keep it a table for screen readers there too.
import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { cn } from "@/components/lib/utils";

export interface GridColumn<Row> {
  key: string;
  label: string;
  cell: (row: Row) => React.ReactNode;
  /** Makes the column sortable. Rows without a value always come last. */
  sortValue?: (row: Row) => string | number | null | undefined;
  /** The two orders in plain words, such as ["Oldest first", "Newest first"]. */
  sortLabels?: [string, string];
  /** Start with the highest value when the column is first chosen. */
  descFirst?: boolean;
  /** For the cell. It is a block on narrow screens and a table cell from `xl` up. */
  className?: string;
  headClassName?: string;
}

export interface GridSort {
  key: string;
  desc: boolean;
}

export interface EntityGridProps<Row> {
  /** Accessible name of the table. */
  label: string;
  columns: GridColumn<Row>[];
  /** Already filtered and sorted. */
  rows: Row[];
  rowId: (row: Row) => number;
  rowName: (row: Row) => string;
  sort: GridSort;
  onSort: (sort: GridSort) => void;
  /** Leave out for a table without checkboxes. */
  selection?: { ids: Set<number>; onChange: (ids: Set<number>) => void; locked?: boolean };
  pageSize?: number;
  /** Goes back to the first page when this changes, for example with the filters. */
  resetKey?: string;
}

export function sortRows<Row>(rows: Row[], columns: GridColumn<Row>[], { key, desc }: GridSort): Row[] {
  const value = columns.find((column) => column.key === key)?.sortValue;
  if (!value) return rows;
  const missing = (item: unknown) => item === null || item === undefined || item === "";
  return [...rows].sort((a, b) => {
    const [first, second] = [value(a), value(b)];
    if (missing(first) || missing(second)) return Number(missing(first)) - Number(missing(second));
    const order = typeof first === "string"
      ? first.localeCompare(String(second), undefined, { sensitivity: "base", numeric: true })
      : Number(first) - Number(second);
    return desc ? -order : order;
  });
}

const Checkbox = ({ label, checked, mixed = false, disabled, onChange, className }: {
  label: string;
  checked: boolean;
  mixed?: boolean;
  disabled?: boolean;
  onChange: () => void;
  className?: string;
}) => (
  // The label makes the target larger than the box.
  <label className={cn("flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg", disabled && "cursor-default opacity-50", className)}>
    <input
      type="checkbox"
      ref={(node) => {
        if (node) node.indeterminate = mixed;
      }}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      aria-label={label}
      className="h-[18px] w-[18px] cursor-[inherit] accent-brand-600 dark:accent-brand-400"
    />
  </label>
);

const pagerButton = "flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] text-slate-700 transition-colors hover:border-brand-300 hover:text-brand-700 aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:border-[var(--line)] aria-disabled:hover:text-slate-700 dark:text-slate-200 dark:hover:border-brand-600 dark:hover:text-white";

export function EntityGrid<Row>({
  label,
  columns,
  rows,
  rowId,
  rowName,
  sort,
  onSort,
  selection,
  pageSize = 10,
  resetKey = "",
}: EntityGridProps<Row>) {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ page: 0, resetKey });
  if (view.resetKey !== resetKey) setView({ page: 0, resetKey });

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  // Rows can leave the last page, so the page that is asked for may no longer exist.
  const page = Math.min(view.page, pages - 1);
  const start = page * pageSize;
  const visible = rows.slice(start, start + pageSize);

  const shownPage = useRef(page);
  useLayoutEffect(() => {
    if (shownPage.current === page) return;
    shownPage.current = page;
    if (root.current && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: "start", behavior: "instant" });
  }, [page]);

  const turnTo = (next: number) => {
    if (next >= 0 && next < pages) setView({ page: next, resetKey });
  };

  const chosen = selection ? visible.filter((row) => selection.ids.has(rowId(row))).length : 0;
  const toggle = (targets: Row[], on: boolean) => {
    if (!selection) return;
    const next = new Set(selection.ids);
    targets.forEach((row) => (on ? next.add(rowId(row)) : next.delete(rowId(row))));
    selection.onChange(next);
  };
  const selectAll = (className?: string) => selection && (
    <Checkbox
      label={pages > 1 ? `Select all ${visible.length} on this page` : `Select all ${visible.length}`}
      checked={chosen > 0 && chosen === visible.length}
      mixed={chosen > 0 && chosen < visible.length}
      disabled={selection.locked}
      onChange={() => toggle(visible, chosen < visible.length)}
      className={className}
    />
  );

  const sortable = columns.filter((column) => column.sortValue);

  return (
    <div ref={root} className="scroll-mt-24">
      <div className="flex items-center gap-1 border-b border-[var(--line)] py-2 pl-2 pr-4 sm:pl-4 sm:pr-6 xl:hidden">
        {selectAll()}
        {selection && <span className="shrink-0 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400" aria-hidden="true">Select all</span>}
        <label className="ml-auto flex min-w-0 items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <span className={selection && "sr-only sm:not-sr-only"}>Sort</span>
          <select
            value={`${sort.key} ${sort.desc}`}
            onChange={(event) => {
              const [key, desc] = event.target.value.split(" ");
              onSort({ key, desc: desc === "true" });
            }}
            className="h-10 min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-2 font-semibold text-slate-800 dark:text-slate-100"
          >
            {sortable.flatMap((column) => [false, true].map((desc) => (
              <option key={`${column.key} ${desc}`} value={`${column.key} ${desc}`}>
                {column.sortLabels?.[desc ? 1 : 0] || `${column.label}${desc ? ", reversed" : ""}`}
              </option>
            )))}
          </select>
        </label>
      </div>

      <table role="table" aria-label={label} className="block w-full text-left text-sm xl:table">
        <thead role="rowgroup" className="hidden xl:table-header-group">
          <tr role="row" className="border-b border-[var(--line)] bg-[var(--surface-muted)] text-slate-600 dark:text-slate-300">
            {selection && <th role="columnheader" scope="col" className="w-14 py-1 pl-3">{selectAll()}</th>}
            {columns.map((column) => {
              const active = sort.key === column.key;
              const Arrow = !active ? ChevronsUpDown : sort.desc ? ArrowDown : ArrowUp;
              return (
                <th
                  key={column.key}
                  role="columnheader"
                  scope="col"
                  aria-sort={column.sortValue && active ? (sort.desc ? "descending" : "ascending") : undefined}
                  className={cn("whitespace-nowrap px-3 py-1 font-semibold first:pl-6 last:pr-6", column.headClassName)}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => onSort({ key: column.key, desc: active ? !sort.desc : Boolean(column.descFirst) })}
                      className={cn("-mx-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 font-semibold transition-colors hover:text-slate-900 dark:hover:text-white", active && "text-brand-700 dark:text-brand-300")}
                    >
                      {column.label}
                      <Arrow size={14} aria-hidden="true" className={active ? "" : "opacity-50"} />
                    </button>
                  ) : column.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block divide-y divide-[var(--line)] xl:table-row-group">
          {visible.map((row) => {
            const id = rowId(row);
            const selected = Boolean(selection?.ids.has(id));
            return (
              <tr
                key={id}
                role="row"
                className={cn(
                  "relative block px-4 py-4 transition-colors sm:px-6 xl:table-row",
                  selection && "pl-14 sm:pl-16",
                  selected ? "bg-brand-50 dark:bg-brand-950/60" : "hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                )}
              >
                {selection && (
                  <td role="cell" className="absolute left-2 top-2.5 sm:left-4 xl:static xl:table-cell xl:py-2.5 xl:pl-3 xl:align-middle">
                    <Checkbox label={`Select ${rowName(row)}`} checked={selected} disabled={selection.locked} onChange={() => toggle([row], !selected)} />
                  </td>
                )}
                {columns.map((column) => (
                  <td
                    key={column.key}
                    role="cell"
                    className={cn("block text-slate-700 dark:text-slate-300 xl:table-cell xl:px-3 xl:py-2.5 xl:align-middle xl:first:pl-6 xl:last:pr-6", column.className)}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>

      {pages > 1 && (
        <nav aria-label={`${label}, pages`} className="flex items-center justify-between gap-4 border-t border-[var(--line)] px-4 py-3 sm:px-6">
          <p role="status" className="text-sm tabular-nums text-slate-600 dark:text-slate-400">
            {start + 1} to {start + visible.length} of {rows.length.toLocaleString("en-IN")}
          </p>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous page" aria-disabled={page === 0} onClick={() => turnTo(page - 1)} className={pagerButton}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next page" aria-disabled={page === pages - 1} onClick={() => turnTo(page + 1)} className={pagerButton}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

export default EntityGrid;
