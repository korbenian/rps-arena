'use client'
import { useState } from "react"

const DEFAULT_MOVES = [
  'Rock',
  'Paper',
  'Scissors',
  'Spock',
  'Lizard',
  'Fire',
  'Water',
  'Air',
  'Lightning',
];

interface GameSetting{
    moves:string[]
    onChangeMoves:(nextMoves:string[])=>void
}