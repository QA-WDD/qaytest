// app/projects/useProjects.ts
import { createClient } from "@/lib/supabase/server";
import { ProjectMember, UserProfile, Project } from "./types";

export async function getProjects(userId: string) {
    const supabase = await createClient();

    // Perfil del usuario
    const { data: userProfile } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

    if (!userProfile) return { normalizedMembers: [], userProfile: null, canCreateProjects: false };

    // 1️⃣ Proyectos donde el usuario está en project_members
    const { data: projectMembers } = await supabase
        .from("project_members")
        .select(`
      project_id,
      role,
      projects (
        id,
        name,
        description,
        status,
        created_at,
        created_by,
        users!projects_created_by_fkey ( full_name )
      )
    `)
        .eq("user_id", userId);

    // 2️⃣ Proyectos creados directamente por el usuario (por si no está en project_members)
    const { data: createdProjects } = await supabase
        .from("projects")
        .select(`
      id,
      name,
      description,
      status,
      created_at,
      created_by,
      users!projects_created_by_fkey ( full_name )
    `)
        .eq("created_by", userId);

    // Combinar proyectos sin duplicados
    const allProjectsMap = new Map<string, any>();

    projectMembers?.forEach((pm: any) => {
        if (pm.projects) allProjectsMap.set(pm.projects.id, { ...pm, role: pm.role });
    });

    createdProjects?.forEach((p: any) => {
        if (!allProjectsMap.has(p.id)) {
            allProjectsMap.set(p.id, { project_id: p.id, role: "lead", projects: p });
        }
    });

    const normalizedMembers: ProjectMember[] = Array.from(allProjectsMap.values()).map((member: any) => {
        const project = member.projects;
        return {
            ...member,
            projects: {
                ...project,
                created_by: Array.isArray(project.users)
                    ? project.users[0]?.full_name
                    : project.users?.full_name,
            },
        };
    });

    console.log("Proyectos recibidos:", normalizedMembers);

    const canCreateProjects =
        userProfile.role === "admin" ||
        userProfile.role === "lead" ||
        normalizedMembers.some((m) => m.role === "lead");

    return { normalizedMembers, userProfile: userProfile as UserProfile, canCreateProjects };
}
