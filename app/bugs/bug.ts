
export interface Project {
    id: string;
    name: string;
}

export interface Bug {
    id: string;
    title: string;
    description?: string;
    status: string;
    created_at: string;
    users?: { full_name: string };
    assigned_user?: { full_name: string };
    test_cases?: { title: string };
}

export interface BugsPageProps {
    searchParams: Promise<{ project?: string }>;
}
