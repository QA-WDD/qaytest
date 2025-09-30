/* // hooks/useProjectData.ts
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Project, ProjectMember } from "./project"

export async function useProjectData(id: string) {
    const supabase = await createClient()

    // Usuario actual
    const { data, error } = await supabase.auth.getUser()
    if (error || !data?.user) {
        redirect("/auth/login")
    }

    // Validar acceso
    const { data: projectMember } = await supabase
        .from("project_members")
        .select("role")
        .eq("project_id", id)
        .eq("user_id", data.user.id)
        .single()

    if (!projectMember) {
        redirect("/projects")
    }

    // Detalles del proyecto
    const { data: project } = await supabase
        .from("projects")
        .select(`
      *,
      users!projects_created_by_fkey (
        full_name,
        email
      )
    `)
        .eq("id", id)
        .single<Project>()

    if (!project) {
        redirect("/projects")
    }

    // Miembros
    const { data: members } = await supabase
        .from("project_members")
        .select(`
      *,
      users (
        id,
        full_name,
        email,
        role:user_role
      )
    `)
        .eq("project_id", id)

    // Estadísticas
    const { count: testCasesCount } = await supabase
        .from("test_cases")
        .select("*", { count: "exact", head: true })
        .eq("project_id", id)

    const { count: bugsCount } = await supabase
        .from("bugs")
        .select("*", { count: "exact", head: true })
        .eq("project_id", id)

    const canManageProject =
        projectMember.role === "admin" || projectMember.role === "lead"

    return {
        project,
        projectMember,
        members,
        testCasesCount,
        bugsCount,
        canManageProject,
    }
}

export const getStatusColor = (status: string) => {
    switch (status) {
        case "active":
            return "bg-green-100 text-green-800 border-green-200"
        case "inactive":
            return "bg-gray-100 text-gray-800 border-gray-200"
        case "completed":
            return "bg-blue-100 text-blue-800 border-blue-200"
        case "archived":
            return "bg-red-100 text-red-800 border-red-200"
        default:
            return "bg-gray-100 text-gray-800 border-gray-200"
    }
}

export const getStatusText = (status: string) => {
    switch (status) {
        case "active":
            return "Activo"
        case "inactive":
            return "Inactivo"
        case "completed":
            return "Completado"
        case "archived":
            return "Archivado"
        default:
            return status
    }
}
 */