import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getStatusColor, getStatusText } from "@/helpers/getStyles";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/auth/login");
  }

  // Perfil del usuario
  const { data: userProfile } = await supabase
    .from("users")
    .select("*")
    .eq("id", data.user.id)
    .single();

  // Proyectos donde el usuario es miembro
  const { data: projects, error: projectsError } = await supabase
    .from("project_members")
    .select(
      `
      project_id,
      role,
      projects (
        id,
        name,
        description,
        status,
        created_at,
        created_by,
        users!projects_created_by_fkey (
          full_name
        )
      )
    `
    )
    .eq("user_id", data.user.id);

  if (projectsError) {
    console.error("❌ Error al cargar proyectos como miembro:", projectsError);
  }

  const normalizedMembers =
    (projects as any[] | null | undefined)?.map((member) => ({
      ...member,
      projects: Array.isArray(member.projects)
        ? member.projects[0]
        : member.projects,
    })) ?? [];

  // Si no tiene proyectos como miembro, revisamos si creó alguno
  let createdProjects: any[] = [];
  if (normalizedMembers.length === 0) {
    const { data: created, error: createdError } = await supabase
      .from("projects")
      .select(
        `
        id,
        name,
        description,
        status,
        created_at,
        users!projects_created_by_fkey (
          full_name
        )
      `
      )
      .eq("created_by", data.user.id);

    if (createdError) {
      console.error("❌ Error al cargar proyectos creados:", createdError);
    }

    createdProjects = created ?? [];
  }

  const allProjects = [
    ...(normalizedMembers ?? []),
    ...(createdProjects.map((p) => ({
      role: "admin",
      projects: p,
    })) ?? []),
  ];

  const canCreateProjects =
    userProfile?.role === "admin" ||
    userProfile?.role === "lead" ||
    allProjects.some((m) => m.role === "lead" || m.role === "owner");

  // Debug en el servidor para ver ids
  console.log(
    "✅ Proyectos cargados con ID:",
    allProjects.map((m) => m.projects?.id)
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-card-foreground">
              Proyectos
            </h1>
            <p className="text-sm text-muted-foreground">
              Gestiona tus proyectos de testing
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              asChild
              variant="outline"
              className="border-border bg-transparent"
            >
              <Link href="/dashboard">Volver al Dashboard</Link>
            </Button>
            {canCreateProjects && (
              <Button
                asChild
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/projects/new">Crear Proyecto</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {allProjects && allProjects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allProjects.map((projectMember) => {
              const project = projectMember.projects;
              const createdBy = Array.isArray(project?.users)
                ? project.users[0]?.full_name
                : project?.users?.full_name;

              // Debug de cada proyecto
              console.log("➡️ Renderizando proyecto:", {
                id: project?.id,
                name: project?.name,
              });

              return (
                <Card
                  key={project?.id}
                  className="border-border hover:shadow-md transition-shadow"
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-card-foreground">
                        {project?.name}
                      </CardTitle>
                      <Badge className={getStatusColor(project?.status)}>
                        {getStatusText(project?.status)}
                      </Badge>
                    </div>
                    <CardDescription className="text-muted-foreground">
                      {project?.description || "Sin descripción"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-sm">
                        <p className="text-muted-foreground">
                          <span className="font-medium">Creado por:</span>{" "}
                          {createdBy || "Desconocido"}
                        </p>
                        <p className="text-muted-foreground">
                          <span className="font-medium">Tu rol:</span>{" "}
                          {projectMember.role === "admin"
                            ? "Admin"
                            : projectMember.role === "lead"
                            ? "Lead"
                            : projectMember.role === "owner"
                            ? "Admin"
                            : "Tester"}
                        </p>
                        <p className="text-muted-foreground">
                          <span className="font-medium">Creado:</span>{" "}
                          {project?.created_at
                            ? new Date(project.created_at).toLocaleDateString(
                                "es-ES"
                              )
                            : "-"}
                        </p>
                      </div>
                      {project?.id ? (
                        <Button
                          asChild
                          className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                        >
                          <Link href={`/projects/${project.id}`}>
                            Ver Detalles
                          </Link>
                        </Button>
                      ) : (
                        <p className="text-red-500 text-sm">
                          ❌ Este proyecto no tiene ID válido
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-card-foreground mb-2">
              No tienes proyectos asignados
            </h3>
            <p className="text-muted-foreground mb-6">
              Contacta a tu administrador para que te asigne a un proyecto o
              crea uno nuevo si tienes permisos.
            </p>
            {canCreateProjects && (
              <Button
                asChild
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/projects/new">Crear Primer Proyecto</Link>
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
