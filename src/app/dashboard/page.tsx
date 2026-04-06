import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Mandalart } from '@/lib/supabase/types';

async function getStats(
  mandalartId: string,
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const { data: areas } = await supabase
    .from('areas')
    .select('id')
    .eq('mandalart_id', mandalartId);

  if (!areas || areas.length === 0) return { total: 0, done: 0 };

  const areaIds = areas.map((a) => a.id);
  const { data: cells } = await supabase
    .from('cells')
    .select('is_done')
    .in('area_id', areaIds);

  const total = cells?.length ?? 0;
  const done = cells?.filter((c) => c.is_done).length ?? 0;
  return { total, done };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: mandalarts } = await supabase
    .from('mandalarts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const statsMap: Record<string, { total: number; done: number }> = {};
  if (mandalarts) {
    await Promise.all(
      mandalarts.map(async (m: Mandalart) => {
        statsMap[m.id] = await getStats(m.id, supabase);
      }),
    );
  }

  const handleSignOut = async () => {
    'use server';
    const sb = await createClient();
    await sb.auth.signOut();
    redirect('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-ria font-bold text-(--color-dodgers)"
          >
            Manda.
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user.email}</span>
            <form action={handleSignOut}>
              <button className="text-sm font-semibold text-gray-500 cursor-pointer hover:text-(--color-dodgers)">
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">내 만다라트</h1>
          <Link
            href="/mandalart/new"
            className="px-4 py-2 bg-(--bg-primary) text-white rounded-lg text-sm font-medium hover:bg-(--hover-dodgers) transition-colors"
          >
            + 새로 만들기
          </Link>
        </div>

        {!mandalarts || mandalarts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🎯</div>
            <p className="text-gray-500 mb-6">
              아직 만다라트가 없습니다.
              <br />첫 번째 목표를 만들어보세요!
            </p>
            <Link
              href="/mandalart/new"
              className="px-6 py-3 bg-(--color-dodgers) text-white rounded-xl font-medium hover:bg-(--hover-dodgers) transition-colors"
            >
              만다라트 만들기
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mandalarts.map((m: Mandalart) => {
              const stats = statsMap[m.id] ?? { total: 0, done: 0 };
              const pct =
                stats.total > 0
                  ? Math.round((stats.done / stats.total) * 100)
                  : 0;
              return (
                <Link
                  key={m.id}
                  href={`/mandalart/${m.id}`}
                  className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h2 className="font-semibold text-gray-900 group-hover:text-(--color-dodgers) transition-colors line-clamp-2">
                      {m.title}
                    </h2>
                    {m.is_public && (
                      <span className="ml-2 shrink-0 px-2 py-0.5 bg-green-50 text-green-600 rounded-full text-xs font-medium">
                        공개
                      </span>
                    )}
                  </div>
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>달성률</span>
                      <span>
                        {stats.done}/{stats.total} · {pct}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className="bg-(--color-dodgers) h-1.5 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">
                    {new Date(m.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
