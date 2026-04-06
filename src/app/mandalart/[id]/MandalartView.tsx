'use client';

import { useEffect } from 'react';
import { useMandalartStore } from '@/store/mandalartStore';
import { Grid } from '@/components/mandalart/Grid';
import { AreaCard } from '@/components/mandalart/AreaCard';
import { CellModal } from '@/components/mandalart/CellModal';
import type { MandalartWithAreas } from '@/lib/supabase/types';

interface MandalartViewProps {
  mandalart: MandalartWithAreas;
}

export function MandalartView({ mandalart }: MandalartViewProps) {
  const { setCurrent, current } = useMandalartStore();

  useEffect(() => {
    setCurrent(mandalart);
  }, [mandalart, setCurrent]);

  const data = current ?? mandalart;

  const allCells = data.areas.flatMap((a) => a.cells);
  const totalDone = allCells.filter((c) => c.is_done).length;
  const totalCells = allCells.length;
  const totalPct =
    totalCells > 0 ? Math.round((totalDone / totalCells) * 100) : 0;

  return (
    <main className="max-w-5xl mx-auto px-2 md:px-6 py-4 md:py-6">
      {/* 전체 진행률 */}
      <div className="bg-white rounded-2xl border border-gray-100 px-4 py-3 mb-4 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>전체 달성률</span>
            <span className="font-medium text-gray-700">
              {totalDone}/{totalCells} · {totalPct}%
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-(--color-dodgers) h-2 rounded-full transition-all"
              style={{ width: `${totalPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 9x9 그리드 (데스크탑) */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 p-3 mb-6">
        <Grid mandalart={data} />
      </div>

      {/* 모바일: Area 카드 리스트 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden mb-6">
        {data.areas
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((area) => (
            <AreaCard key={area.id} area={area} />
          ))}
      </div>

      {/* 데스크탑: Area별 진행률 요약 */}
      <div className="hidden md:grid grid-cols-4 gap-3">
        {data.areas
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((area) => {
            const done = area.cells.filter((c) => c.is_done).length;
            const total = area.cells.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div
                key={area.id}
                className="rounded-xl px-3 py-2 border"
                style={{ backgroundColor: area.color, borderColor: area.color }}
              >
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-gray-700">
                    {area.label}
                  </span>
                  <span className="text-gray-500">{pct}%</span>
                </div>
                <div className="w-full bg-white/60 rounded-full h-1">
                  <div
                    className="bg-(--color-dodgers) h-1 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
      </div>

      <CellModal />
    </main>
  );
}
