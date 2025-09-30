
import { createClient } from "@/lib/supabase/server";
import { Bug, Project } from "./bug";


export async function getUserProjects(userId: string): Promise<Project[]> {
    const supabase = await createClient();

    const { data: userProjects } = await supabase
        .from("project_members")
        .select("projects ( id, name )")
        .eq("user_id", userId);

    return (userProjects ?? []).flatMap((up: any) =>
        up?.projects ? [{ id: String(up.projects.id), name: String(up.projects.name) }] : []
    );
}

export async function getBugsByProject(projectId: string): Promise<Bug[]> {
    const supabase = await createClient();

    const { data: bugs } = await supabase
        .from("bugs")
        .select(`
      *,
      users!bugs_reported_by_fkey ( full_name ),
      assigned_user:users!bugs_assigned_to_fkey ( full_name ),
      test_cases ( title )
    `)
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

    return (bugs ?? []) as Bug[];
}

export function getStatusText(s: string) {
    switch (s) {
        case "open": return "Abierto";
        case "in_progress": return "En Progreso";
        case "resolved": return "Resuelto";
        case "closed": return "Cerrado";
        case "reopened": return "Reabierto";
        default: return s;
    }
}

export function getStatusColor(status: string) {
    switch (status) {
        case "open": return "bg-red-100 text-red-800 border-red-200";
        case "in_progress": return "bg-yellow-100 text-yellow-800 border-yellow-200";
        case "resolved": return "bg-green-100 text-green-800 border-green-200";
        default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
}
