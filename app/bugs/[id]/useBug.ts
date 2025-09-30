import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getBugData(id: string, userId: string) {
    const supabase = await createClient();

    // Obtener bug
    const { data: bug } = await supabase
        .from("bugs")
        .select(`
      *,
      users!bugs_reported_by_fkey ( full_name, email ),
      assigned_user:users!bugs_assigned_to_fkey ( full_name, email ),
      projects ( id, name ),
      test_cases ( id, title )
    `)
        .eq("id", id)
        .single();

    if (!bug) redirect("/bugs");

    // Validar acceso al proyecto
    const { data: projectMember } = await supabase
        .from("project_members")
        .select("role")
        .eq("project_id", bug.project_id)
        .eq("user_id", userId)
        .single();

    if (!projectMember) redirect("/bugs");

    // Comentarios
    const { data: comments } = await supabase
        .from("bug_comments")
        .select(`
      *,
      users!bug_comments_created_by_fkey ( full_name )
    `)
        .eq("bug_id", id)
        .order("created_at", { ascending: true });

    // Historial
    const { data: history } = await supabase
        .from("bug_history")
        .select(`
      *,
      users!bug_history_changed_by_fkey ( full_name )
    `)
        .eq("bug_id", id)
        .order("changed_at", { ascending: false })
        .limit(10);

    return {
        bug,
        projectMember,
        comments: comments || [],
        history: history || [],
    };
}

