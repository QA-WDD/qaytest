/* /* "use client";
 */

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
import { BugCommentsSection } from "@/components/bug-comments-section";
import { BugStatusUpdate } from "@/components/bug-status-update";
import { getBugData } from "./useBug";
import {
  getPriorityColor,
  getPriorityText,
  getSeverityColor,
  getSeverityText,
  getStatusColor,
  getStatusText,
} from "@/helpers/getStyles";
import { PageHeader } from "@/components/ui/pageHeader";

interface BugPageProps {
  params: Promise<{ id: string }>;
}

export default async function BugPage({ params }: BugPageProps) {
  const { id } = await params;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) redirect("/auth/login");

  const { bug, projectMember, comments, history } = await getBugData(
    id,
    data.user.id
  );

  const canManageBug =
    projectMember.role === "admin" ||
    projectMember.role === "lead" ||
    bug.assigned_to === data.user.id;

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title={bug.title}
        description={bug.projects?.name}
        cancelHref={`/bugs?project=${bug.project_id}`}
        cancelLabel="Volver a Bugs"
      >
        {bug.test_cases && (
          <Button
            asChild
            variant="outline"
            className="border-border bg-transparent"
          >
            <Link href={`/test-cases/${bug.test_cases.id}`}>
              Ver Caso de Prueba
            </Link>
          </Button>
        )}
      </PageHeader>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Bug Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-card-foreground">
                    Detalles del Bug
                  </CardTitle>
                  <div className="flex gap-2">
                    <Badge className={getStatusColor(bug.status)}>
                      {getStatusText(bug.status)}
                    </Badge>
                    <Badge className={getPriorityColor(bug.priority)}>
                      {getPriorityText(bug.priority)}
                    </Badge>
                    <Badge className={getSeverityColor(bug.severity)}>
                      {getSeverityText(bug.severity)}
                    </Badge>
                    {bug.bug_number && (
                      <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                        BUG - {bug.bug_number}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium text-card-foreground mb-2">
                    Descripción
                  </h4>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {bug.description}
                  </p>
                </div>

                {/*    {bug.steps_to_reproduce && (
                  <div>
                    <h4 className="font-medium text-card-foreground mb-2">Pasos para Reproducir</h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">{bug.steps_to_reproduce}</p>
                  </div>
                )}

                {bug.expected_behavior && (
                  <div>
                    <h4 className="font-medium text-card-foreground mb-2">Comportamiento Esperado</h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">{bug.expected_behavior}</p>
                  </div>
                )}

                {bug.actual_behavior && (
                  <div>
                    <h4 className="font-medium text-card-foreground mb-2">Comportamiento Actual</h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">{bug.actual_behavior}</p>
                  </div>
                )} */}

                <div className="grid grid-cols-2 gap-4 text-sm pt-4 border-t border-border">
                  <div>
                    <span className="font-medium text-card-foreground">
                      Reportado por:
                    </span>
                    <p className="text-muted-foreground">
                      {bug.users?.full_name || "Desconocido"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-card-foreground">
                      Asignado a:
                    </span>
                    <p className="text-muted-foreground">
                      {bug.assigned_user?.full_name || "Sin asignar"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-card-foreground">
                      Fecha de reporte:
                    </span>
                    <p className="text-muted-foreground">
                      {new Date(bug.created_at).toLocaleDateString("es-ES")}
                    </p>
                  </div>
                  {bug.resolved_at && (
                    <div>
                      <span className="font-medium text-card-foreground">
                        Fecha de resolución:
                      </span>
                      <p className="text-muted-foreground">
                        {new Date(bug.resolved_at).toLocaleDateString("es-ES")}
                      </p>
                    </div>
                  )}
                  {bug.test_cases && (
                    <div className="col-span-2">
                      <span className="font-medium text-card-foreground">
                        Caso de prueba relacionado:
                      </span>
                      <p className="text-muted-foreground">
                        {bug.test_cases.title}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Comments Section */}
            <BugCommentsSection bugId={id} comments={comments || []} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Update */}
            {canManageBug && (
              <BugStatusUpdate
                bugId={id}
                currentStatus={bug.status}
                currentPriority={bug.priority}
                currentSeverity={bug.severity}
                currentAssignedTo={bug.assigned_to}
                projectId={bug.project_id}
              />
            )}

            {/* History */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">
                  Historial de Cambios
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Últimos cambios realizados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {history && history.length > 0 ? (
                  <div className="space-y-3">
                    {history.map((change) => (
                      <div
                        key={change.id}
                        className="text-sm border-l-2 border-primary pl-3"
                      >
                        <p className="font-medium text-card-foreground">
                          {change.field_name}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          por {change.users?.full_name || "Desconocido"}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {new Date(change.changed_at).toLocaleString("es-ES")}
                        </p>
                        {change.old_value && (
                          <p className="text-xs text-red-600 mt-1">
                            Anterior:{" "}
                            {change.old_value.length > 30
                              ? `${change.old_value.substring(0, 30)}...`
                              : change.old_value}
                          </p>
                        )}
                        {change.new_value && (
                          <p className="text-xs text-green-600">
                            Nuevo:{" "}
                            {change.new_value.length > 30
                              ? `${change.new_value.substring(0, 30)}...`
                              : change.new_value}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    Sin cambios registrados
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
