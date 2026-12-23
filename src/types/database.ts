export type OrganizationStatus = "active" | "pending" | "suspended";
export type OrganizationRole = "owner" | "admin" | "teacher" | "student";
export type MembershipStatus = "active" | "invited" | "suspended";
export type ClassMemberRole = "teacher" | "student";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string;
          avatar_url?: string | null;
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
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          status?: OrganizationStatus;
          created_by: string;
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
          created_by: string;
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
          created_by: string;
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
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
