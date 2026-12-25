/**
 * Reordering a vertical list by dragging its rows: the row follows the
 * pointer, the others make room, and on release it glides into its place.
 * A mouse can grab the whole row; a finger only the [data-grip], so that the
 * rest of the row still scrolls the page.  The grip also takes the arrow keys.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** `list` with the entry at `from` moved to `to`. */
export function moveTo<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export interface RowBox {
  top: number;
  height: number;
}

/** Where row `from` lands when its top is dragged to `y`: past a row's middle takes its place. */
export function dropIndex(rows: readonly RowBox[], from: number, y: number): number {
  const middle = (r: RowBox) => r.top + r.height / 2;
  const bottom = y + rows[from].height;
  let to = from;
  while (to < rows.length - 1 && bottom > middle(rows[to + 1])) to++;
  while (to > 0 && to <= from && y < middle(rows[to - 1])) to--;
  return to;
}

const GLIDE = 200;
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
/** Pixels before a press becomes a drag; less is a click. */
const SLACK = 5;
/** Near the top or bottom of the window the page scrolls along. */
const EDGE = 70;

export function useDragSort(ids: readonly string[], onMove: (from: number, to: number) => void) {
  const list = useRef<HTMLOListElement>(null);
  /** The row being dragged, and the place it would take now. */
  const [drag, setDrag] = useState<{ id: string; from: number; to: number } | null>(null);
  const latest = useRef({ ids, onMove });
  latest.current = { ids, onMove };
  const active = useRef<{
    id: string;
    from: number;
    to: number;
    grab: number;
    /** Where the row was on the screen when it was picked up. */
    screenTop: number;
    listHeight: number;
    pointer: number;
    rows: RowBox[];
    settling: boolean;
  } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  /** The dropped row stays where it is on the screen when the boxes open again. */
  const dropped = useRef<{ id: string; top: number } | null>(null);
  const focusGrip = useRef<string | null>(null);

  const rowAt = (i: number) => list.current?.children[i] as HTMLElement | undefined;

  const place = () => {
    const a = active.current;
    if (!a || a.settling || !a.rows.length || !list.current) return;
    const last = a.rows[a.rows.length - 1];
    const free = a.pointer - a.grab - list.current.getBoundingClientRect().top;
    const y = Math.min(Math.max(free, a.rows[0].top - 10), last.top + last.height - a.rows[a.from].height + 10);
    const row = rowAt(a.from);
    if (row) row.style.transform = `translateY(${y - a.rows[a.from].top}px)`;
    const to = dropIndex(a.rows, a.from, y);
    if (to !== a.to) {
      a.to = to;
      setDrag({ id: a.id, from: a.from, to });
    }
  };

  // Open boxes are folded while dragging, so the rows are measured after that.
  const dragging = drag?.id ?? null;
  useLayoutEffect(() => {
    const a = active.current;
    const drop = dropped.current;
    if (!dragging && drop) {
      dropped.current = null;
      const top = rowAt(ids.indexOf(drop.id))?.getBoundingClientRect().top ?? drop.top;
      if (top !== drop.top) window.scrollBy({ top: top - drop.top, behavior: "instant" });
    }
    if (!dragging || !a || !list.current) return;
    // Folding must not shorten the page, which would scroll it.
    list.current.style.minHeight = `${a.listHeight}px`;
    // A box that folds above must not pull the rows away from under the pointer.
    const pulled = a.screenTop - (rowAt(a.from)?.getBoundingClientRect().top ?? a.screenTop);
    list.current.style.paddingTop = `${Math.max(0, pulled)}px`;
    a.rows = [...list.current.children].map((el) => ({
      top: (el as HTMLElement).offsetTop,
      height: (el as HTMLElement).offsetHeight,
    }));
    place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  useLayoutEffect(() => {
    if (!focusGrip.current) return;
    const i = ids.indexOf(focusGrip.current);
    focusGrip.current = null;
    rowAt(i)?.querySelector<HTMLElement>("[data-grip]")?.focus();
  }, [ids]);

  useEffect(() => () => stop.current?.(), []);

  const clear = (from: number) => {
    const row = rowAt(from);
    if (row) {
      if (active.current) dropped.current = { id: active.current.id, top: row.getBoundingClientRect().top };
      row.style.transform = row.style.transition = "";
    }
    if (list.current) list.current.style.paddingTop = list.current.style.minHeight = "";
    active.current = null;
    setDrag(null);
  };

  const release = (keep: boolean) => {
    const a = active.current;
    if (!a || a.settling) return;
    a.settling = true;
    const to = keep && a.rows.length ? a.to : a.from;
    setDrag({ id: a.id, from: a.from, to });
    const [mine, target] = [a.rows[a.from], a.rows[to]];
    const row = rowAt(a.from);
    const end = !mine ? 0 : to > a.from ? target.top + target.height - mine.height : target.top;
    if (row && mine) {
      row.style.transition = `transform ${GLIDE}ms ${EASE}`;
      row.style.transform = `translateY(${end - mine.top}px)`;
    }
    const timer = setTimeout(() => {
      stop.current = null;
      clear(a.from);
      // The list may have changed meanwhile: move only the row that was held.
      if (to !== a.from && latest.current.ids[a.from] === a.id) latest.current.onMove(a.from, to);
    }, GLIDE);
    stop.current = () => clearTimeout(timer);
  };

  const onPointerDown = (id: string) => (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const grip = !!target.closest("[data-grip]");
    if (e.button !== 0 || !e.isPrimary || active.current || ids.length < 2) return;
    if (!grip && (e.pointerType !== "mouse" || target.closest("[data-no-drag]"))) return;
    const bar = e.currentTarget;
    const { pointerId, clientY: startY } = e;
    const from = ids.indexOf(id);
    const row = rowAt(from);
    if (!row) return;
    const grab = startY - row.getBoundingClientRect().top;
    let frame = 0;

    const scrollAlong = () => {
      const a = active.current;
      if (!a || a.settling) return;
      const over =
        a.pointer < EDGE
          ? a.pointer - EDGE
          : Math.max(0, a.pointer - (window.innerHeight - EDGE));
      if (over) {
        window.scrollBy({ top: over / 5, behavior: "instant" });
        place();
      }
      frame = requestAnimationFrame(scrollAlong);
    };
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (active.current) {
        active.current.pointer = ev.clientY;
        place();
      } else if (Math.abs(ev.clientY - startY) > SLACK) {
        active.current = {
          id,
          from,
          to: from,
          grab,
          screenTop: row.getBoundingClientRect().top,
          listHeight: list.current?.offsetHeight ?? 0,
          pointer: ev.clientY,
          rows: [],
          settling: false,
        };
        // Keeps the pointer while it passes over the live preview's frame.
        bar.setPointerCapture(pointerId);
        setDrag({ id, from, to: from });
        frame = requestAnimationFrame(scrollAlong);
      }
    };
    const finish = (keep: boolean) => {
      stop.current?.();
      stop.current = null;
      if (!active.current) return;
      // The click that follows a drag does not open or close the box.
      const swallow = (ev: MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 60);
      release(keep);
    };
    const up = (ev: PointerEvent) => ev.pointerId === pointerId && finish(true);
    const cancel = (ev: PointerEvent) => ev.pointerId === pointerId && finish(false);
    const key = (ev: KeyboardEvent) => ev.key === "Escape" && finish(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    stop.current = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
    };
  };

  const onGripKey = (id: string) => (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    const from = ids.indexOf(id);
    const to = from + dir;
    if (active.current || to < 0 || to >= ids.length) return;
    focusGrip.current = id;
    onMove(from, to);
  };

  /** The other rows make room for the one that is held. */
  const rowStyle = (index: number): React.CSSProperties | undefined => {
    if (!drag) return undefined;
    if (index === drag.from) return { position: "relative", zIndex: 10 };
    const rows = active.current?.rows ?? [];
    const gap = rows.length > 1 ? rows[1].top - rows[0].top - rows[0].height : 0;
    const step = (rows[drag.from]?.height ?? 0) + gap;
    const shift =
      index > drag.from && index <= drag.to ? -step : index < drag.from && index >= drag.to ? step : 0;
    return { transform: `translateY(${shift}px)`, transition: `transform ${GLIDE}ms ${EASE}` };
  };

  return { list, dragging, onPointerDown, onGripKey, rowStyle };
}
