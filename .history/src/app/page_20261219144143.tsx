'use client';

import { useMemo, useState } from 'react';
import { GameBoard } from '@/../board';
import { SortableMoveList } from '@/../gamesettings';
import { DEFAULT_MOVES } from '@/../logika';

type MoveItem = { id: string; label: string };

export default function Page() {
  const [items, setItems] = useState<MoveItem[]>(() =>
    DEFAULT_MOVES.map((label, i) => ({ id: `move-${i}-${label}`, label }))
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  const moves = useMemo(() => items.map((x) => x.label), [items]);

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

          <SortableMoveList items={items} onChange={setItems} />
        </section>
      )}
    </main>
  );
}