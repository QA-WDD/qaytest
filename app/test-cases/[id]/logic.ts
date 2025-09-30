// logic.ts
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Step, Execution, HistoryChange } from "./types";

export async function fetchTestCaseData(id: string, userId: string) {
    const supabase = await createClient();

    // Test case
    const { data: testCase } = await supabase
        .from("test_cases")
        .select(
            `
      *,
      users!test_cases_created_by_fkey (
        full_name,
        email
      ),
      projects (
        id,
        name
      )
    `
        )
        .eq("id", id)
        .single();

    if (!testCase) redirect("/test-cases");

    // Membership
    const { data: projectMember } = await supabase
        .from("project_members")
        .select("role")
        .eq("project_id", testCase.project_id)
        .eq("user_id", userId)
        .single();

    if (!projectMember) redirect("/test-cases");

    // Executions
    const { data: executions } = await supabase
        .from("test_executions")
        .select(
            `
      *,
      users!test_executions_executed_by_fkey (
        full_name
      )
    `
        )
        .eq("test_case_id", id)
        .order("execution_date", { ascending: false })
        .limit(5);

    // History
    const { data: history } = await supabase
        .from("test_case_history")
        .select(
            `
      id,
      field_name,
      old_value,
      new_value,
      changed_at,
      users!test_case_history_changed_by_fkey (
        id,
        full_name
      )
    `
        )
        .eq("test_case_id", id)
        .order("changed_at", { ascending: false })
        .limit(10);

    return { testCase, executions, history };
}

// Helpers
export function safeParseSteps(raw: any): Step[] {
    if (!raw) return [];
    try {
        return typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {
        return [];
    }
}

export function safeParseStepsStatus(raw: any): Step[] {
    if (!raw) return [];
    try {
        return typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {
        return [];
    }
}

export const getStatusColor = (status: string) => {
    switch (status) {
        case "active":
            return "bg-green-100 text-green-800 border-green-200";
        case "draft":
            return "bg-yellow-100 text-yellow-800 border-yellow-200";
        case "deprecated":
            return "bg-red-100 text-red-800 border-red-200";
        default:
            return "bg-gray-100 text-gray-800 border-gray-200";
    }
};

export const getPriorityColor = (priority: string) => {
    switch (priority) {
        case "critical":
            return "bg-red-100 text-red-800 border-red-200";
        case "high":
            return "bg-orange-100 text-orange-800 border-orange-200";
        case "medium":
            return "bg-blue-100 text-blue-800 border-blue-200";
        case "low":
            return "bg-gray-100 text-gray-800 border-gray-200";
        default:
            return "bg-gray-100 text-gray-800 border-gray-200";
    }
};

export const getExecutionStatusColor = (status: string) => {
    switch (status) {
        case "passed":
            return "bg-green-100 text-green-800 border-green-200";
        case "failed":
            return "bg-red-100 text-red-800 border-red-200";
        case "blocked":
            return "bg-orange-100 text-orange-800 border-orange-200";
        case "skipped":
            return "bg-gray-100 text-gray-800 border-gray-200";
        case "not_executed":
            return "bg-blue-100 text-blue-800 border-blue-200";
        default:
            return "bg-gray-100 text-gray-800 border-gray-200";
    }
};

export const getExecutionStatusText = (status: string) => {
    switch (status) {
        case "passed":
            return "Pasó";
        case "failed":
            return "Falló";
        case "blocked":
            return "Bloqueado";
        case "skipped":
            return "Omitido";
        case "not_executed":
            return "No Ejecutado";
        default:
            return status;
    }
};
