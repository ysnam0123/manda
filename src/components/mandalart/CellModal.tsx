'use client';

import { useEffect, useRef } from 'react';
import { useMandalartStore } from '@/store/mandalartStore';
import { createClient } from '@/lib/supabase/client';

export function CellModal() {
  const { selectedCell, setSelectedCell, updateCell } = useMandalartStore();
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCell(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setSelectedCell]);

  if (!selectedCell) return null;

  const { areaId, cell } = selectedCell;

  const handleToggleDone = async () => {
    const supabase = createClient();
    const newDone = !cell.is_done;
    await supabase.from('cells').update({ is_done: newDone }).eq('id', cell.id);
    updateCell(areaId, cell.id, { is_done: newDone });
    setSelectedCell({ areaId, cell: { ...cell, is_done: newDone } });
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => {
        if (e.target === overlayRef.current) setSelectedCell(null);
      }}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 leading-tight pr-4">
            {cell.text}
          </h2>
          <button
            onClick={() => setSelectedCell(null)}
            className="text-gray-400 hover:text-gray-600 shrink-0"
          >
            ✕
          </button>
        </div>

        {cell.description && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
              설명
            </p>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {cell.description}
            </p>
          </div>
        )}

        {cell.next_step && (
          <div className="mb-6">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
              다음 단계
            </p>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {cell.next_step}
            </p>
          </div>
        )}

        <button
          onClick={handleToggleDone}
          className={`w-full py-2.5 rounded-xl font-medium text-sm transition-colors ${
            cell.is_done
              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              : 'bg-(--color-dodgers) text-white hover:bg-(--hover-dodgers)'
          }`}
        >
          {cell.is_done ? '✓ 완료됨 — 취소하기' : '완료로 표시하기'}
        </button>
      </div>
    </div>
  );
}
