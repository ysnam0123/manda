'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type {
  MandalartWithAreas,
  AreaWithCells,
  Cell,
} from '@/lib/supabase/types';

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

// 블록 내 셀 순서 (3x3, 중앙=-1)
const CELL_ORDER = [0, 1, 2, 3, -1, 4, 5, 6, 7];
// 9x9 그리드 블록 순서
const BLOCK_ORDER = [0, 1, 2, 3, -1, 4, 5, 6, 7];

interface EditViewProps {
  mandalart: MandalartWithAreas;
}

export function EditView({ mandalart: initial }: EditViewProps) {
  const [data, setData] = useState<MandalartWithAreas>(initial);
  const [editingCell, setEditingCell] = useState<{
    areaId: string;
    cellId: string;
  } | null>(null);
  const [cellForm, setCellForm] = useState({
    text: '',
    description: '',
    next_step: '',
  });
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  const openCellEdit = (areaId: string, cell: Cell) => {
    setEditingCell({ areaId, cellId: cell.id });
    setCellForm({
      text: cell.text,
      description: cell.description,
      next_step: cell.next_step,
    });
  };

  const saveCellEdit = async () => {
    if (!editingCell) return;
    setSaving(true);
    await supabase.from('cells').update(cellForm).eq('id', editingCell.cellId);

    setData((prev) => ({
      ...prev,
      areas: prev.areas.map((a) =>
        a.id === editingCell.areaId
          ? {
              ...a,
              cells: a.cells.map((c) =>
                c.id === editingCell.cellId ? { ...c, ...cellForm } : c,
              ),
            }
          : a,
      ),
    }));
    setSaving(false);
    setEditingCell(null);
  };

  const updateAreaLabel = async (areaId: string, label: string) => {
    setData((prev) => ({
      ...prev,
      areas: prev.areas.map((a) => (a.id === areaId ? { ...a, label } : a)),
    }));
    await supabase.from('areas').update({ label }).eq('id', areaId);
  };

  const updateTitle = async (title: string) => {
    setData((prev) => ({ ...prev, title }));
    await supabase.from('mandalarts').update({ title }).eq('id', data.id);
  };

  return (
    <main className="max-w-5xl mx-auto px-2 md:px-6 py-4">
      {/* 제목 편집 */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
        <label className="text-xs text-gray-400 font-medium mb-1 block">
          핵심 목표
        </label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => setData((p) => ({ ...p, title: e.target.value }))}
          onBlur={(e) => updateTitle(e.target.value)}
          className="w-full text-lg font-bold text-gray-900 border-b border-gray-200 focus:border-(--color-dodgers) focus:outline-none py-1"
        />
      </div>

      {/* 9x9 그리드 편집 (데스크탑) */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 p-3 mb-4">
        <div className="grid grid-cols-3 gap-1 aspect-square">
          {BLOCK_ORDER.map((blockPos, bIdx) => {
            if (blockPos === -1) {
              // 중앙 블록
              return (
                <div key="center" className="grid grid-cols-3 gap-0.5">
                  {BLOCK_ORDER.map((areaPos, aIdx) => {
                    if (areaPos === -1) {
                      return (
                        <div
                          key="main"
                          className="bg-(--color-dodgers) rounded flex items-center justify-center text-white text-xs font-bold p-1 text-center leading-tight"
                        >
                          {data.title}
                        </div>
                      );
                    }
                    const area = data.areas.find((a) => a.position === areaPos);
                    return (
                      <div
                        key={areaPos}
                        className="rounded flex items-center justify-center text-xs font-semibold p-1 text-center leading-tight border-2"
                        style={{
                          backgroundColor: area?.color ?? '#f3f4f6',
                          borderColor: area?.color ?? '#f3f4f6',
                        }}
                      >
                        {area?.label ?? ''}
                      </div>
                    );
                  })}
                </div>
              );
            }

            const area = data.areas.find((a) => a.position === blockPos);
            if (!area) return <div key={bIdx} className="bg-gray-50 rounded" />;

            return (
              <div key={area.id} className="grid grid-cols-3 gap-0.5">
                {CELL_ORDER.map((cellPos, cIdx) => {
                  if (cellPos === -1) {
                    return (
                      <input
                        key="area-label"
                        type="text"
                        value={area.label}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            areas: prev.areas.map((a) =>
                              a.id === area.id
                                ? { ...a, label: e.target.value }
                                : a,
                            ),
                          }))
                        }
                        onBlur={(e) => updateAreaLabel(area.id, e.target.value)}
                        className="rounded text-xs font-bold text-center p-1 border-2 focus:outline-none focus:border-(--color-dodgers) leading-tight"
                        style={{
                          backgroundColor: area.color,
                          borderColor: area.color,
                        }}
                      />
                    );
                  }

                  const cell = area.cells.find((c) => c.position === cellPos);
                  if (!cell)
                    return <div key={cIdx} className="bg-gray-100 rounded" />;

                  return (
                    <button
                      key={cell.id}
                      onClick={() => openCellEdit(area.id, cell)}
                      className="rounded text-xs p-1 text-center border transition-all hover:border-(--color-dodgers) leading-tight min-h-[44px] flex items-center justify-center"
                      style={{
                        backgroundColor: area.color,
                        borderColor: `${area.color}80`,
                      }}
                    >
                      {cell.text || (
                        <span className="text-gray-300 text-xs">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* 모바일: Area별 편집 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {data.areas
          .sort((a, b) => a.position - b.position)
          .map((area) => (
            <div
              key={area.id}
              className="rounded-2xl border-2 p-4"
              style={{ backgroundColor: area.color, borderColor: area.color }}
            >
              <input
                type="text"
                value={area.label}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    areas: prev.areas.map((a) =>
                      a.id === area.id ? { ...a, label: e.target.value } : a,
                    ),
                  }))
                }
                onBlur={(e) => updateAreaLabel(area.id, e.target.value)}
                className="w-full bg-white/70 px-2 py-1 rounded-lg text-sm font-bold mb-3 focus:outline-none focus:ring-2 focus:ring-(--color-dodgers)"
              />
              <div className="grid grid-cols-2 gap-2">
                {area.cells
                  .sort((a, b) => a.position - b.position)
                  .map((cell) => (
                    <button
                      key={cell.id}
                      onClick={() => openCellEdit(area.id, cell)}
                      className="text-left bg-white/70 px-3 py-2 rounded-lg text-xs hover:bg-white transition-colors min-h-[40px]"
                    >
                      {cell.text || (
                        <span className="text-gray-300">+ 입력</span>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          ))}
      </div>

      {/* 셀 편집 모달 */}
      {editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="font-bold text-gray-900 mb-4">셀 편집</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">
                  제목
                </label>
                <input
                  type="text"
                  value={cellForm.text}
                  onChange={(e) =>
                    setCellForm((p) => ({ ...p, text: e.target.value }))
                  }
                  placeholder="세부 목표 또는 실행 계획"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-(--color-dodgers)"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">
                  설명
                </label>
                <textarea
                  value={cellForm.description}
                  onChange={(e) =>
                    setCellForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="상세 설명을 입력하세요"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-(--color-dodgers) resize-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">
                  다음 단계
                </label>
                <textarea
                  value={cellForm.next_step}
                  onChange={(e) =>
                    setCellForm((p) => ({ ...p, next_step: e.target.value }))
                  }
                  placeholder="구체적인 다음 행동 단계"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-(--color-dodgers) resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setEditingCell(null)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={saveCellEdit}
                disabled={saving}
                className="flex-1 py-2.5 bg-(--color-dodgers) text-white rounded-xl text-sm font-medium hover:bg-(--hover-dodgers) disabled:opacity-50"
              >
                {saving ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
