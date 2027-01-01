"use client";

import { useEffect, useState } from "react";

/** 답변 모음 남은 자리: 이벤트 id → { left, size }. 한 화면의 카드들이 물은 것을 모아 한 번에 받는다(/api/answers GET). */
export type PoolLeft = { left: number; size: number };

const known = new Map<string, PoolLeft | null>();
const listeners = new Set<() => void>();
let waiting = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;

function flush() {
  timer = null;
  const ids = [...waiting];
  waiting = new Set();
  for (let start = 0; start < ids.length; start += 100) {
    const part = ids.slice(start, start + 100);
    fetch(`/api/answers?ids=${part.map(encodeURIComponent).join(",")}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { left?: Record<string, PoolLeft> } | null) => {
        for (const id of part) known.set(id, body?.left?.[id] ?? null);
        for (const listener of listeners) listener();
      })
      .catch(() => {});
  }
}

/** 답변 모음이 있는 이벤트(hasPool)만 물어본다. 받기 전이거나 없으면 undefined */
export function usePoolLeft(id: string, pooled: boolean): PoolLeft | undefined {
  const [, redraw] = useState(0);
  useEffect(() => {
    if (!pooled) return;
    const listener = () => redraw((count) => count + 1);
    listeners.add(listener);
    if (!known.has(id)) {
      waiting.add(id);
      timer ??= setTimeout(flush, 50);
    }
    return () => {
      listeners.delete(listener);
    };
  }, [id, pooled]);
  return pooled ? (known.get(id) ?? undefined) : undefined;
}
