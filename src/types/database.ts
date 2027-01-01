export type OrganizationStatus = "active" | "pending" | "suspended";
export type OrganizationRole = "owner" | "admin" | "teacher" | "student";
export type MembershipStatus = "active" | "invited" | "suspended";
export type ConsentStatus = "pending" | "granted" | "revoked";
export type ClassMemberRole = "teacher" | "student";
export type PackageCode = "family_plus" | "school_perintis";
export type PackageBillingPeriod = "monthly" | "yearly";

export interface PackageOrderRow {
  id: string;
  created_by: string;
  plan_code: PackageCode;
  billing_period: PackageBillingPeriod;
  organization_id: string | null;
  seat_count: number;
  amount_idr: number;
  status: "pending_payment" | "active" | "rejected" | "expired";
  created_at: string;
  verified_at: string | null;
  verified_by: string | null;
  expires_at: string | null;
}

export interface PendingPackageOrder {
  id: string;
  buyer_user_id: string;
  buyer_name: string;
  buyer_email: string;
  plan_code: PackageCode;
  billing_period: PackageBillingPeriod;
  organization_id: string | null;
  organization_name: string | null;
  seat_count: number;
  amount_idr: number;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          /**
           * Tahun lahir, hanya tahun. Null berarti tidak diketahui — dan
           * ketidaktahuan diperlakukan sebagai "perlu persetujuan wali", bukan
           * sebagai "boleh diproses". Lihat requiresGuardianConsent().
           */
          birth_year: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          birth_year?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string;
          avatar_url?: string | null;
          birth_year?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      guardian_consents: {
        Row: {
          user_id: string;
          status: ConsentStatus;
          guardian_email: string | null;
          granted_at: string | null;
          revoked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          status?: ConsentStatus;
          guardian_email?: string | null;
          granted_at?: string | null;
          revoked_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: ConsentStatus;
          guardian_email?: string | null;
          granted_at?: string | null;
          revoked_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          status: OrganizationStatus;
          /** Null bila akun pembuat dihapus. Lihat migrasi account_deletion_fk. */
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          status?: OrganizationStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          status?: OrganizationStatus;
          updated_at?: string;
        };
        Relationships: [];
      };
      organization_memberships: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          role: OrganizationRole;
          status: MembershipStatus;
          joined_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          role: OrganizationRole;
          status?: MembershipStatus;
          joined_at?: string;
        };
        Update: {
          role?: OrganizationRole;
          status?: MembershipStatus;
        };
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "organization_memberships_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      classes: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          grade_level: number;
          academic_year: string;
          class_code: string;
          /** Null bila akun pembuat dihapus. Lihat migrasi account_deletion_fk. */
          created_by: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          grade_level: number;
          academic_year: string;
          class_code: string;
          created_by?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          grade_level?: number;
          academic_year?: string;
          class_code?: string;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classes_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "classes_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      class_memberships: {
        Row: {
          id: string;
          organization_id: string;
          class_id: string;
          user_id: string;
          member_role: ClassMemberRole;
          joined_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          class_id: string;
          user_id: string;
          member_role: ClassMemberRole;
          joined_at?: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "class_memberships_class_fk";
            columns: ["class_id", "organization_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id", "organization_id"];
          },
          {
            foreignKeyName: "class_memberships_org_user_fk";
            columns: ["organization_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "organization_memberships";
            referencedColumns: ["organization_id", "user_id"];
          },
        ];
      };

      subjects: {
        Row: {
          id: string;
          name: string;
          phases: string[];
          is_integrated_sd: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          phases: string[];
          is_integrated_sd?: boolean;
          created_at?: string;
        };
        Update: {
          name?: string;
          phases?: string[];
          is_integrated_sd?: boolean;
        };
        Relationships: [];
      };
      topics: {
        Row: {
          id: string;
          subject_id: string;
          name: string;
          description: string | null;
          grade_level: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          subject_id: string;
          name: string;
          description?: string | null;
          grade_level: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          grade_level?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "topics_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      learning_objectives: {
        Row: {
          id: string;
          topic_id: string;
          code: string;
          description: string;
          pancasila_dimensions: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          topic_id: string;
          code: string;
          description: string;
          pancasila_dimensions?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          description?: string;
          pancasila_dimensions?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "learning_objectives_topic_id_fkey";
            columns: ["topic_id"];
            isOneToOne: false;
            referencedRelation: "topics";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          id: string;
          objective_id: string;
          subject_id: string;
          grade_level: number;
          difficulty: number;
          question_type: string;
          prompt: string;
          options: unknown;
          context_ref: string | null;
          is_published: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          objective_id: string;
          subject_id: string;
          grade_level: number;
          difficulty: number;
          question_type: string;
          prompt: string;
          options?: unknown;
          context_ref?: string | null;
          is_published?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          prompt?: string;
          options?: unknown;
          difficulty?: number;
          is_published?: boolean;
          context_ref?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_objective_id_fkey";
            columns: ["objective_id"];
            isOneToOne: false;
            referencedRelation: "learning_objectives";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      question_feedback: {
        Row: {
          question_id: string;
          explanation: string;
          hint: string;
          source_reference: string | null;
          updated_at: string;
        };
        Insert: {
          question_id: string;
          explanation: string;
          hint: string;
          source_reference?: string | null;
          updated_at?: string;
        };
        Update: {
          explanation?: string;
          hint?: string;
          source_reference?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_feedback_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: true;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      question_bank_staff: {
        Row: {
          user_id: string;
          role: "admin" | "operator";
          is_active: boolean;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          role: "admin" | "operator";
          is_active?: boolean;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          role?: "admin" | "operator";
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      question_bank_import_batches: {
        Row: {
          request_id: string;
          imported_by: string;
          file_name: string;
          payload_hash: string;
          question_count: number;
          question_ids: string[];
          created_at: string;
        };
        Insert: {
          request_id: string;
          imported_by: string;
          file_name: string;
          payload_hash: string;
          question_count: number;
          question_ids: string[];
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      game_sessions: {
        Row: {
          id: string;
          user_id: string;
          mode: string;
          config: unknown;
          seed: number;
          grade_level: number;
          status: string;
          started_at: string;
          completed_at: string | null;
          start_request_id: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          mode: string;
          config?: unknown;
          seed: number;
          grade_level: number;
          status?: string;
          started_at?: string;
          completed_at?: string | null;
          start_request_id?: string | null;
        };
        Update: {
          status?: string;
          completed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "game_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      expedition_stops: {
        Row: {
          stop_id: string;
          sequence_number: number;
        };
        Insert: {
          stop_id: string;
          sequence_number: number;
        };
        Update: {
          sequence_number?: number;
        };
        Relationships: [];
      };
      expedition_progress: {
        Row: {
          user_id: string;
          stop_id: string;
          session_id: string;
          completed_at: string;
        };
        Insert: {
          user_id: string;
          stop_id: string;
          session_id: string;
          completed_at?: string;
        };
        Update: {
          completed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expedition_progress_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: true;
            referencedRelation: "game_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "expedition_progress_stop_id_fkey";
            columns: ["stop_id"];
            isOneToOne: false;
            referencedRelation: "expedition_stops";
            referencedColumns: ["stop_id"];
          },
          {
            foreignKeyName: "expedition_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      attempts: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          question_id: string;
          item_index: number;
          response: string;
          is_correct: boolean;
          awarded_points: number;
          elapsed_ms: number;
          answered_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          question_id: string;
          item_index: number;
          response: string;
          is_correct: boolean;
          awarded_points?: number;
          elapsed_ms?: number;
          answered_at?: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "attempts_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "game_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attempts_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      xp_events: {
        Row: {
          id: string;
          user_id: string;
          session_id: string | null;
          amount: number;
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          session_id?: string | null;
          amount: number;
          reason: string;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      player_profiles: {
        Row: {
          user_id: string;
          xp: number;
          level: number;
          coins: number;
          streak_days: number;
          last_active_on: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          xp?: number;
          level?: number;
          coins?: number;
          streak_days?: number;
          last_active_on?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          xp?: number;
          level?: number;
          coins?: number;
          streak_days?: number;
          last_active_on?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_org_member: {
        Args: { target_org: string };
        Returns: boolean;
      };
      has_org_role: {
        Args: { target_org: string; allowed_roles: string[] };
        Returns: boolean;
      };
      shares_org_with: {
        Args: { target_user: string };
        Returns: boolean;
      };
      is_class_member: {
        Args: { target_class: string };
        Returns: boolean;
      };
      is_class_teacher: {
        Args: { target_class: string };
        Returns: boolean;
      };
      can_view_profile: {
        Args: { target_user: string };
        Returns: boolean;
      };
      can_view_student_competency: {
        Args: { target_student: string };
        Returns: boolean;
      };
      start_game_session: {
        Args: {
          request_id: string;
          target_mode: string;
          target_grade_level: number;
          target_subject_id?: string | null;
          target_expedition_stop_id?: string | null;
        };
        Returns: {
          session_id: string;
          mode: string;
          grade_level: number;
          subject_id: string | null;
          seed: number;
          config: unknown;
          status: string;
          item_index: number;
          question_id: string;
        }[];
      };
      get_session_manifest: {
        Args: { target_session: string };
        Returns: {
          session_id: string;
          mode: string;
          grade_level: number;
          subject_id: string | null;
          config: unknown;
          status: string;
          item_index: number;
          question_id: string;
        }[];
      };
      abandon_game_session: {
        Args: { target_session: string };
        Returns: boolean;
      };
      grade_answer: {
        Args: {
          target_question: string;
          submitted_response: string;
          target_session: string;
        };
        Returns: boolean;
      };
      record_session_attempts: {
        Args: {
          target_session: string;
          submitted_attempts: unknown;
        };
        Returns: number;
      };
      complete_session: {
        Args: { target_session: string };
        Returns: boolean;
      };
      award_session_xp: {
        Args: { target_session: string };
        Returns: number;
      };
      level_for_xp: {
        Args: { total_xp: number };
        Returns: number;
      };
      has_org_role_staff: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      /**
       * Bergabung ke kelas dengan kode dari guru. Mengembalikan jsonb berisi
       * `status` ('joined' atau 'already_joined'), `className`, dan
       * `organizationName`. Lihat migrasi 20261229120000_join_class_by_code.sql.
       */
      join_class_by_code: {
        Args: { submitted_code: string };
        Returns: {
          status: string;
          className: string;
          organizationName: string;
        };
      };
      /**
       * Menghapus akun pemanggil beserta seluruh datanya. Tidak menerima
       * parameter apa pun — targetnya selalu `auth.uid()`, sehingga tidak ada
       * cara meminta penghapusan akun orang lain.
       * Lihat migrasi 20261229160000_delete_my_account.sql.
       */
      delete_my_account: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      /**
       * Mencatat persetujuan wali. Batasnya: hanya dapat dipanggil pemilik akun
       * yang terautentikasi, jadi ia belum membuktikan wali sungguh menyetujui
       * — verifikasi email belum tersedia.
       * Lihat migrasi 20261229130000_guardian_consent_and_birth_year.sql.
       */
      grant_guardian_consent: {
        Args: { target_user: string; guardian_contact: string };
        Returns: {
          user_id: string;
          status: ConsentStatus;
          guardian_email: string | null;
          granted_at: string | null;
          revoked_at: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      /** Menarik persetujuan wali yang sudah dicatat. */
      revoke_guardian_consent: {
        Args: Record<string, never>;
        Returns: {
          user_id: string;
          status: ConsentStatus;
          guardian_email: string | null;
          granted_at: string | null;
          revoked_at: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      is_package_billing_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_question_bank_superadmin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      get_question_bank_role: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      has_question_bank_role: {
        Args: { accepted_roles: string[] };
        Returns: boolean;
      };
      get_question_bank_import_reference: {
        Args: Record<string, never>;
        Returns: {
          objective_id: string;
          objective_code: string;
          objective_description: string;
          subject_id: string;
          subject_name: string;
          grade_level: number;
        }[];
      };
      get_question_bank_questions: {
        Args: {
          p_page_size?: number;
          p_page_offset?: number;
        };
        Returns: {
          id: string;
          objective_code: string;
          subject_id: string;
          subject_name: string;
          grade_level: number;
          difficulty: number;
          question_type: string;
          prompt: string;
          options: unknown;
          correct_answer: string | null;
          is_published: boolean;
          explanation: string | null;
          hint: string | null;
          source_reference: string | null;
          created_at: string;
        }[];
      };
      get_question_bank_stats: {
        Args: Record<string, never>;
        Returns: {
          total_count: number;
          published_count: number;
          draft_count: number;
          imported_count: number;
        }[];
      };
      get_question_bank_staff: {
        Args: Record<string, never>;
        Returns: {
          user_id: string;
          email: string;
          display_name: string | null;
          role: string;
          is_active: boolean;
          created_at: string;
        }[];
      };
      set_question_bank_staff: {
        Args: {
          p_target_email: string;
          p_target_role: string;
          p_should_be_active: boolean;
        };
        Returns: boolean;
      };
      import_question_batch: {
        Args: {
          p_request_id: string;
          p_file_name: string;
          p_rows: unknown;
        };
        Returns: number;
      };
      set_question_publication: {
        Args: { p_target_question_id: string; p_should_publish: boolean };
        Returns: boolean;
      };
      get_learning_catalog: {
        Args: Record<string, never>;
        Returns: {
          grade_level: number;
          subject_id: string;
          subject_name: string;
          post_count: number;
          completed_count: number;
          next_post_id: string | null;
          next_post_title: string | null;
        }[];
      };
      get_learning_path: {
        Args: { target_grade_level: number; target_subject_id: string };
        Returns: {
          post_id: string;
          post_order: number;
          objective_code: string;
          title: string;
          summary: string;
          duration_minutes: number;
          stage_count: number;
          is_unlocked: boolean;
          is_completed: boolean;
          current_stage: number;
        }[];
      };
      get_learning_post: {
        Args: { target_post_id: string };
        Returns: {
          post_id: string;
          grade_level: number;
          subject_id: string;
          post_order: number;
          objective_code: string;
          title: string;
          summary: string;
          duration_minutes: number;
          stages: unknown;
          current_stage: number;
          is_completed: boolean;
          source_reference: string | null;
        }[];
      };
      save_learning_post_progress: {
        Args: { target_post_id: string; target_stage: number; mark_completed?: boolean };
        Returns: { current_stage: number; completed_at: string | null }[];
      };
      check_learning_post_activity: {
        Args: { target_post_id: string; submitted_option_id: string };
        Returns: { is_correct: boolean; feedback: string; correct_option_text: string | null; attempt_count: number }[];
      };
      get_learning_post_import_reference: {
        Args: Record<string, never>;
        Returns: {
          objective_code: string;
          objective_description: string;
          subject_id: string;
          subject_name: string;
          grade_level: number;
        }[];
      };
      get_learning_posts_admin: {
        Args: { p_page_size?: number; p_page_offset?: number };
        Returns: {
          post_id: string;
          grade_level: number;
          subject_id: string;
          subject_name: string;
          post_order: number;
          objective_code: string;
          title: string;
          summary: string;
          duration_minutes: number;
          stages: unknown;
          source_reference: string | null;
          is_published: boolean;
          updated_at: string;
        }[];
      };
      import_learning_post_batch: {
        Args: { p_request_id: string; p_file_name: string; p_posts: unknown };
        Returns: number;
      };
      set_learning_post_publication: {
        Args: { target_post_id: string; should_publish: boolean };
        Returns: boolean;
      };
      get_session_question_feedback: {
        Args: { p_target_session: string };
        Returns: {
          question_id: string;
          explanation: string;
          hint: string;
          correct_answer: string | null;
        }[];
      };
      create_package_order: {
        Args: {
          package_code: PackageCode;
          package_period: PackageBillingPeriod;
          target_organization?: string | null;
          requested_seats?: number;
        };
        Returns: PackageOrderRow;
      };
      get_pending_package_orders: {
        Args: Record<string, never>;
        Returns: PendingPackageOrder[];
      };
      get_package_order: {
        Args: { order_id: string };
        Returns: Array<{
          id: string;
          plan_code: PackageCode;
          billing_period: PackageBillingPeriod;
          organization_id: string | null;
          seat_count: number;
          amount_idr: number;
          status: PackageOrderRow["status"];
          created_at: string;
          expires_at: string | null;
        }>;
      };
      get_my_package_orders: {
        Args: Record<string, never>;
        Returns: Array<{
          id: string;
          plan_code: PackageCode;
          billing_period: PackageBillingPeriod;
          organization_id: string | null;
          seat_count: number;
          amount_idr: number;
          status: PackageOrderRow["status"];
          created_at: string;
          expires_at: string | null;
        }>;
      };
      verify_package_order: {
        Args: { order_id: string };
        Returns: {
          id: string;
          package_order_id: string;
          user_id: string | null;
          organization_id: string | null;
          plan_code: PackageCode;
          seat_count: number;
          starts_at: string;
          expires_at: string;
          created_at: string;
        };
      };
      reject_package_order: {
        Args: { order_id: string };
        Returns: boolean;
      };
      has_package_access: {
        Args: {
          requested_plan: PackageCode;
          requested_organization?: string | null;
        };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
