'use client';

import { useMemo, useState } from 'react';
import { GameBoard } from '@/../board';
import { SortableMoveList, type MoveItem } from '@/../gamesettings';
import {
  DEFAULT_MOVES,
  isValidMoveCount,
  PickRandomMoveName,
} from '@/../logika';

const ODD_COUNTS = [3, 5, 7, 9] as const;

function resizeMoveItems(current: MoveItem[], nextCount: number): MoveItem[] {
  if (nextCount < current.length) {
    return current.slice(0, nextCount);
  }

  const next = [...current];
  let counter = 0;

  while (next.length < nextCount) {
    const existingLabels = next.map((x) => x.label);
    const candidate = PickRandomMoveName(existingLabels);
    const label = existingLabels.includes(candidate)
      ? `${candidate} ${++counter}`
      : candidate;

    next.push({
      id: `move-${crypto.randomUUID()}`,
      label,
    });
  }

  return next;
}

export default function Page() {
  const [items, setItems] = useState<MoveItem[]>(() =>
    DEFAULT_MOVES.map((label, i) => ({ id: `move-${i}-${label}`, label }))
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  const moves = useMemo(() => items.map((x) => x.label), [items]);

  const handleCountChange = (nextCount: number) => {
    if (!isValidMoveCount(nextCount) || nextCount === items.length) return;
    setItems((prev) => resizeMoveItems(prev, nextCount));
  };

  const handleFillRandomNames = () => {
    setItems((prev) => {
      const acc: MoveItem[] = [];
      for (const item of prev) {
        const label = PickRandomMoveName(acc.map((x) => x.label));
        acc.push({ ...item, label });
      }
      return acc;
    });
  };

  return (
    <main className="space-y-4 p-4">
      <GameBoard
        moves={moves}
        onOpenSettings={() => setSettingsOpen((prev) => !prev)}
      />

      {settingsOpen && (
        <section className="mx-auto w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950 p-4 text-neutral-100">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Порядок и имена ходов</h2>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="text-xs text-neutral-400 hover:text-white"
            >
              Закрыть
            </button>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-neutral-300">
              Число ходов:
              <select
                value={items.length}
                onChange={(e) => handleCountChange(Number(e.target.value))}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-white"
              >
                {ODD_COUNTS.map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleFillRandomNames}
              className="rounded-lg border border-neutral-700 px-3 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
            >
              Автоимена
            </button>
          </div>

          <SortableMoveList items={items} onChange={setItems} />
        </section>
      )}
    </main>
  );
}