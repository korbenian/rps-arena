'use client';

import { useState } from 'react';
import { GameBoard } from '@/../board';
import { DEFAULT_MOVES } from '@/../logika';

export default function HomePage() {
  const [moves, setMoves] = useState<string[]>(DEFAULT_MOVES);

  return (
    <main className="min-h-screen bg-black px-4 py-10">
      <GameBoard
        moves={moves}
        onOpenSettings={() => {
          // Сюда следующим шагом подключим модалку/панель настроек с drag-and-drop
          setMoves(moves);
        }}
      />
    </main>
  );
}