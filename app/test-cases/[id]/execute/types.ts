export interface ExecuteTestCasePageProps {
    params: Promise<{ id: string }>;
}

export type Step = {
    action: string;
    expected: string;
    completed?: boolean;
};
