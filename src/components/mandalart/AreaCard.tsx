'use client';

import { useMandalartStore } from '@/store/mandalartStore';
import type { AreaWithCells } from '@/lib/supabase/types';

interface AreaCardProps {
  area: AreaWithCells;
}

export function AreaCard({ area }: AreaCardProps) {
  const setSelectedCell = useMandalartStore((s) => s.setSelectedCell);
  const doneCells = area.cells.filter((c) => c.is_done).length;
  const totalCells = area.cells.length;
  const pct = totalCells > 0 ? Math.round((doneCells / totalCells) * 100) : 0;

  return (
    <div
      className="rounded-2xl border p-4"
      style={{ backgroundColor: area.color, borderColor: area.color }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">{area.label}</h3>
        <span className="text-xs text-gray-500 font-medium">
          {doneCells}/{totalCells} · {pct}%
        </span>
      </div>
      <div className="w-full bg-white/60 rounded-full h-1.5 mb-4">
        <div
          className="bg-(--color-dodgers) h-1.5 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {area.cells.map((cell) => (
          <button
            key={cell.id}
            onClick={() => {
              if (cell.text) setSelectedCell({ areaId: area.id, cell });
            }}
            className={`text-left px-3 py-2 rounded-lg text-xs transition-all border ${
              cell.is_done
                ? 'bg-white/40 text-gray-400 line-through border-white/40'
                : 'bg-white/70 text-gray-700 hover:bg-white border-white/70'
            }`}
          >
            {cell.text || <span className="text-gray-300">—</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
