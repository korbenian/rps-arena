'use client'
import { useState } from "react"

import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { move } from '@dnd-kit/helpers';
export function SortableRow({id,index,value,onRename}:{id:string,index:number,value:string,onRename:(nextvalue:string[])=>void}){
    const{ref,handleRef,isDragging}=useSortable({id,index})
}