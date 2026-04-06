import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { MandalartView } from './MandalartView';
import type { MandalartWithAreas, AreaWithCells } from '@/lib/supabase/types';

export default async function MandalartPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: mandalart } = await supabase
    .from('mandalarts')
    .select('*')
    .eq('id', id)
    .single();

  if (!mandalart) notFound();
  if (!mandalart.is_public && !user) redirect('/login');
  if (!mandalart.is_public && user && mandalart.user_id !== user.id) notFound();

  const { data: areas } = await supabase
    .from('areas')
    .select('*')
    .eq('mandalart_id', id)
    .order('position');

  const areaIds = (areas ?? []).map((a) => a.id);
  const { data: cells } = await supabase
    .from('cells')
    .select('*')
    .in('area_id', areaIds)
    .order('position');

  const areasWithCells: AreaWithCells[] = (areas ?? []).map((area) => ({
    ...area,
    cells: (cells ?? []).filter((c) => c.area_id === area.id),
  }));

  const mandalartWithAreas: MandalartWithAreas = {
    ...mandalart,
    areas: areasWithCells,
  };

  // 전체 통계
  const allCells = cells ?? [];
  const totalDone = allCells.filter((c) => c.is_done).length;
  const totalCells = allCells.length;
  const totalPct =
    totalCells > 0 ? Math.round((totalDone / totalCells) * 100) : 0;

  const isOwner = user?.id === mandalart.user_id;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-gray-400 hover:text-gray-600 text-lg"
            >
              ←
            </Link>
            <div>
              <h1 className="font-bold text-gray-900 text-sm md:text-base leading-tight">
                {mandalart.title}
              </h1>
              <p className="text-xs text-gray-400">
                {totalDone}/{totalCells} 완료 · {totalPct}%
              </p>
            </div>
          </div>
          {isOwner && (
            <Link
              href={`/mandalart/${id}/edit`}
              className="px-3 py-1.5 bg-(--color-dodgers) text-white rounded-lg text-xs font-medium hover:bg-(--hover-dodgers)"
            >
              편집
            </Link>
          )}
        </div>
      </header>

      <MandalartView mandalart={mandalartWithAreas} />
    </div>
  );
}
