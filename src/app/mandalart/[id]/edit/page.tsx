import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { EditView } from './EditView'
import Link from 'next/link'
import type { MandalartWithAreas, AreaWithCells } from '@/lib/supabase/types'

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: mandalart } = await supabase
    .from('mandalarts')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!mandalart) notFound()

  const { data: areas } = await supabase
    .from('areas')
    .select('*')
    .eq('mandalart_id', id)
    .order('position')

  const areaIds = (areas ?? []).map((a) => a.id)
  const { data: cells } = await supabase
    .from('cells')
    .select('*')
    .in('area_id', areaIds)
    .order('position')

  const areasWithCells: AreaWithCells[] = (areas ?? []).map((area) => ({
    ...area,
    cells: (cells ?? []).filter((c) => c.area_id === area.id),
  }))

  const mandalartWithAreas: MandalartWithAreas = { ...mandalart, areas: areasWithCells }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/mandalart/${id}`} className="text-gray-400 hover:text-gray-600">←</Link>
            <h1 className="font-bold text-gray-900 text-sm md:text-base">편집 모드</h1>
          </div>
          <Link
            href={`/mandalart/${id}`}
            className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200"
          >
            완료
          </Link>
        </div>
      </header>
      <EditView mandalart={mandalartWithAreas} />
    </div>
  )
}
