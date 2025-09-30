// types/project.ts
export interface ProjectPageProps {
    params: { id: string }
}

export interface Project {
    id: string
    name: string
    description?: string
    status: "active" | "inactive" | "completed" | "archived"
    created_at: string
    users?: {
        full_name: string
        email: string
    }
}

export interface ProjectMember {
    id: string
    role: "admin" | "lead" | "member"
    user_id: string
    project_id: string
    users: {
        id: string
        full_name: string
        email: string
        role: string
    }
}
