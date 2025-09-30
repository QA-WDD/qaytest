import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Project, TestCasesPageProps } from "./type";


export default async function useTestCasesPage(
    searchParams: TestCasesPageProps["searchParams"]
) {
    // Extraer parámetros de búsqueda de la URL: proyecto, estado, mes y sprint
    const { project: selectedProjectId, status: filterStatus, month, sprint } =
        searchParams;

    // Crear cliente de Supabase
    const supabase = await createClient();

    // Obtener información del usuario actual
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) redirect("/auth/login");

    // Obtener los proyectos en los que el usuario está involucrado
    const { data: userProjects } = await supabase
        .from("project_members")
        .select(`project_id, projects (id, name)`)
        .eq("user_id", userData.user.id);

    // Formatear proyectos para un array simple de Project
    const projects: Project[] =
        userProjects
            ?.map((up) => {
                const proj = up.projects;
                return Array.isArray(proj) ? (proj[0] as Project) : (proj as Project);
            })
            .filter((p): p is Project => !!p) || [];

    // Redirecciones
    if (!selectedProjectId && projects.length === 0)
        return { projects: [], redirect: "/projects" };
    if (!selectedProjectId && projects.length > 0)
        redirect(`/test-cases?project=${projects[0].id}`);

    // Construir query inicial para obtener casos de prueba del proyecto
    let query = supabase
        .from("test_cases")
        .select(`*, users!test_cases_created_by_fkey(full_name)`)
        .eq("project_id", selectedProjectId)
        .order("created_at", { ascending: false });

    // Aplicar filtro por estado si existe
    if (filterStatus && filterStatus !== "all") {
        query = query.eq("status", filterStatus);
    }

    // Filtrar por mes directamente desde la columna `month`
    if (month) {
        query = query.eq("month", month);
    }

    // Filtrar por sprint directamente desde la columna `sprint`
    if (sprint) {
        query = query.eq("sprint", sprint);
    }

    // Ejecutar query y obtener los casos de prueba
    const { data: testCasesRaw, error } = await query;

    if (error) {
        console.error("❌ Error al obtener casos de prueba:", error.message);
    }

    // No necesitas enriquecer con month/sprint porque ya existen en la tabla
    const testCases = testCasesRaw || [];

    // Obtener proyecto actual seleccionado
    const currentProject = projects.find((p) => p.id === selectedProjectId);

    // Retornar datos para el componente
    return {
        projects,
        testCases,
        currentProject,
        selectedProjectId,
        filterStatus,
        month,
        sprint,
    };
}
