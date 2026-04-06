export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      mandalarts: {
        Row: {
          id: string
          user_id: string
          title: string
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      areas: {
        Row: {
          id: string
          mandalart_id: string
          position: number
          label: string
          color: string
          created_at: string
        }
        Insert: {
          id?: string
          mandalart_id: string
          position: number
          label?: string
          color?: string
          created_at?: string
        }
        Update: {
          id?: string
          mandalart_id?: string
          position?: number
          label?: string
          color?: string
          created_at?: string
        }
        Relationships: []
      }
      cells: {
        Row: {
          id: string
          area_id: string
          position: number
          text: string
          description: string
          next_step: string
          is_done: boolean
          created_at: string
        }
        Insert: {
          id?: string
          area_id: string
          position: number
          text?: string
          description?: string
          next_step?: string
          is_done?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          area_id?: string
          position?: number
          text?: string
          description?: string
          next_step?: string
          is_done?: boolean
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Mandalart = Database['public']['Tables']['mandalarts']['Row']
export type Area = Database['public']['Tables']['areas']['Row']
export type Cell = Database['public']['Tables']['cells']['Row']

export interface AreaWithCells extends Area {
  cells: Cell[]
}

export interface MandalartWithAreas extends Mandalart {
  areas: AreaWithCells[]
}
