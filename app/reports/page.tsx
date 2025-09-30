"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bug, TestTube, Users, TrendingUp, Download } from "lucide-react";
import { useReports } from "./useReports";
import { PageHeader } from "@/components/ui/pageHeader";
import { useExportReport } from "./useExportReport";

export default function ReportsPage() {
  const {
    projects,
    selectedProject,
    setSelectedProject,
    bugTrends,
    loading,
    aggregatedStats,
  } = useReports();
  const { exportToExcel } = useExportReport();

  return (
    <div className="min-h-screen bg-background">
      {/* Encabezado */}
      <PageHeader
        title="Reportes y Métricas"
        description="Análisis detallado del rendimiento de pruebas y bugs"
        cancelHref="/dashboard"
        cancelLabel="Dashboard"
      />

      <main className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
        {/* Filtros y Exportación */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Seleccionar proyecto" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los proyectos</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={() => exportToExcel(projects, selectedProject)}
            variant="outline"
            className="flex items-center gap-2 bg-transparent"
          >
            <Download className="h-4 w-4" />
            Exportar Reporte
          </Button>
        </div>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {/* Total de Bugs */}
          <Card className="border-l-4 border-l-yellow-500">
            <CardHeader className="flex justify-between items-center pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Bugs
              </CardTitle>
              <Bug className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {aggregatedStats.total_bugs}
              </div>
              <p className="text-xs text-muted-foreground">
                {aggregatedStats.open_bugs} abiertos,{" "}
                {aggregatedStats.resolved_bugs} resueltos
              </p>
            </CardContent>
          </Card>

          {/* Casos de Prueba */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex justify-between items-center pb-2">
              <CardTitle className="text-sm font-medium">
                Casos de Prueba
              </CardTitle>
              <TestTube className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {aggregatedStats.total_test_cases}
              </div>
              <p className="text-xs text-muted-foreground">
                Total de casos creados
              </p>
            </CardContent>
          </Card>

          {/* Tasa de Éxito */}
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex justify-between items-center pb-2">
              <CardTitle className="text-sm font-medium">
                Tasa de Éxito
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {aggregatedStats.total_bugs + aggregatedStats.total_test_cases >
                0
                  ? Math.round(
                      ((aggregatedStats.resolved_bugs +
                        aggregatedStats.closed_test_cases) /
                        (aggregatedStats.total_bugs +
                          aggregatedStats.total_test_cases)) *
                        100
                    )
                  : 0}
                %
              </div>
              <p className="text-xs text-muted-foreground">
                De bugs y casos cerrados
              </p>
            </CardContent>
          </Card>

          {/* Proyectos Activos */}
          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="flex justify-between items-center pb-2">
              <CardTitle className="text-sm font-medium">
                Proyectos Activos
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{projects.length}</div>
              <p className="text-xs text-muted-foreground">En seguimiento</p>
            </CardContent>
          </Card>
        </div>

        {/* Divisor visual */}
        <hr className="border-t border-border my-6" />

        {/* Tabla de proyectos */}
        <Card>
          <CardHeader>
            <CardTitle>Desglose por Proyecto</CardTitle>
            <CardDescription>
              Métricas detalladas de cada proyecto
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-muted/20">
                    <th className="p-3 font-medium">Proyecto</th>
                    <th className="p-3 font-medium">Total Bugs</th>
                    <th className="p-3 font-medium">Bugs Abiertos</th>
                    <th className="p-3 font-medium">Bugs Cerrados</th>
                    <th className="p-3 font-medium">Casos de Prueba</th>
                    <th className="p-3 font-medium">Casos Activos</th>
                    <th className="p-3 font-medium">Casos Cerrados</th>
                    <th className="p-3 font-medium">Tasa de Éxito</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {projects.map((project) => {
                    const projectSuccessRate =
                      project.total_bugs + project.total_test_cases > 0
                        ? Math.round(
                            ((project.resolved_bugs +
                              project.closed_test_cases) /
                              (project.total_bugs + project.total_test_cases)) *
                              100
                          )
                        : 0;
                    return (
                      <tr key={project.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium">{project.name}</td>
                        <td className="p-3">
                          <Badge variant="outline">{project.total_bugs}</Badge>
                        </td>
                        <td className="p-3">
                          <Badge
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              project.open_bugs > 0
                                ? "bg-red-100 text-red-700 border border-red-300"
                                : "bg-green-100 text-green-700 border border-green-300"
                            }`}
                          >
                            {project.open_bugs > 0
                              ? `${project.open_bugs} abiertos`
                              : "Sin bugs"}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              project.resolved_bugs > 0
                                ? "bg-green-100 text-green-700 border border-green-300"
                                : "bg-gray-100 text-gray-500 border border-gray-300"
                            }`}
                          >
                            {project.resolved_bugs} cerrados
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline">
                            {project.total_test_cases}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline">
                            {project.active_test_cases}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline">
                            {project.closed_test_cases}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={
                              projectSuccessRate >= 80
                                ? "default"
                                : projectSuccessRate >= 60
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {projectSuccessRate}%
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
