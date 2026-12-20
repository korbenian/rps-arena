'use client'
import { useState } from "react"

import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { move } from '@dnd-kit/helpers';
 function SortableMoveRow({id,index,value,onRename}:{id:string,index:number,value:string,onRename:(nextvalue:string)=>void}){
    const{ref,handleRef,isDragging}=useSortable({id,index})
return(
    <li
    ref={ref}
    className={`flex items-center gap-2 rounded border p-2 ${
        isDragging ? 'opacity-60' : ''
      }`}>
<button
ref={handleRef}
type="button"
className="cursor-grab px-1.5 text-xs opacity-70"
aria-label="Перетащить ход"
>
    ::
</button>
<span className="text-xs opacity-60">#{index}</span>
<input type="text" value={value} onChange={(e)=>onRename(e.target.value)} className="flex-1 rounded border px-2 py-1 text-sm" />

    </li>
)


}
export function SortableMovesList({
  items,
  onChange,
}: {
  items: { id: string; label: string }[];
  onChange: (next: { id: string; label: string }[]) => void;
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