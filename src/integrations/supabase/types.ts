export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          address: string
          area: string
          customer_name: string
          id: string
          label: string
          phone: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          area: string
          customer_name: string
          id?: string
          label?: string
          phone: string
          user_id: string
        }
        Update: {
          address?: string
          area?: string
          customer_name?: string
          id?: string
          label?: string
          phone?: string
          user_id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          icon: string
          id: string
          image: string
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          icon?: string
          id: string
          image?: string
          name: string
          position?: number
        }
        Update: {
          icon?: string
          id?: string
          image?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
      complaints: {
        Row: {
          created_at: string
          id: string
          kind: string
          message: string
          name: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          message: string
          name: string
          phone: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          message?: string
          name?: string
          phone?: string
        }
        Relationships: []
      }
      delivery_zones: {
        Row: {
          active: boolean
          estimated_time: string | null
          fee: number
          free_above: number | null
          id: string
          minimum_order: number
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          estimated_time?: string | null
          fee?: number
          free_above?: number | null
          id: string
          minimum_order?: number
          name: string
        }
        Update: {
          active?: boolean
          estimated_time?: string | null
          fee?: number
          free_above?: number | null
          id?: string
          minimum_order?: number
          name?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          product_id: string
          user_id: string
        }
        Update: {
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          branch: string
          created_at: string
          employee_name: string
          end_date: string
          id: string
          leave_type: string
          phone: string
          reason: string | null
          start_date: string
        }
        ComputedFields: never
        Insert: {
          branch: string
          created_at?: string
          employee_name: string
          end_date: string
          id?: string
          leave_type: string
          phone: string
          reason?: string | null
          start_date: string
        }
        Update: {
          branch?: string
          created_at?: string
          employee_name?: string
          end_date?: string
          id?: string
          leave_type?: string
          phone?: string
          reason?: string | null
          start_date?: string
        }
        Relationships: []
      }
      legacy_identities: {
        Row: {
          auth_user_id: string | null
          email: string
          imported_at: string
          original_user_id: string
          profile: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          email: string
          imported_at?: string
          original_user_id: string
          profile?: NonNullable<Json>
        }
        Update: {
          auth_user_id?: string | null
          email?: string
          imported_at?: string
          original_user_id?: string
          profile?: NonNullable<Json>
        }
        Relationships: []
      }
      newsletter: {
        Row: {
          active: boolean
          consented_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          consented_at?: string
          email: string
          id?: string
        }
        Update: {
          active?: boolean
          consented_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          area: string
          created_at: string
          customer_name: string
          delivery_fee: number
          driver: string | null
          fulfillment: string
          id: string
          idempotency_key: string | null
          items: NonNullable<Json>
          notes: string | null
          order_number: string
          payment_method: string
          phone: string
          purchase_tracked_at: string | null
          status: string
          subtotal: number
          total: number
          user_id: string | null
          utm: Json | null
        }
        ComputedFields: never
        Insert: {
          address: string
          area: string
          created_at?: string
          customer_name: string
          delivery_fee?: number
          driver?: string | null
          fulfillment?: string
          id?: string
          idempotency_key?: string | null
          items: NonNullable<Json>
          notes?: string | null
          order_number?: string
          payment_method: string
          phone: string
          purchase_tracked_at?: string | null
          status?: string
          subtotal?: number
          total: number
          user_id?: string | null
          utm?: Json | null
        }
        Update: {
          address?: string
          area?: string
          created_at?: string
          customer_name?: string
          delivery_fee?: number
          driver?: string | null
          fulfillment?: string
          id?: string
          idempotency_key?: string | null
          items?: NonNullable<Json>
          notes?: string | null
          order_number?: string
          payment_method?: string
          phone?: string
          purchase_tracked_at?: string | null
          status?: string
          subtotal?: number
          total?: number
          user_id?: string | null
          utm?: Json | null
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          category_id: string | null
          created_at: string
          description: string
          id: string
          image: string
          name: string
          old_price: number | null
          popular_rank: number | null
          price: number
          source_position: number
          stock: number | null
          unit: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string
          id: string
          image?: string
          name: string
          old_price?: number | null
          popular_rank?: number | null
          price: number
          source_position?: number
          stock?: number | null
          unit: string
        }
        Update: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string
          id?: string
          image?: string
          name?: string
          old_price?: number | null
          popular_rank?: number | null
          price?: number
          source_position?: number
          stock?: number | null
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          display_name: string
          id: string
          phone: string
          preferences: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          display_name?: string
          id: string
          phone?: string
          preferences?: NonNullable<Json>
        }
        Update: {
          display_name?: string
          id?: string
          phone?: string
          preferences?: NonNullable<Json>
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          active: boolean
          can_orders: boolean
          can_support: boolean
          created_at: string
          display_name: string
          email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          can_orders?: boolean
          can_support?: boolean
          created_at?: string
          display_name?: string
          email: string
          user_id: string
        }
        Update: {
          active?: boolean
          can_orders?: boolean
          can_support?: boolean
          created_at?: string
          display_name?: string
          email?: string
          user_id?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          change: number
          created_at: string
          created_by: string | null
          id: string
          product_id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          change: number
          created_at?: string
          created_by?: string | null
          id?: string
          product_id: string
          reason: string
        }
        Update: {
          change?: number
          created_at?: string
          created_by?: string | null
          id?: string
          product_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      support_conversations: {
        Row: {
          created_at: string
          customer_id: string
          customer_name: string
          id: string
          last_message_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          customer_name?: string
          id?: string
          last_message_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          customer_name?: string
          id?: string
          last_message_at?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
          sender_kind: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
          sender_kind: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
          sender_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_staff_permission: {
        Args: { _permission: string; _user_id: string }
        Returns: boolean
      }
      place_order: {
        Args: {
          p_address: string
          p_area: string
          p_fulfillment: string
          p_items: Json
          p_key: string
          p_name: string
          p_notes: string
          p_payment: string
          p_phone: string
          p_user: string
          p_utm?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
