import { create } from 'zustand'
import type { MandalartWithAreas, Cell } from '@/lib/supabase/types'

interface MandalartStore {
  current: MandalartWithAreas | null
  setCurrent: (m: MandalartWithAreas | null) => void
  updateCell: (areaId: string, cellId: string, updates: Partial<Cell>) => void
  selectedCell: { areaId: string; cell: Cell } | null
  setSelectedCell: (v: { areaId: string; cell: Cell } | null) => void
}

export const useMandalartStore = create<MandalartStore>((set) => ({
  current: null,
  setCurrent: (m) => set({ current: m }),
  updateCell: (areaId, cellId, updates) =>
    set((state) => {
      if (!state.current) return state
      return {
        current: {
          ...state.current,
          areas: state.current.areas.map((a) =>
            a.id === areaId
              ? {
                  ...a,
                  cells: a.cells.map((c) =>
                    c.id === cellId ? { ...c, ...updates } : c
                  ),
                }
              : a
          ),
        },
      }
    }),
  selectedCell: null,
  setSelectedCell: (v) => set({ selectedCell: v }),
}))
