export interface BugPageProps {
    params: Promise<{ id: string }>;
}

export interface User {
    id: string;
    full_name: string;
    email?: string;
}

export interface Project {
    id: string;
    name: string;
}

export interface TestCase {
    id: string;
    title: string;
}

export interface Bug {
    id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    severity: string;
    bug_number?: number;
    created_at: string;
    resolved_at?: string;
    project_id: string;
    assigned_to?: string;
    users?: User;
    assigned_user?: User;
    projects?: Project;
    test_cases?: TestCase;
}

export interface BugComment {
    id: string;
    content: string;
    created_at: string;
    users?: User;
}

export interface BugHistory {
    id: string;
    field_name: string;
    old_value?: string;
    new_value?: string;
    changed_at: string;
    users?: User;
}
