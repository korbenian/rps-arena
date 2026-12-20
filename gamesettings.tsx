'use client';

import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { move } from '@dnd-kit/helpers';

export type MoveItem = {
  id: string;
  label: string;
};

function SortableMoveRow({
  id,
  index,
  value,
  onRename,
}: {
  id: string;
  index: number;
  value: string;
  onRename: (nextValue: string) => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({ id, index });

  return (
    <li
      ref={ref}
      className={`flex items-center gap-2 rounded border border-neutral-800 bg-neutral-900 p-2 ${
        isDragging ? 'opacity-60' : ''
      }`}
    >
      <button
        ref={handleRef}
        type="button"
        className="cursor-grab px-1.5 text-xs text-neutral-400 active:cursor-grabbing"
        aria-label="Перетащить ход"
      >
        ::
      </button>
      <span className="text-xs text-neutral-500">#{index}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onRename(e.target.value)}
        className="flex-1 rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-sm text-neutral-100"
      />
    </li>
  );
}

export function SortableMoveList({
  items,
  onChange,
}: {
  items: MoveItem[];
  onChange: (next: MoveItem[]) => void;
}) {
  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (event.canceled) return;
        onChange(move(items, event));
      }}
    >
      <ul className="space-y-2">
        {items.map((item, index) => (
          <SortableMoveRow
            key={item.id}
            id={item.id}
            index={index}
            value={item.label}
            onRename={(label) => {
              const next = [...items];
              next[index] = { ...item, label };
              onChange(next);
            }}
          />
        ))}
      </ul>
    </DragDropProvider>
  );
}