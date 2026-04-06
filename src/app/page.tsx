import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      <header className="px-6 py-4 flex justify-between items-center max-w-6xl mx-auto w-full">
        <span className="text-2xl font-bold font-ria select-none text-(--color-dodgers)">
          Manda.
        </span>
        <Link
          href="/login"
          className="px-4 py-2 rounded-lg bg-(--bg-primary) text-white text-sm font-medium hover:bg-(--hover-dodgers) transition-colors"
        >
          시작하기
        </Link>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center px-6 text-center py-20">
        <h1 className="text-5xl font-bold text-gray-700 mb-6 leading-tight">
          목표를 <span className="text-(--color-dodgers)">9×9 그리드</span>로
          <br />
          체계화하세요
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-xl">
          만다라트는 하나의 핵심 목표를 8개 영역, 64개 세부 실행 계획으로
          분해하는 목표 관리 도구입니다.
        </p>
        <Link
          href="/login"
          className="px-8 py-4 rounded-xl bg-(--color-dodgers) text-white text-lg font-semibold hover:bg-(--hover-dodgers) transition-colors shadow-lg shadow-(--color-dodgers)"
        >
          무료로 시작하기 →
        </Link>
      </section>

      <section className="max-w-5xl mx-auto w-full px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: '🎯',
              title: '명확한 목표 설정',
              desc: '핵심 목표를 중앙에 두고 8가지 핵심 영역으로 구체화합니다.',
            },
            {
              icon: '📊',
              title: '진행률 추적',
              desc: '각 영역별, 전체 목표 달성률을 한눈에 확인합니다.',
            },
            {
              icon: '📱',
              title: '모바일 최적화',
              desc: '어디서든 목표를 확인하고 체크할 수 있습니다.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
