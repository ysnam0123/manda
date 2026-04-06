import { Cell } from './Cell'
import type { AreaWithCells, Cell as CellType } from '@/lib/supabase/types'

// 9x9 그리드에서 3x3 블록의 position 순서
// 블록 내 셀 배치: position 0~7 + 중앙(area label)
// position -> [row, col] in 3x3 block
const CELL_ORDER = [0, 1, 2, 3, -1, 4, 5, 6, 7] // -1 = center

interface BlockProps {
  area: AreaWithCells
  centerCell: CellType   // 메인 목표 셀 (9x9 중앙 블록의 가운데 셀)
  isMainBlock?: boolean
  readOnly?: boolean
}

export function Block({ area, centerCell, isMainBlock, readOnly }: BlockProps) {
  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-0.5">
      {CELL_ORDER.map((pos, idx) => {
        if (pos === -1) {
          // 중앙 셀
          if (isMainBlock) {
            return (
              <Cell
                key="center"
                cell={centerCell}
                areaId=""
                areaColor="#EEF2FF"
                isCenter
                readOnly={readOnly}
              />
            )
          }
          // Area 라벨 셀 (area의 label을 보여주는 가운데 칸)
          const areaLabelCell: CellType = {
            id: `area-center-${area.id}`,
            area_id: area.id,
            position: -1,
            text: area.label,
            description: '',
            next_step: '',
            is_done: false,
            created_at: area.created_at,
          }
          return (
            <Cell
              key="area-center"
              cell={areaLabelCell}
              areaId={area.id}
              areaColor={area.color}
              isAreaCenter
              readOnly={readOnly}
            />
          )
        }

        const cell = area.cells.find((c) => c.position === pos)
        if (!cell) {
          const emptyCell: CellType = {
            id: `empty-${area.id}-${pos}`,
            area_id: area.id,
            position: pos,
            text: '',
            description: '',
            next_step: '',
            is_done: false,
            created_at: '',
          }
          return (
            <Cell
              key={`empty-${pos}`}
              cell={emptyCell}
              areaId={area.id}
              areaColor={area.color}
              readOnly={readOnly}
            />
          )
        }

        return (
          <Cell
            key={cell.id}
            cell={cell}
            areaId={area.id}
            areaColor={area.color}
            readOnly={readOnly}
          />
        )
      })}
    </div>
  )
}
