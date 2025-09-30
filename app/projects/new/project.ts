export interface UserProfile {
    id: string
    email: string
    full_name?: string
    role: "admin" | "lead" | "tester"
}

export interface Project {
    id: string
    name: string
    description?: string
    status: "active" | "inactive"
    created_by: string
    created_at?: string
}
