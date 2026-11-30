export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      weddings: {
        Row: {
          id: string;
          user_id: string;
          couple_names: string;
          city: string;
          date_range: string;
          short_date_range: string;
          selected_hashtag: string | null;
          muhurat_at: string | null;
          max_plate_budget: number;
          rsvp_due_label: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          couple_names: string;
          city: string;
          date_range?: string;
          short_date_range?: string;
          selected_hashtag?: string | null;
          muhurat_at?: string | null;
          max_plate_budget?: number;
          rsvp_due_label?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          couple_names?: string;
          city?: string;
          date_range?: string;
          short_date_range?: string;
          selected_hashtag?: string | null;
          muhurat_at?: string | null;
          max_plate_budget?: number;
          rsvp_due_label?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ceremonies: {
        Row: {
          id: string;
          wedding_id: string;
          name: string;
          ceremony_date: string;
          start_time: string;
          end_time: string;
          venue_name: string;
          venue_address: string;
          is_muhurat: boolean;
          reminder_channel: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          name: string;
          ceremony_date: string;
          start_time: string;
          end_time: string;
          venue_name: string;
          venue_address?: string;
          is_muhurat?: boolean;
          reminder_channel?: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          name?: string;
          ceremony_date?: string;
          start_time?: string;
          end_time?: string;
          venue_name?: string;
          venue_address?: string;
          is_muhurat?: boolean;
          reminder_channel?: string;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ceremonies_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
        ];
      };
      venue_menus: {
        Row: {
          id: string;
          wedding_id: string | null;
          venue_name: string;
          city: string;
          sublocation: string;
          meal: "Lunch" | "Dinner";
          service_hours: string;
          price_per_plate: number;
          guest_capacity: number;
          dietary_tag: "All Veg" | "Pure Veg";
          secondary_tags: string[];
          is_shortlisted: boolean;
          image_url: string | null;
          plate_items: Json;
          footer_note: string;
          source_type: "seeded" | "parsed";
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id?: string | null;
          venue_name: string;
          city: string;
          sublocation?: string;
          meal?: "Lunch" | "Dinner";
          service_hours?: string;
          price_per_plate: number;
          guest_capacity?: number;
          dietary_tag?: "All Veg" | "Pure Veg";
          secondary_tags?: string[];
          is_shortlisted?: boolean;
          image_url?: string | null;
          plate_items: Json;
          footer_note?: string;
          source_type?: "seeded" | "parsed";
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string | null;
          venue_name?: string;
          city?: string;
          sublocation?: string;
          meal?: "Lunch" | "Dinner";
          service_hours?: string;
          price_per_plate?: number;
          guest_capacity?: number;
          dietary_tag?: "All Veg" | "Pure Veg";
          secondary_tags?: string[];
          is_shortlisted?: boolean;
          image_url?: string | null;
          plate_items?: Json;
          footer_note?: string;
          source_type?: "seeded" | "parsed";
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "venue_menus_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
        ];
      };
      tasting_requests: {
        Row: {
          id: string;
          wedding_id: string;
          venue_menu_id: string;
          status: "Requested" | "Confirmed" | "Completed" | "Cancelled";
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          venue_menu_id: string;
          status?: "Requested" | "Confirmed" | "Completed" | "Cancelled";
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          venue_menu_id?: string;
          status?: "Requested" | "Confirmed" | "Completed" | "Cancelled";
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasting_requests_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasting_requests_venue_menu_id_fkey";
            columns: ["venue_menu_id"];
            isOneToOne: false;
            referencedRelation: "venue_menus";
            referencedColumns: ["id"];
          },
        ];
      };
      guests: {
        Row: {
          id: string;
          wedding_id: string;
          name: string;
          phone: string;
          side: "bride" | "groom";
          guest_group: "Family" | "Friend" | "VIP";
          rsvp_status: "Yes" | "No" | "Pending";
          last_whatsapp_sent: string | null;
          rsvp_token: string;
          rsvp_updated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          name: string;
          phone: string;
          side?: "bride" | "groom";
          guest_group?: "Family" | "Friend" | "VIP";
          rsvp_status?: "Yes" | "No" | "Pending";
          last_whatsapp_sent?: string | null;
          rsvp_token: string;
          rsvp_updated_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          name?: string;
          phone?: string;
          side?: "bride" | "groom";
          guest_group?: "Family" | "Friend" | "VIP";
          rsvp_status?: "Yes" | "No" | "Pending";
          last_whatsapp_sent?: string | null;
          rsvp_token?: string;
          rsvp_updated_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "guests_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
        ];
      };
      creative_assets: {
        Row: {
          id: string;
          wedding_id: string;
          hashtag: string;
          vibe: string | null;
          poster_style: string | null;
          poster_url: string | null;
          payload: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          hashtag: string;
          vibe?: string | null;
          poster_style?: string | null;
          poster_url?: string | null;
          payload?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          hashtag?: string;
          vibe?: string | null;
          poster_style?: string | null;
          poster_url?: string | null;
          payload?: Json | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "creative_assets_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
        ];
      };
      reminder_rules: {
        Row: {
          id: string;
          wedding_id: string;
          ceremony_id: string | null;
          ceremony_name: string;
          date_time_iso: string;
          display_date_time: string;
          lead_hours: 24 | 12 | 6 | 4 | 2;
          is_muhurat: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          ceremony_id?: string | null;
          ceremony_name: string;
          date_time_iso: string;
          display_date_time: string;
          lead_hours?: 24 | 12 | 6 | 4 | 2;
          is_muhurat?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          ceremony_id?: string | null;
          ceremony_name?: string;
          date_time_iso?: string;
          display_date_time?: string;
          lead_hours?: 24 | 12 | 6 | 4 | 2;
          is_muhurat?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminder_rules_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reminder_rules_ceremony_id_fkey";
            columns: ["ceremony_id"];
            isOneToOne: false;
            referencedRelation: "ceremonies";
            referencedColumns: ["id"];
          },
        ];
      };
      message_logs: {
        Row: {
          id: string;
          wedding_id: string;
          guest_id: string | null;
          ceremony_id: string | null;
          guest_name: string;
          ceremony_label: string;
          channel: "WhatsApp" | "SMS";
          message_type: "rsvp_invite" | "ceremony_reminder";
          status: "Queued" | "Sent" | "Failed";
          sent_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          guest_id?: string | null;
          ceremony_id?: string | null;
          guest_name: string;
          ceremony_label: string;
          channel?: "WhatsApp" | "SMS";
          message_type?: "rsvp_invite" | "ceremony_reminder";
          status?: "Queued" | "Sent" | "Failed";
          sent_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          guest_id?: string | null;
          ceremony_id?: string | null;
          guest_name?: string;
          ceremony_label?: string;
          channel?: "WhatsApp" | "SMS";
          message_type?: "rsvp_invite" | "ceremony_reminder";
          status?: "Queued" | "Sent" | "Failed";
          sent_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "message_logs_wedding_id_fkey";
            columns: ["wedding_id"];
            isOneToOne: false;
            referencedRelation: "weddings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "message_logs_guest_id_fkey";
            columns: ["guest_id"];
            isOneToOne: false;
            referencedRelation: "guests";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "message_logs_ceremony_id_fkey";
            columns: ["ceremony_id"];
            isOneToOne: false;
            referencedRelation: "ceremonies";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
