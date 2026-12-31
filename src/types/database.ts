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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      academic_applications: {
        Row: {
          country: string | null
          created_at: string
          created_by: string
          deadline: string | null
          degree_type: string
          documents_required: string[]
          funding_opportunity: string | null
          goal_id: string | null
          id: string
          institution: string
          notes: string | null
          programme: string
          status: string
          tuition_currency: string
          tuition_estimate: number | null
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          created_by: string
          deadline?: string | null
          degree_type: string
          documents_required?: string[]
          funding_opportunity?: string | null
          goal_id?: string | null
          id?: string
          institution: string
          notes?: string | null
          programme: string
          status?: string
          tuition_currency?: string
          tuition_estimate?: number | null
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          country?: string | null
          created_at?: string
          created_by?: string
          deadline?: string | null
          degree_type?: string
          documents_required?: string[]
          funding_opportunity?: string | null
          goal_id?: string | null
          id?: string
          institution?: string
          notes?: string | null
          programme?: string
          status?: string
          tuition_currency?: string
          tuition_estimate?: number | null
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_applications_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academic_applications_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academic_applications_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      activities: {
        Row: {
          activity_date: string
          activity_type: string
          created_at: string
          created_by: string
          description: string | null
          end_time: string | null
          goal_id: string | null
          id: string
          location: string | null
          notes: string | null
          participant_ids: string[]
          project_id: string | null
          recurrence: NonNullable<Json>
          reminder: string
          responsible_mode: string
          responsible_user_id: string | null
          start_time: string
          status: string
          title: string
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          activity_type: string
          created_at?: string
          created_by: string
          description?: string | null
          end_time?: string | null
          goal_id?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          participant_ids?: string[]
          project_id?: string | null
          recurrence?: NonNullable<Json>
          reminder?: string
          responsible_mode?: string
          responsible_user_id?: string | null
          start_time: string
          status?: string
          title: string
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          activity_date?: string
          activity_type?: string
          created_at?: string
          created_by?: string
          description?: string | null
          end_time?: string | null
          goal_id?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          participant_ids?: string[]
          project_id?: string | null
          recurrence?: NonNullable<Json>
          reminder?: string
          responsible_mode?: string
          responsible_user_id?: string | null
          start_time?: string
          status?: string
          title?: string
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_responsible_user_id_fkey"
            columns: ["responsible_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      commitments: {
        Row: {
          category: string
          created_at: string
          created_by: string
          description: string | null
          duration_minutes: number | null
          goal_id: string | null
          id: string
          participant_ids: string[]
          project_id: string | null
          recurrence: NonNullable<Json>
          reminder: string
          responsible_mode: string
          responsible_user_id: string | null
          scheduled_date: string
          scheduled_time: string | null
          status: string
          title: string
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          created_by: string
          description?: string | null
          duration_minutes?: number | null
          goal_id?: string | null
          id?: string
          participant_ids?: string[]
          project_id?: string | null
          recurrence?: NonNullable<Json>
          reminder?: string
          responsible_mode?: string
          responsible_user_id?: string | null
          scheduled_date: string
          scheduled_time?: string | null
          status?: string
          title: string
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          description?: string | null
          duration_minutes?: number | null
          goal_id?: string | null
          id?: string
          participant_ids?: string[]
          project_id?: string | null
          recurrence?: NonNullable<Json>
          reminder?: string
          responsible_mode?: string
          responsible_user_id?: string | null
          scheduled_date?: string
          scheduled_time?: string | null
          status?: string
          title?: string
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commitments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_responsible_user_id_fkey"
            columns: ["responsible_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_milestones: {
        Row: {
          completed: boolean
          completed_at: string | null
          completed_by: string | null
          created_at: string
          due_date: string | null
          goal_id: string
          id: string
          position: number
          responsible_mode: string
          responsible_user_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          due_date?: string | null
          goal_id: string
          id?: string
          position?: number
          responsible_mode?: string
          responsible_user_id?: string | null
          title: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          due_date?: string | null
          goal_id?: string
          id?: string
          position?: number
          responsible_mode?: string
          responsible_user_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_milestones_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goal_milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goal_milestones_responsible_user_id_fkey"
            columns: ["responsible_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          category: string
          created_at: string
          created_by: string
          current_value: number
          description: string | null
          desired_outcome: string | null
          goal_type: string
          health: string
          id: string
          ownership: string
          participant_ids: string[]
          priority: string
          start_date: string | null
          status: string
          target_date: string | null
          target_value: number | null
          title: string
          unit: string | null
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          created_by: string
          current_value?: number
          description?: string | null
          desired_outcome?: string | null
          goal_type?: string
          health?: string
          id?: string
          ownership?: string
          participant_ids?: string[]
          priority?: string
          start_date?: string | null
          status?: string
          target_date?: string | null
          target_value?: number | null
          title: string
          unit?: string | null
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          current_value?: number
          description?: string | null
          desired_outcome?: string | null
          goal_type?: string
          health?: string
          id?: string
          ownership?: string
          participant_ids?: string[]
          priority?: string
          start_date?: string | null
          status?: string
          target_date?: string | null
          target_value?: number | null
          title?: string
          unit?: string | null
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      prayer_sessions: {
        Row: {
          created_at: string
          created_by: string
          duration_minutes: number
          focus: string | null
          id: string
          participant_ids: string[]
          session_date: string
          start_time: string
          title: string
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          duration_minutes: number
          focus?: string | null
          id?: string
          participant_ids?: string[]
          session_date: string
          start_time: string
          title: string
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          duration_minutes?: number
          focus?: string | null
          id?: string
          participant_ids?: string[]
          session_date?: string
          start_time?: string
          title?: string
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prayer_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prayer_sessions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active_workspace_id: string | null
          avatar_url: string | null
          created_at: string
          default_visibility: string
          display_name: string
          email: string
          id: string
          initials: string
          notify_partner_joined: boolean
          notify_shared_activities: boolean
          notify_shared_finance: boolean
          notify_shared_goals: boolean
          notify_weekly_review: boolean
          onboarding_completed_at: string | null
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_workspace_id?: string | null
          avatar_url?: string | null
          created_at?: string
          default_visibility?: string
          display_name?: string
          email: string
          id: string
          initials?: string
          notify_partner_joined?: boolean
          notify_shared_activities?: boolean
          notify_shared_finance?: boolean
          notify_shared_goals?: boolean
          notify_weekly_review?: boolean
          onboarding_completed_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          active_workspace_id?: string | null
          avatar_url?: string | null
          created_at?: string
          default_visibility?: string
          display_name?: string
          email?: string
          id?: string
          initials?: string
          notify_partner_joined?: boolean
          notify_shared_activities?: boolean
          notify_shared_finance?: boolean
          notify_shared_goals?: boolean
          notify_weekly_review?: boolean
          onboarding_completed_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_active_workspace_id_fkey"
            columns: ["active_workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      project_goals: {
        Row: {
          goal_id: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          goal_id: string
          project_id: string
        }
        Update: {
          goal_id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_goals_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_goals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_items: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          created_by: string
          due_date: string | null
          id: string
          kind: string
          position: number
          project_id: string
          responsible_mode: string
          responsible_user_id: string | null
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          created_by: string
          due_date?: string | null
          id?: string
          kind?: string
          position?: number
          project_id: string
          responsible_mode?: string
          responsible_user_id?: string | null
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          created_by?: string
          due_date?: string | null
          id?: string
          kind?: string
          position?: number
          project_id?: string
          responsible_mode?: string
          responsible_user_id?: string | null
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_items_responsible_user_id_fkey"
            columns: ["responsible_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          category: string
          created_at: string
          created_by: string
          description: string | null
          details: NonNullable<Json>
          id: string
          kind: string
          name: string
          notes: string | null
          participant_ids: string[]
          start_date: string | null
          status: string
          target_date: string | null
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by: string
          description?: string | null
          details?: NonNullable<Json>
          id?: string
          kind?: string
          name: string
          notes?: string | null
          participant_ids?: string[]
          start_date?: string | null
          status?: string
          target_date?: string | null
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          description?: string | null
          details?: NonNullable<Json>
          id?: string
          kind?: string
          name?: string
          notes?: string | null
          participant_ids?: string[]
          start_date?: string | null
          status?: string
          target_date?: string | null
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      reading_notes: {
        Row: {
          author: string | null
          book_title: string | null
          chapter_ref: string | null
          content: string | null
          created_at: string
          created_by: string
          discussion_date: string | null
          id: string
          kind: string
          note_date: string
          participant_ids: string[]
          questions: string[]
          title: string | null
          updated_at: string
          visibility: string
          why_it_matters: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          book_title?: string | null
          chapter_ref?: string | null
          content?: string | null
          created_at?: string
          created_by: string
          discussion_date?: string | null
          id?: string
          kind: string
          note_date?: string
          participant_ids?: string[]
          questions?: string[]
          title?: string | null
          updated_at?: string
          visibility?: string
          why_it_matters?: string | null
          workspace_id: string
        }
        Update: {
          author?: string | null
          book_title?: string | null
          chapter_ref?: string | null
          content?: string | null
          created_at?: string
          created_by?: string
          discussion_date?: string | null
          id?: string
          kind?: string
          note_date?: string
          participant_ids?: string[]
          questions?: string[]
          title?: string | null
          updated_at?: string
          visibility?: string
          why_it_matters?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reading_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reading_notes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      reflections: {
        Row: {
          category: string
          content: string
          created_at: string
          created_by: string
          goal_id: string | null
          id: string
          reflection_date: string
          title: string | null
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content: string
          created_at?: string
          created_by: string
          goal_id?: string | null
          id?: string
          reflection_date: string
          title?: string | null
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string
          goal_id?: string | null
          id?: string
          reflection_date?: string
          title?: string | null
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reflections_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reflections_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reflections_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_goals: {
        Row: {
          contribution_arrangement: string
          created_at: string
          created_by: string
          currency: string
          description: string | null
          id: string
          name: string
          ownership: string
          participant_ids: string[]
          project_id: string | null
          status: string
          target_amount: number
          target_date: string | null
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contribution_arrangement?: string
          created_at?: string
          created_by: string
          currency?: string
          description?: string | null
          id?: string
          name: string
          ownership?: string
          participant_ids?: string[]
          project_id?: string | null
          status?: string
          target_amount: number
          target_date?: string | null
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          contribution_arrangement?: string
          created_at?: string
          created_by?: string
          currency?: string
          description?: string | null
          id?: string
          name?: string
          ownership?: string
          participant_ids?: string[]
          project_id?: string | null
          status?: string
          target_amount?: number
          target_date?: string | null
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "savings_goals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_goals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_goals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_transactions: {
        Row: {
          amount: number
          confirmation_status: string
          confirmed_at: string | null
          confirmed_by: string | null
          contributor_id: string
          created_at: string
          description: string | null
          entry_type: string
          id: string
          recorded_by: string
          reference: string | null
          savings_goal_id: string
          transaction_date: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          confirmation_status?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          contributor_id: string
          created_at?: string
          description?: string | null
          entry_type?: string
          id?: string
          recorded_by: string
          reference?: string | null
          savings_goal_id: string
          transaction_date?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          amount?: number
          confirmation_status?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          contributor_id?: string
          created_at?: string
          description?: string | null
          entry_type?: string
          id?: string
          recorded_by?: string
          reference?: string | null
          savings_goal_id?: string
          transaction_date?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "savings_transactions_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_transactions_contributor_id_fkey"
            columns: ["contributor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_transactions_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_transactions_savings_goal_id_fkey"
            columns: ["savings_goal_id"]
            isOneToOne: false
            referencedRelation: "savings_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_transactions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      scripture_readings: {
        Row: {
          bible_book: string
          created_at: string
          created_by: string
          id: string
          notes: string | null
          ownership: string
          passage: string
          plan_name: string | null
          reading_date: string
          title: string
          updated_at: string
          visibility: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          bible_book: string
          created_at?: string
          created_by: string
          id?: string
          notes?: string | null
          ownership?: string
          passage: string
          plan_name?: string | null
          reading_date: string
          title: string
          updated_at?: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          bible_book?: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string | null
          ownership?: string
          passage?: string
          plan_name?: string | null
          reading_date?: string
          title?: string
          updated_at?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scripture_readings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scripture_readings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_activity_events: {
        Row: {
          actor_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          event_type: string
          id: number
          metadata: NonNullable<Json>
          summary: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          event_type: string
          id?: never
          metadata?: NonNullable<Json>
          summary: string
          workspace_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          event_type?: string
          id?: never
          metadata?: NonNullable<Json>
          summary?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_activity_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_activity_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          code_hint: string
          created_at: string
          expires_at: string
          id: string
          invited_by: string
          invited_email: string
          last_sent_at: string
          personal_note: string | null
          resent_count: number
          status: string
          token_hash: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          code_hint: string
          created_at?: string
          expires_at?: string
          id?: string
          invited_by: string
          invited_email: string
          last_sent_at?: string
          personal_note?: string | null
          resent_count?: number
          status?: string
          token_hash: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          code_hint?: string
          created_at?: string
          expires_at?: string
          id?: string
          invited_by?: string
          invited_email?: string
          last_sent_at?: string
          personal_note?: string | null
          resent_count?: number
          status?: string
          token_hash?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invitations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          id: number
          joined_at: string
          left_at: string | null
          role: string
          status: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          joined_at?: string
          left_at?: string | null
          role?: string
          status?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          id?: never
          joined_at?: string
          left_at?: string | null
          role?: string
          status?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          closed_at: string | null
          created_at: string
          created_by: string
          id: string
          max_members: number
          name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          created_by: string
          id?: string
          max_members?: number
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          max_members?: number
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_workspace_invitation: {
        Args: {
          p_display_name?: string
          p_invite_token: string
          p_timezone?: string
        }
        Returns: string
      }
      complete_founder_onboarding: {
        Args: {
          p_display_name: string
          p_timezone?: string
          p_workspace_name: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
