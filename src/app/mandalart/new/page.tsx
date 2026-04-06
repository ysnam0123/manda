'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const AREA_COLORS = [
  '#FDE8E8',
  '#FEF3E8',
  '#FEFCE8',
  '#F0FDF4',
  '#E8F8FD',
  '#EEF2FF',
  '#F5F3FF',
  '#FDF2F8',
];

const AREA_LABELS = [
  '신체',
  '정신',
  '가족',
  '경제',
  '직업',
  '취미',
  '인맥',
  '성장',
];

type Step = 1 | 2 | 3;

export default function NewMandalartPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [title, setTitle] = useState('');
  const [areas, setAreas] = useState(
    Array.from({ length: 8 }, (_, i) => ({
      position: i,
      label: AREA_LABELS[i] ?? '',
      color: AREA_COLORS[i],
    })),
  );
  const [loading, setLoading] = useState(false);

  const updateAreaLabel = (pos: number, label: string) => {
    setAreas((prev) =>
      prev.map((a) => (a.position === pos ? { ...a, label } : a)),
    );
  };

  const updateAreaColor = (pos: number, color: string) => {
    setAreas((prev) =>
      prev.map((a) => (a.position === pos ? { ...a, color } : a)),
    );
  };

  const handleCreate = async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push('/login');
      return;
    }

    const { data: mandalart, error: mErr } = await supabase
      .from('mandalarts')
      .insert({ title, user_id: user.id, is_public: false })
      .select()
      .single();

    if (mErr || !mandalart) {
      setLoading(false);
      return;
    }

    const { data: insertedAreas, error: aErr } = await supabase
      .from('areas')
      .insert(areas.map((a) => ({ ...a, mandalart_id: mandalart.id })))
      .select();

    if (aErr || !insertedAreas) {
      setLoading(false);
      return;
    }

    // 각 area에 8개 빈 셀 생성
    const cells = insertedAreas.flatMap((area) =>
      Array.from({ length: 8 }, (_, i) => ({
        area_id: area.id,
        position: i,
        text: '',
        description: '',
        next_step: '',
        is_done: false,
      })),
    );
    await supabase.from('cells').insert(cells);

    router.push(`/mandalart/${mandalart.id}/edit`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="text-gray-400 hover:text-gray-600"
        >
          ←
        </button>
        <h1 className="font-semibold text-gray-900">새 만다라트 만들기</h1>
      </header>

      {/* 진행 단계 */}
      <div className="max-w-xl mx-auto w-full px-6 py-4">
        <div className="flex items-center gap-2 mb-8">
          {([1, 2, 3] as Step[]).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step >= s
                    ? 'bg-(--color-dodgers) text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`h-0.5 w-8 transition-colors ${step > s ? 'bg-(--color-dodgers)' : 'bg-gray-200'}`}
                />
              )}
            </div>
          ))}
          <span className="ml-2 text-sm text-gray-500">
            {step === 1 ? '목표 입력' : step === 2 ? '8영역 설정' : '완성!'}
          </span>
        </div>

        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              핵심 목표를 입력하세요
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              만다라트의 중심이 되는 목표입니다.
            </p>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 프로 야구선수가 되기"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-(--color-dodgers) text-lg"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && title.trim()) setStep(2);
              }}
            />
            <button
              onClick={() => setStep(2)}
              disabled={!title.trim()}
              className="w-full mt-4 py-3 bg-(--color-dodgers) text-white rounded-xl font-medium disabled:opacity-40 hover:bg-(--hover-dodgers) transition-colors"
            >
              다음 →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              8가지 핵심 영역을 설정하세요
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              목표를 달성하기 위한 핵심 영역들을 입력하세요.
            </p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {areas.map((area) => (
                <div
                  key={area.position}
                  className="rounded-xl border-2 p-3"
                  style={{
                    borderColor: area.color,
                    backgroundColor: area.color,
                  }}
                >
                  <div className="flex gap-2 mb-2">
                    {AREA_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateAreaColor(area.position, c)}
                        className="w-4 h-4 rounded-full border-2 transition-transform"
                        style={{
                          backgroundColor: c,
                          borderColor:
                            area.color === c ? '#6366f1' : 'transparent',
                          transform:
                            area.color === c ? 'scale(1.3)' : 'scale(1)',
                        }}
                      />
                    ))}
                  </div>
                  <input
                    type="text"
                    value={area.label}
                    onChange={(e) =>
                      updateAreaLabel(area.position, e.target.value)
                    }
                    placeholder={`영역 ${area.position + 1}`}
                    className="w-full bg-white/70 px-2 py-1.5 rounded-lg text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-(--color-dodgers)"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                ← 이전
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={areas.some((a) => !a.label.trim())}
                className="flex-1 py-3 bg-(--color-dodgers) text-white rounded-xl font-medium disabled:opacity-40 hover:bg-(--hover-dodgers) transition-colors"
              >
                다음 →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              준비 완료!
            </h2>
            <p className="text-gray-500 mb-2">
              핵심 목표:{' '}
              <strong className="text-(--color-dodgers)">{title}</strong>
            </p>
            <div className="grid grid-cols-4 gap-2 my-6">
              {areas.map((a) => (
                <div
                  key={a.position}
                  className="px-2 py-1.5 rounded-lg text-xs font-medium text-gray-700"
                  style={{ backgroundColor: a.color }}
                >
                  {a.label}
                </div>
              ))}
            </div>
            <p className="text-gray-500 text-sm mb-6">
              만다라트를 생성하면 편집 모드로 이동합니다.
              <br />각 영역별 세부 계획을 입력할 수 있습니다.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                ← 이전
              </button>
              <button
                onClick={handleCreate}
                disabled={loading}
                className="flex-1 py-3 bg-(--color-dodgers) text-white rounded-xl font-medium disabled:opacity-40 hover:bg-(--hover-dodgers) transition-colors"
              >
                {loading ? '생성 중...' : '만다라트 생성하기'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
