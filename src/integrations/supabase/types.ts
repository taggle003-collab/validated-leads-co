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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          metadata: Json | null
          read_at: string | null
          title: string
          type: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          metadata?: Json | null
          read_at?: string | null
          title: string
          type: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          read_at?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string | null
          author_name: string
          body_html: string
          cover_image_url: string | null
          created_at: string
          excerpt: string
          id: string
          published_at: string | null
          reading_time: string
          scheduled_for: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          author_name?: string
          body_html?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published_at?: string | null
          reading_time?: string
          scheduled_for?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          author_name?: string
          body_html?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published_at?: string | null
          reading_time?: string
          scheduled_for?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      broadcast_consents: {
        Row: {
          created_at: string
          decision: string
          from_address: string | null
          id: string
          project_id: string | null
          project_name: string | null
          reason: string | null
          recipient_count: number | null
          reply_to_email: string | null
          sender_email: string | null
          sender_name: string | null
          sender_user_id: string | null
          subject: string | null
          target: string | null
        }
        Insert: {
          created_at?: string
          decision: string
          from_address?: string | null
          id?: string
          project_id?: string | null
          project_name?: string | null
          reason?: string | null
          recipient_count?: number | null
          reply_to_email?: string | null
          sender_email?: string | null
          sender_name?: string | null
          sender_user_id?: string | null
          subject?: string | null
          target?: string | null
        }
        Update: {
          created_at?: string
          decision?: string
          from_address?: string | null
          id?: string
          project_id?: string | null
          project_name?: string | null
          reason?: string | null
          recipient_count?: number | null
          reply_to_email?: string | null
          sender_email?: string | null
          sender_name?: string | null
          sender_user_id?: string | null
          subject?: string | null
          target?: string | null
        }
        Relationships: []
      }
      broadcast_emails: {
        Row: {
          audience: string
          body_html: string
          created_at: string
          error_message: string | null
          id: string
          recipient_count: number
          resend_broadcast_id: string | null
          sender_id: string | null
          sent_at: string | null
          status: string
          subject: string
        }
        Insert: {
          audience: string
          body_html: string
          created_at?: string
          error_message?: string | null
          id?: string
          recipient_count?: number
          resend_broadcast_id?: string | null
          sender_id?: string | null
          sent_at?: string | null
          status?: string
          subject: string
        }
        Update: {
          audience?: string
          body_html?: string
          created_at?: string
          error_message?: string | null
          id?: string
          recipient_count?: number
          resend_broadcast_id?: string | null
          sender_id?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
        }
        Relationships: []
      }
      broadcast_events: {
        Row: {
          audience_segment: string | null
          broadcast_id: string | null
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          recipient_email: string
          resend_email_id: string | null
        }
        Insert: {
          audience_segment?: string | null
          broadcast_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          recipient_email: string
          resend_email_id?: string | null
        }
        Update: {
          audience_segment?: string | null
          broadcast_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          recipient_email?: string
          resend_email_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_events_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "broadcast_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      cookie_consent_log: {
        Row: {
          created_at: string
          decision: string
          id: string
          path: string | null
          referrer: string | null
          user_agent: string | null
          visitor_id: string | null
        }
        Insert: {
          created_at?: string
          decision: string
          id?: string
          path?: string | null
          referrer?: string | null
          user_agent?: string | null
          visitor_id?: string | null
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          path?: string | null
          referrer?: string | null
          user_agent?: string | null
          visitor_id?: string | null
        }
        Relationships: []
      }
      creator_subscriptions: {
        Row: {
          created_at: string
          dodo_payment_id: string | null
          expires_at: string | null
          id: string
          plan: string
          status: string
          updated_at: string
          user_id: string
          waitlist_limit: number
        }
        Insert: {
          created_at?: string
          dodo_payment_id?: string | null
          expires_at?: string | null
          id?: string
          plan?: string
          status?: string
          updated_at?: string
          user_id: string
          waitlist_limit?: number
        }
        Update: {
          created_at?: string
          dodo_payment_id?: string | null
          expires_at?: string | null
          id?: string
          plan?: string
          status?: string
          updated_at?: string
          user_id?: string
          waitlist_limit?: number
        }
        Relationships: []
      }
      custom_domains: {
        Row: {
          created_at: string
          domain: string
          id: string
          last_checked_at: string | null
          last_error: string | null
          project_id: string
          verification_token: string
          verified: boolean
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          domain: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          project_id: string
          verification_token?: string
          verified?: boolean
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          project_id?: string
          verification_token?: string
          verified?: boolean
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custom_domains_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      feedback: {
        Row: {
          admin_response: string | null
          category: string
          created_at: string
          id: string
          message: string
          responded_at: string | null
          status: string
          updated_at: string
          user_email: string | null
          user_id: string | null
          user_name: string | null
        }
        Insert: {
          admin_response?: string | null
          category?: string
          created_at?: string
          id?: string
          message: string
          responded_at?: string | null
          status?: string
          updated_at?: string
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          admin_response?: string | null
          category?: string
          created_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          status?: string
          updated_at?: string
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
          status: string
          unsubscribe_token: string
          unsubscribed_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
          status?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
          status?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          email: string
          id: string
          project_id: string
          provider: string
          provider_id: string | null
          status: string
        }
        Insert: {
          amount?: number
          created_at?: string
          email: string
          id?: string
          project_id: string
          provider?: string
          provider_id?: string | null
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          email?: string
          id?: string
          project_id?: string
          provider?: string
          provider_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          category: string
          created_at: string
          description: string
          early_access_date: string | null
          features: string[]
          id: string
          launch_date: string | null
          logo_url: string | null
          name: string
          slug: string
          status: string
          tagline: string
          user_id: string
          website_url: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string
          early_access_date?: string | null
          features?: string[]
          id?: string
          launch_date?: string | null
          logo_url?: string | null
          name: string
          slug: string
          status?: string
          tagline?: string
          user_id: string
          website_url?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          early_access_date?: string | null
          features?: string[]
          id?: string
          launch_date?: string | null
          logo_url?: string | null
          name?: string
          slug?: string
          status?: string
          tagline?: string
          user_id?: string
          website_url?: string
        }
        Relationships: []
      }
      seo_keywords: {
        Row: {
          created_at: string
          created_by: string | null
          current_position: number | null
          id: string
          keyword: string
          notes: string | null
          priority: string
          status: string
          target_url: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          current_position?: number | null
          id?: string
          keyword: string
          notes?: string | null
          priority?: string
          status?: string
          target_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          current_position?: number | null
          id?: string
          keyword?: string
          notes?: string | null
          priority?: string
          status?: string
          target_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_pageviews: {
        Row: {
          created_at: string
          id: string
          path: string
          referrer: string | null
          user_agent: string | null
          visitor_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          path: string
          referrer?: string | null
          user_agent?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          referrer?: string | null
          user_agent?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      waitlist_broadcasts: {
        Row: {
          body_html: string | null
          created_at: string
          id: string
          project_id: string | null
          project_name: string | null
          recipient_count: number
          reply_to_email: string | null
          sender_email: string | null
          sender_name: string | null
          sender_user_id: string | null
          subject: string
          success_count: number
          target: string | null
        }
        Insert: {
          body_html?: string | null
          created_at?: string
          id?: string
          project_id?: string | null
          project_name?: string | null
          recipient_count?: number
          reply_to_email?: string | null
          sender_email?: string | null
          sender_name?: string | null
          sender_user_id?: string | null
          subject: string
          success_count?: number
          target?: string | null
        }
        Update: {
          body_html?: string | null
          created_at?: string
          id?: string
          project_id?: string | null
          project_name?: string | null
          recipient_count?: number
          reply_to_email?: string | null
          sender_email?: string | null
          sender_name?: string | null
          sender_user_id?: string | null
          subject?: string
          success_count?: number
          target?: string | null
        }
        Relationships: []
      }
      waitlist_signups: {
        Row: {
          created_at: string
          email: string
          id: string
          plan: string
          project_id: string
          visitor_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          plan?: string
          project_id: string
          visitor_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          plan?: string
          project_id?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_signups_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      withdrawal_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string
          currency: string
          dodo_payout_id: string | null
          id: string
          paid_at: string | null
          payout_destination: string
          payout_method: string
          project_id: string | null
          requester_email: string
          requester_id: string
          reviewed_at: string | null
          role: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string
          currency?: string
          dodo_payout_id?: string | null
          id?: string
          paid_at?: string | null
          payout_destination: string
          payout_method?: string
          project_id?: string | null
          requester_email: string
          requester_id: string
          reviewed_at?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string
          currency?: string
          dodo_payout_id?: string | null
          id?: string
          paid_at?: string | null
          payout_destination?: string
          payout_method?: string
          project_id?: string | null
          requester_email?: string
          requester_id?: string
          reviewed_at?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_project_id_for_hostname: {
        Args: { p_hostname: string }
        Returns: string
      }
      get_public_project_by_id: {
        Args: { p_id: string }
        Returns: {
          category: string
          created_at: string
          description: string
          early_access_date: string
          features: string[]
          id: string
          launch_date: string
          logo_url: string
          name: string
          slug: string
          status: string
          tagline: string
          website_url: string
        }[]
      }
      get_public_project_by_slug: {
        Args: { p_slug: string }
        Returns: {
          category: string
          created_at: string
          description: string
          early_access_date: string
          features: string[]
          id: string
          launch_date: string
          logo_url: string
          name: string
          slug: string
          status: string
          tagline: string
          website_url: string
        }[]
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "creator"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "creator"],
    },
  },
} as const
