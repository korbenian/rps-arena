'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  computeHmacSha256,
  DEFAULT_MOVES,
  generateSecretKey,
  getBeatenMoves,
  resolveOutcome,
  type RoundOutcome,
} from '@/../logika';

type RoundData = {
  compIndex: number;
  compMove: string;
  secretKey: string;
  hmac: string;
};

type GameBoardProps = {
  moves?: string[];
  onOpenSettings?: () => void;
};

const OUTCOME_LABEL: Record<RoundOutcome, string> = {
  win: 'Победа',
  lose: 'Поражение',
  draw: 'Ничья',
};

export function GameBoard({
  moves = DEFAULT_MOVES,
  onOpenSettings,
}: GameBoardProps) {
  const [round, setRound] = useState<RoundData | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [userIndex, setUserIndex] = useState<number | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'valid' | 'invalid'>(
    'idle'
  );

  const movesSignature = useMemo(() => moves.join('\u0000'), [moves]);

  const createRound = useCallback(
    async (isCancelled?: () => boolean) => {
      if (moves.length === 0) {
        setRound(null);
        return;
      }

      setIsPreparing(true);
      setUserIndex(null);
      setVerifyStatus('idle');

      try {
        const compIndex = Math.floor(Math.random() * moves.length);
        const compMove = moves[compIndex];
        const secretKey = generateSecretKey(16);
        const message = `${compIndex}:${compMove}`;
        const hmac = await computeHmacSha256(secretKey, message);

        if (isCancelled?.()) return;
        setRound({ compIndex, compMove, secretKey, hmac });
      } finally {
        if (!isCancelled?.()) {
          setIsPreparing(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [movesSignature]
  );

  useEffect(() => {
    let cancelled = false;
    void createRound(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [createRound]);

  const outcome: RoundOutcome | null = useMemo(() => {
    if (userIndex === null || !round) return null;
    return resolveOutcome(moves, userIndex, round.compIndex);
  }, [moves, round, userIndex]);

  async function handleVerify() {
    if (!round) return;
    const message = `${round.compIndex}:${round.compMove}`;
    const recalculated = await computeHmacSha256(round.secretKey, message);
    setVerifyStatus(recalculated === round.hmac ? 'valid' : 'invalid');
  }

  return (
    <section className="mx-auto w-full max-w-2xl space-y-5 rounded-2xl border border-neutral-800 bg-neutral-950 p-6 text-neutral-100">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">RPS Arena</h1>
          <p className="text-xs text-neutral-400">
            Ходов в круге: {moves.length} · Честный раунд через HMAC-SHA256
          </p>
        </div>

        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-medium hover:bg-neutral-800"
          >
            Настройки ходов
          </button>
        )}
      </div>

      <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-3 text-xs">
        <div className="mb-1 font-medium text-neutral-300">
          HMAC компьютера (зафиксирован до твоего хода):
        </div>
        <div className="break-all font-mono text-neutral-400">
          {isPreparing || !round ? 'Генерация хэша...' : round.hmac}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {moves.map((move, idx) => {
          const isPicked = userIndex === idx;
          const beaten = getBeatenMoves(moves, idx);

          return (
            <button
              key={`${idx}-${move}`}
              type="button"
              disabled={userIndex !== null || isPreparing || !round}
              onClick={() => setUserIndex(idx)}
              className={`rounded-xl border p-3 text-left transition disabled:cursor-not-allowed ${
                isPicked
                  ? 'border-emerald-500 bg-emerald-950/40'
                  : 'border-neutral-800 bg-neutral-900 hover:border-neutral-600 disabled:opacity-50'
              }`}
            >
              <div className="font-semibold">{move}</div>
              <div className="mt-1 text-[11px] text-neutral-400">
                Бьёт: {beaten.join(', ') || '—'}
              </div>
            </button>
          );
        })}
      </div>

      {round && outcome && userIndex !== null && (
        <div className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-bold">{OUTCOME_LABEL[outcome]}</span>
            <span className="text-neutral-300">
              Ты: <b>{moves[userIndex]}</b> · Компьютер: <b>{round.compMove}</b>
            </span>
          </div>

          <div className="space-y-1 break-all font-mono text-xs text-neutral-400">
            <div>
              <span className="text-neutral-200">Key:</span> {round.secretKey}
            </div>
            <div>
              <span className="text-neutral-200">Payload:</span> {round.compIndex}:
              {round.compMove}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleVerify}
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-medium hover:bg-neutral-800"
            >
              Проверить HMAC
            </button>

            {verifyStatus === 'valid' && (
              <span className="text-xs font-medium text-emerald-400">
                Совпадает — ход не подменяли
              </span>
            )}
            {verifyStatus === 'invalid' && (
              <span className="text-xs font-medium text-rose-400">
                Не совпадает
              </span>
            )}

            <button
              type="button"
              onClick={() => void createRound()}
              className="ml-auto rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
            >
              Новый раунд
            </button>
          </div>
        </div>
      )}
    </section>
  );
}