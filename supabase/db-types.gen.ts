// HAND-AUTHORED to match supabase/migrations 0001-0009 — Docker was not
// available at scaffold time. Regenerate with `npm run gen:types` (in
// apps/web) against a running local stack; the CI db job diffs this file.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      tokens: {
        Row: {
          contract_hash: string;
          symbol: string;
          decimals: number;
          name: string | null;
          coingecko_id: string | null;
          verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          contract_hash: string;
          symbol: string;
          decimals?: number;
          name?: string | null;
          coingecko_id?: string | null;
          verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          contract_hash?: string;
          symbol?: string;
          decimals?: number;
          name?: string | null;
          coingecko_id?: string | null;
          verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      famous_labels: {
        Row: {
          address: string;
          label: string;
          category: string;
          url: string | null;
          notes: string | null;
          source: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          address: string;
          label: string;
          category: string;
          url?: string | null;
          notes?: string | null;
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          address?: string;
          label?: string;
          category?: string;
          url?: string | null;
          notes?: string | null;
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      wallet_labels: {
        Row: {
          id: number;
          user_id: string;
          address: string;
          label: string;
          color: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          address: string;
          label: string;
          color?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          address?: string;
          label?: string;
          color?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      watchlists: {
        Row: {
          id: number;
          user_id: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      watchlist_items: {
        Row: {
          id: number;
          watchlist_id: number;
          address: string;
          note: string | null;
          token_hash: string | null;
          min_amount: number | null;
          direction: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          watchlist_id: number;
          address: string;
          note?: string | null;
          token_hash?: string | null;
          min_amount?: number | null;
          direction?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          watchlist_id?: number;
          address?: string;
          note?: string | null;
          token_hash?: string | null;
          min_amount?: number | null;
          direction?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'watchlist_items_watchlist_id_fkey';
            columns: ['watchlist_id'];
            isOneToOne: false;
            referencedRelation: 'watchlists';
            referencedColumns: ['id'];
          },
        ];
      };
      activity_events: {
        Row: {
          id: number;
          user_id: string;
          watchlist_id: number | null;
          address: string;
          tx_hash: string;
          notify_index: number;
          token_hash: string;
          direction: string;
          amount: number;
          counterparty: string | null;
          block_time: string;
          seen: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          watchlist_id?: number | null;
          address: string;
          tx_hash: string;
          notify_index?: number;
          token_hash: string;
          direction: string;
          amount: number;
          counterparty?: string | null;
          block_time: string;
          seen?: boolean;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          watchlist_id?: number | null;
          address?: string;
          tx_hash?: string;
          notify_index?: number;
          token_hash?: string;
          direction?: string;
          amount?: number;
          counterparty?: string | null;
          block_time?: string;
          seen?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'activity_events_watchlist_id_fkey';
            columns: ['watchlist_id'];
            isOneToOne: false;
            referencedRelation: 'watchlists';
            referencedColumns: ['id'];
          },
        ];
      };
      investigations: {
        Row: {
          id: number;
          user_id: string;
          name: string;
          root_address: string;
          graph: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          root_address: string;
          graph?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          name?: string;
          root_address?: string;
          graph?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
  private: {
    Tables: {
      poll_state: {
        Row: {
          address: string;
          last_time_ms: number;
          last_polled_at: string | null;
          created_at: string;
        };
        Insert: {
          address: string;
          last_time_ms?: number;
          last_polled_at?: string | null;
          created_at?: string;
        };
        Update: {
          address?: string;
          last_time_ms?: number;
          last_polled_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
