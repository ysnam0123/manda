'use client';

import { Block } from './Block';
import type {
  MandalartWithAreas,
  Cell as CellType,
} from '@/lib/supabase/types';

// 9x9 그리드의 블록 배치 순서 (area position 0~7, 중앙=main)
// 그리드 블록 순서 (행 우선):
// [0, 1, 2]
// [3, C, 4]
// [5, 6, 7]
const BLOCK_GRID_ORDER = [0, 1, 2, 3, -1, 4, 5, 6, 7];

interface GridProps {
  mandalart: MandalartWithAreas;
  readOnly?: boolean;
}

export function Grid({ mandalart, readOnly }: GridProps) {
  // 메인 목표 셀 (중앙 블록의 가운데)
  const mainCell: CellType = {
    id: 'main',
    area_id: '',
    position: -1,
    text: mandalart.title,
    description: '',
    next_step: '',
    is_done: false,
    created_at: mandalart.created_at,
  };

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-1 w-full aspect-square">
      {BLOCK_GRID_ORDER.map((pos, idx) => {
        if (pos === -1) {
          // 중앙 블록: 8개 area의 라벨을 둘러싸고 메인 목표를 중앙에 표시
          // 중앙 블록은 각 area의 첫 번째 셀(area label)을 보여주는 특별 블록
          const centerBlock = buildCenterBlock(mandalart);
          return (
            <div
              key="center-block"
              className="grid grid-cols-3 grid-rows-3 gap-0.5"
            >
              {BLOCK_GRID_ORDER.map((areaPos, aIdx) => {
                if (areaPos === -1) {
                  return (
                    <div
                      key="main-cell"
                      className="flex items-center justify-center bg-(--color-dodgers) rounded text-white font-bold text-xs md:text-sm p-1 text-center leading-tight"
                    >
                      {mandalart.title}
                    </div>
                  );
                }
                const area = mandalart.areas.find(
                  (a) => a.position === areaPos,
                );
                if (!area) {
                  return (
                    <div
                      key={`empty-center-${areaPos}`}
                      className="bg-gray-100 rounded"
                    />
                  );
                }
                return (
                  <div
                    key={area.id}
                    className="flex items-center justify-center rounded text-xs font-semibold p-1 text-center leading-tight border-2"
                    style={{
                      backgroundColor: area.color,
                      borderColor: area.color,
                    }}
                  >
                    {area.label}
                  </div>
                );
              })}
            </div>
          );
        }

        const area = mandalart.areas.find((a) => a.position === pos);
        if (!area) {
          return (
            <div
              key={`empty-block-${pos}`}
              className="bg-gray-50 rounded border border-gray-100"
            />
          );
        }

        return (
          <Block
            key={area.id}
            area={area}
            centerCell={mainCell}
            readOnly={readOnly}
          />
        );
      })}
    </div>
  );
}

function buildCenterBlock(_mandalart: MandalartWithAreas) {
  return null;
}
