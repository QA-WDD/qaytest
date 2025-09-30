// types.ts

export interface TestCasePageProps {
    params: Promise<{ id: string }>;
}

export interface Step {
    action: string;
    expected: string;
    completed?: boolean;
}

export interface Execution {
    id: string;
    status: string;
    notes?: string;
    execution_date: string;
    users?: {
        full_name?: string;
    };
    steps_status?: Step[];
}

export interface HistoryChange {
    id: string;
    field_name: string;
    old_value: string | null;
    new_value: string | null;
    changed_at: string;
    users?: {
        id: string;
        full_name: string;
    };
}
