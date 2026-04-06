'use client';

import { useMandalartStore } from '@/store/mandalartStore';
import type { Cell as CellType } from '@/lib/supabase/types';

const AREA_COLORS: Record<string, string> = {
  '#FDE8E8': 'bg-red-100 hover:bg-red-200 border-red-200',
  '#FEF3E8': 'bg-orange-100 hover:bg-orange-200 border-orange-200',
  '#FEFCE8': 'bg-yellow-100 hover:bg-yellow-200 border-yellow-200',
  '#F0FDF4': 'bg-green-100 hover:bg-green-200 border-green-200',
  '#E8F8FD': 'bg-cyan-100 hover:bg-cyan-200 border-cyan-200',
  '#EEF2FF': 'bg-indigo-100 hover:bg-indigo-200 border-indigo-200',
  '#F5F3FF': 'bg-violet-100 hover:bg-violet-200 border-violet-200',
  '#FDF2F8': 'bg-pink-100 hover:bg-pink-200 border-pink-200',
  '#F9FAFB': 'bg-gray-100 hover:bg-gray-200 border-gray-200',
};

interface CellProps {
  cell: CellType;
  areaId: string;
  areaColor: string;
  isCenter?: boolean;
  isAreaCenter?: boolean;
  readOnly?: boolean;
}

export function Cell({
  cell,
  areaId,
  areaColor,
  isCenter,
  isAreaCenter,
  readOnly,
}: CellProps) {
  const setSelectedCell = useMandalartStore((s) => s.setSelectedCell);

  const colorClass =
    AREA_COLORS[areaColor] ?? 'bg-gray-100 hover:bg-gray-200 border-gray-200';

  const handleClick = () => {
    if (readOnly || (!cell.text && !cell.description && !cell.next_step))
      return;
    setSelectedCell({ areaId, cell });
  };

  return (
    <div
      onClick={handleClick}
      className={`
        relative flex items-center justify-center p-1 border rounded text-center cursor-pointer transition-all
        ${
          isCenter
            ? 'bg-(--color-dodgers) border-(--color-dodgers) text-white font-bold'
            : isAreaCenter
              ? `${colorClass} font-semibold border-2`
              : `${colorClass} border`
        }
        ${cell.is_done && !isCenter ? 'opacity-60' : ''}
        min-h-[40px] md:min-h-[52px]
      `}
    >
      {cell.is_done && !isCenter && (
        <span className="absolute top-0.5 right-0.5 text-xs">✓</span>
      )}
      <span className="text-xs md:text-sm leading-tight line-clamp-2 break-keep">
        {cell.text || ''}
      </span>
    </div>
  );
}
