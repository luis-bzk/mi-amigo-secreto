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
      assignments: {
        Row: {
          created_at: string
          giver_id: string
          group_id: string
          receiver_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          giver_id: string
          group_id: string
          receiver_id: string
        }
        Update: {
          created_at?: string
          giver_id?: string
          group_id?: string
          receiver_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_group_id_giver_id_fkey"
            columns: ["group_id", "giver_id"]
            isOneToOne: true
            referencedRelation: "group_members"
            referencedColumns: ["group_id", "user_id"]
          },
          {
            foreignKeyName: "assignments_group_id_receiver_id_fkey"
            columns: ["group_id", "receiver_id"]
            isOneToOne: true
            referencedRelation: "group_members"
            referencedColumns: ["group_id", "user_id"]
          },
        ]
      }
      group_bans: {
        Row: {
          banned_at: string
          banned_by: string
          group_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned_at?: string
          banned_by: string
          group_id: string
          user_id: string
        }
        Update: {
          banned_at?: string
          banned_by?: string
          group_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_bans_banned_by_fkey"
            columns: ["banned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_bans_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_bans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_events: {
        Row: {
          actor_id: string | null
          created_at: string
          group_id: string
          id: number
          type: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          group_id: string
          id?: never
          type: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          group_id?: string
          id?: never
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_events_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          avoid: string | null
          bottom_size: string | null
          clothing_size: string | null
          display_name: string
          group_id: string
          hint: string
          interests: string[]
          joined_at: string
          revealed_at: string | null
          shoe_size: string | null
          shuffle_seen_at: string | null
          suit: Database["public"]["Enums"]["card_suit"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avoid?: string | null
          bottom_size?: string | null
          clothing_size?: string | null
          display_name: string
          group_id: string
          hint: string
          interests?: string[]
          joined_at?: string
          revealed_at?: string | null
          shoe_size?: string | null
          shuffle_seen_at?: string | null
          suit: Database["public"]["Enums"]["card_suit"]
          user_id: string
        }
        Update: {
          avoid?: string | null
          bottom_size?: string | null
          clothing_size?: string | null
          display_name?: string
          group_id?: string
          hint?: string
          interests?: string[]
          joined_at?: string
          revealed_at?: string | null
          shoe_size?: string | null
          shuffle_seen_at?: string | null
          suit?: Database["public"]["Enums"]["card_suit"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          budget_max: number | null
          budget_min: number | null
          closed_reason:
            | Database["public"]["Enums"]["group_close_reason"]
            | null
          created_at: string
          currency: string
          description: string | null
          draw_count: number
          drawn_at: string | null
          event_at: string
          id: string
          invite_token: string
          join_code: string
          join_deadline: string
          location: string | null
          max_members: number
          name: string
          owner_id: string
          size_fields: string[]
          status: Database["public"]["Enums"]["group_status"]
          effective_status: Database["public"]["Enums"]["group_status"] | null
        }
        ComputedFields: "effective_status"
        Insert: {
          budget_max?: number | null
          budget_min?: number | null
          closed_reason?:
            | Database["public"]["Enums"]["group_close_reason"]
            | null
          created_at?: string
          currency?: string
          description?: string | null
          draw_count?: number
          drawn_at?: string | null
          event_at: string
          id?: string
          invite_token: string
          join_code: string
          join_deadline: string
          location?: string | null
          max_members: number
          name: string
          owner_id: string
          size_fields?: string[]
          status?: Database["public"]["Enums"]["group_status"]
        }
        Update: {
          budget_max?: number | null
          budget_min?: number | null
          closed_reason?:
            | Database["public"]["Enums"]["group_close_reason"]
            | null
          created_at?: string
          currency?: string
          description?: string | null
          draw_count?: number
          drawn_at?: string | null
          event_at?: string
          id?: string
          invite_token?: string
          join_code?: string
          join_deadline?: string
          location?: string | null
          max_members?: number
          name?: string
          owner_id?: string
          size_fields?: string[]
          status?: Database["public"]["Enums"]["group_status"]
        }
        Relationships: [
          {
            foreignKeyName: "groups_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      join_attempts: {
        Row: {
          attempted_at: string
          id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          id?: never
          user_id: string
        }
        Update: {
          attempted_at?: string
          id?: never
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "join_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          group_id: string | null
          id: string
          payload: NonNullable<Json>
          read_at: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id?: string | null
          id?: string
          payload?: NonNullable<Json>
          read_at?: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string | null
          id?: string
          payload?: NonNullable<Json>
          read_at?: string | null
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          email_notifications: boolean
          full_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          email_notifications?: boolean
          full_name?: string
          id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          email_notifications?: boolean
          full_name?: string
          id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      app_error: { Args: { p_code: string }; Returns: undefined }
      create_group: {
        Args: {
          p_avoid: string
          p_bottom_size: string
          p_budget_max: number
          p_budget_min: number
          p_clothing_size: string
          p_currency: string
          p_description: string
          p_display_name: string
          p_event_at: string
          p_hint: string
          p_interests: string[]
          p_join_deadline: string
          p_location: string
          p_max_members: number
          p_name: string
          p_shoe_size: string
          p_size_fields: string[]
        }
        Returns: string
      }
      delete_group: {
        Args: { p_confirm_name: string; p_group_id: string }
        Returns: undefined
      }
      display_name_taken: {
        Args: { p_except?: string; p_group_id: string; p_name: string }
        Returns: boolean
      }
      draw_group: {
        Args: { p_confirm_name?: string; p_group_id: string }
        Returns: number
      }
      effective_status: {
        Args: {
          g: Omit<
            Database["public"]["Tables"]["groups"]["Row"],
            Database["public"]["Tables"]["groups"]["ComputedFields"]
          >
        }
        Returns: Database["public"]["Enums"]["group_status"]
      }
      generate_invite_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_join_code: { Args: Record<PropertyKey, never>; Returns: string }
      get_group_invite: {
        Args: { p_group_id: string }
        Returns: {
          invite_token: string
          join_code: string
        }[]
      }
      get_invite_preview: {
        Args: { p_code?: string; p_token?: string }
        Returns: {
          budget_max: number
          budget_min: number
          currency: string
          event_at: string
          group_id: string
          join_deadline: string
          location: string
          max_members: number
          member_count: number
          name: string
          owner_name: string
          reason: string
          size_fields: string[]
        }[]
      }
      get_my_groups_impact: {
        Args: Record<PropertyKey, never>
        Returns: {
          group_name: string
          impact: string
        }[]
      }
      get_my_member: {
        Args: { p_group_id: string }
        Returns: {
          avoid: string
          bottom_size: string
          clothing_size: string
          display_name: string
          hint: string
          interests: string[]
          revealed: boolean
          shoe_size: string
          shuffle_seen: boolean
          suit: Database["public"]["Enums"]["card_suit"]
        }[]
      }
      get_reveal_status: {
        Args: { p_group_id: string }
        Returns: {
          display_name: string
          revealed: boolean
          user_id: string
        }[]
      }
      is_group_member: { Args: { p_group_id: string }; Returns: boolean }
      join_group: {
        Args: {
          p_avoid: string
          p_bottom_size: string
          p_clothing_size: string
          p_code: string
          p_display_name: string
          p_hint: string
          p_interests: string[]
          p_shoe_size: string
          p_token: string
        }
        Returns: string
      }
      kick_member: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: undefined
      }
      leave_group: { Args: { p_group_id: string }; Returns: undefined }
      list_bans: {
        Args: { p_group_id: string }
        Returns: {
          banned_at: string
          full_name: string
          user_id: string
        }[]
      }
      lock_owned_group: {
        Args: { p_group_id: string }
        Returns: {
          budget_max: number | null
          budget_min: number | null
          closed_reason:
            | Database["public"]["Enums"]["group_close_reason"]
            | null
          created_at: string
          currency: string
          description: string | null
          draw_count: number
          drawn_at: string | null
          event_at: string
          id: string
          invite_token: string
          join_code: string
          join_deadline: string
          location: string | null
          max_members: number
          name: string
          owner_id: string
          size_fields: string[]
          status: Database["public"]["Enums"]["group_status"]
        }
        SetofOptions: {
          from: "*"
          to: "groups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_shuffle_seen: { Args: { p_group_id: string }; Returns: undefined }
      my_groups: {
        Args: Record<PropertyKey, never>
        Returns: {
          event_at: string
          id: string
          is_owner: boolean
          join_deadline: string
          max_members: number
          member_count: number
          name: string
          revealed: boolean
          status: Database["public"]["Enums"]["group_status"]
        }[]
      }
      normalize_code: { Args: { p_code: string }; Returns: string }
      normalize_display_name: { Args: { p_name: string }; Returns: string }
      normalize_size_fields: { Args: { p_fields: string[] }; Returns: string[] }
      notify: {
        Args: {
          p_group: string
          p_payload?: Json
          p_type: Database["public"]["Enums"]["notification_type"]
          p_user: string
        }
        Returns: undefined
      }
      notify_members: {
        Args: {
          p_except?: string
          p_group: string
          p_payload: Json
          p_type: Database["public"]["Enums"]["notification_type"]
        }
        Returns: undefined
      }
      prepare_account_deletion: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      regenerate_invite: {
        Args: { p_group_id: string; p_kind: string }
        Returns: undefined
      }
      require_sizes: {
        Args: {
          p_bottom: string
          p_fields: string[]
          p_shoes: string
          p_top: string
        }
        Returns: undefined
      }
      require_uid: { Args: Record<PropertyKey, never>; Returns: string }
      reveal_assignment: {
        Args: { p_group_id: string }
        Returns: {
          avoid: string
          bottom_size: string
          clothing_size: string
          display_name: string
          hint: string
          interests: string[]
          shoe_size: string
          suit: Database["public"]["Enums"]["card_suit"]
        }[]
      }
      run_daily_maintenance: {
        Args: Record<PropertyKey, never>
        Returns: {
          event_at: string
          group_id: string
          group_name: string
          user_id: string
        }[]
      }
      set_group_open: {
        Args: { p_group_id: string; p_open: boolean }
        Returns: undefined
      }
      unban_member: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: undefined
      }
      update_group: {
        Args: {
          p_budget_max: number
          p_budget_min: number
          p_currency: string
          p_description: string
          p_event_at: string
          p_group_id: string
          p_join_deadline: string
          p_location: string
          p_max_members: number
          p_name: string
          p_size_fields: string[]
        }
        Returns: Database["public"]["Enums"]["group_status"]
      }
      update_my_member: {
        Args: {
          p_avoid: string
          p_bottom_size: string
          p_clothing_size: string
          p_display_name: string
          p_group_id: string
          p_hint: string
          p_interests: string[]
          p_shoe_size: string
        }
        Returns: undefined
      }
    }
    Enums: {
      card_suit: "heart" | "diamond" | "spade" | "club"
      group_close_reason: "deadline" | "manual" | "full"
      group_status: "open" | "closed" | "drawn" | "finished"
      notification_type:
        | "joined_group"
        | "member_joined"
        | "member_left"
        | "kicked"
        | "group_closed"
        | "draw_done"
        | "redraw_done"
        | "draw_undone"
        | "group_deleted"
        | "event_reminder"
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
      card_suit: ["heart", "diamond", "spade", "club"],
      group_close_reason: ["deadline", "manual", "full"],
      group_status: ["open", "closed", "drawn", "finished"],
      notification_type: [
        "joined_group",
        "member_joined",
        "member_left",
        "kicked",
        "group_closed",
        "draw_done",
        "redraw_done",
        "draw_undone",
        "group_deleted",
        "event_reminder",
      ],
    },
  },
} as const
