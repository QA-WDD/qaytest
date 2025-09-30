import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getStatusColor, getStatusText } from "@/helpers/getStyles";
import ProjectMembersSection from "@/components/project-members-section";

interface ProjectPageProps {
  params: { id: string };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = params;
  const supabase = await createClient();

  // Usuario autenticado
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData?.user) {
    redirect("/auth/login");
  }

  // Traemos el proyecto si el usuario es miembro
  let { data: projectMemberData, error: projectError } = await supabase
    .from("project_members")
    .select(
      `
      role,
      projects (
        id,
        name,
        description,
        status,
        created_at,
        created_by,
        users!projects_created_by_fkey (
          full_name,
          email
        )
      )
    `
    )
    .eq("project_id", id)
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (projectError) {
    console.error("Error al obtener el proyecto:", projectError);
  }

  let project: any = null;
  let projectMember: any = null;

  // Caso 1: Usuario es miembro
  if (projectMemberData) {
    project = Array.isArray(projectMemberData.projects)
      ? projectMemberData.projects[0]
      : projectMemberData.projects;
    projectMember = projectMemberData;
  }

  // Caso 2: Usuario no es miembro, pero es creador
  if (!project) {
    const { data: createdProject, error: createdError } = await supabase
      .from("projects")
      .select(
        `
        id,
        name,
        description,
        status,
        created_at,
        created_by,
        users!projects_created_by_fkey (
          full_name,
          email
        )
      `
      )
      .eq("id", id)
      .eq("created_by", authData.user.id)
      .maybeSingle();

    if (createdError) {
      console.error(
        "Error buscando proyecto creado por usuario:",
        createdError
      );
    }

    if (createdProject) {
      project = createdProject;
      projectMember = { role: "admin" }; // si lo creó → owner
    }
  }

  if (!project) {
    return (
      <div className="p-6 text-red-500">
        ❌ Proyecto no encontrado o no tienes permisos
      </div>
    );
  }

  // Obtenemos los miembros del proyecto
  const { data: members, error: membersError } = await supabase
    .from("project_members")
    .select(
      `
      *,
      users (
        id,
        full_name,
        email,
        role:user_role
      )
    `
    )
    .eq("project_id", id);

  if (membersError) {
    console.error("Error al obtener los miembros:", membersError);
  }

   // 🔹 Obtener todos los developers disponibles en el sistema
  const { data: allDevelopers, error: devError } = await supabase
    .from("developers")
    .select("id, full_name, email");


  // Estadísticas
  const { count: testCasesCount } = await supabase
    .from("test_cases")
    .select("*", { count: "exact", head: true })
    .eq("project_id", id);

  const { count: bugsCount } = await supabase
    .from("bugs")
    .select("*", { count: "exact", head: true })
    .eq("project_id", id);

  const canManageProject =
    projectMember.role === "admin" ||
    projectMember.role === "lead" ||
    projectMember.role === "owner";

  // Debug
  console.log("➡️ ProjectPage abierto con id:", id);
  console.log("➡️ Proyecto cargado:", project);
  console.log("➡️ Miembros del proyecto:", members);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-card-foreground">
              {project.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Detalles del proyecto
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              asChild
              variant="outline"
              className="border-border bg-transparent"
            >
              <Link href="/projects">Volver a Proyectos</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Información del proyecto */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-card-foreground">
                    Información del Proyecto
                  </CardTitle>
                  <Badge className={getStatusColor(project.status)}>
                    {getStatusText(project.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-card-foreground mb-2">
                    Descripción
                  </h4>
                  <p className="text-muted-foreground">
                    {project.description || "Sin descripción"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-card-foreground">
                      Creado por:
                    </span>
                    <p className="text-muted-foreground">
                      {Array.isArray(project.users)
                        ? project.users[0]?.full_name
                        : project.users?.full_name || "Desconocido"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-card-foreground">
                      Fecha de creación:
                    </span>
                    <p className="text-muted-foreground">
                      {new Date(project.created_at).toLocaleDateString("es-ES")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Estadísticas */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">
                    Casos de Prueba
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">
                    {testCasesCount || 0}
                  </div>
                  <p className="text-muted-foreground text-sm">casos creados</p>
                  <Button
                    asChild
                    className="w-full mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  >
                    <Link href={`/projects/${id}/test-cases`}>Ver Casos</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Bugs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-accent">
                    {bugsCount || 0}
                  </div>
                  <p className="text-muted-foreground text-sm">
                    bugs reportados
                  </p>
                  <Button
                    asChild
                    className="w-full mt-4 bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    <Link href={`/projects/${id}/bugs`}>Ver Bugs</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Miembros */}
          <div>
            <ProjectMembersSection
              projectId={id}
              members={members || []}
              developers={allDevelopers || []} // 👈 pasamos todos los developers
              canManage={canManageProject}
              currentUserRole={projectMember?.role || ""}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
