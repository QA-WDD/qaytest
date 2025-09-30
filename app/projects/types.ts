export interface UserProfile {
    id: string;
    role: "admin" | "lead" | "tester";
    full_name?: string;
    email?: string;
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    status: "active" | "inactive" | "completed" | "archived";
    created_at: string;        // Fecha de creación
    created_by: string;        // Usuario que creó el proyecto
    users?: { full_name: string } | { full_name: string }[];
}

export interface ProjectMember {
    project_id: string;
    role: "admin" | "lead" | "tester";
    projects: Project;
}
