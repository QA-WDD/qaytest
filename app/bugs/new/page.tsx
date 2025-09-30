"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useNewBugLogic from "./useNewBugLogic";
import { PageHeader } from "@/components/ui/pageHeader";

export default function NewBugPage() {
  const {
    title,
    setTitle,
    description,
    setDescription,
    stepsToReproduce,
    setStepsToReproduce,
    expectedBehavior,
    setExpectedBehavior,
    actualBehavior,
    setActualBehavior,
    priority,
    setPriority,
    severity,
    setSeverity,
    assignedTo,
    setAssignedTo, // QA
    developer,
    setDeveloper, // Desarrollador
    testCaseId,
    setTestCaseId,
    bugNumber,
    setBugNumber,
    error,
    isLoading,
    projects,
    selectedProject,
    setSelectedProject,
    projectMembers,
    testCases,
    developers,
    handleSubmit,
  } = useNewBugLogic();

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Reportar Bug"
        description="Crea un nuevo reporte de bug"
        cancelHref={`/bugs${
          selectedProject ? `?project=${selectedProject}` : ""
        }`}
        cancelLabel="Cancelar"
      />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">
              Información del Bug
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Completa los datos para reportar un nuevo bug
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Proyecto - Caso de prueba - Número de bug */}
              <div className="grid gap-6 grid-cols-3">
                {/* Proyecto */}
                <div className="space-y-2">
                  <Label htmlFor="project" className="text-card-foreground">
                    Proyecto *
                  </Label>
                  <Select
                    value={selectedProject}
                    onValueChange={setSelectedProject}
                  >
                    <SelectTrigger className="bg-input border-border text-foreground">
                      <SelectValue placeholder="Selecciona un proyecto" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Caso de prueba */}
                <div className="space-y-2">
                  <Label htmlFor="testCase" className="text-card-foreground">
                    Caso de Prueba (Opcional)
                  </Label>
                  <Select value={testCaseId} onValueChange={setTestCaseId}>
                    <SelectTrigger className="bg-input border-border text-foreground">
                      <SelectValue placeholder="Selecciona un caso de prueba" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Ninguno</SelectItem>
                      {testCases.map((tc) => (
                        <SelectItem key={tc.id} value={tc.id}>
                          {tc.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Número de bug editable */}
                <div className="space-y-2">
                  <Label htmlFor="bugNumber" className="text-card-foreground">
                    Número de Bug *
                  </Label>
                  <Input
                    id="bugNumber"
                    type="number"
                    placeholder="Ingresa el número de bug"
                    value={bugNumber ?? ""}
                    onChange={(e) => setBugNumber(Number(e.target.value))}
                    className="bg-input border-border text-foreground"
                    required
                  />
                </div>
              </div>

              {/* Título */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-card-foreground">
                  Título *
                </Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="Ej: Error al iniciar sesión con credenciales válidas"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-input border-border text-foreground"
                  required
                />
              </div>

              {/* Descripción */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-card-foreground">
                  Descripción *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe el problema encontrado..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-input border-border text-foreground min-h-[100px]"
                  required
                />
              </div>

              {/* Prioridad - Severidad - QA */}
              <div className="grid gap-6 grid-cols-3">
                {/* Prioridad */}
                <div className="space-y-2">
                  <Label htmlFor="priority" className="text-card-foreground">
                    Prioridad
                  </Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger className="bg-input border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="critical">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Severidad */}
                <div className="space-y-2">
                  <Label htmlFor="severity" className="text-card-foreground">
                    Severidad
                  </Label>
                  <Select value={severity} onValueChange={setSeverity}>
                    <SelectTrigger className="bg-input border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minor">Menor</SelectItem>
                      <SelectItem value="major">Mayor</SelectItem>
                      <SelectItem value="critical">Crítica</SelectItem>
                      <SelectItem value="blocker">Bloqueante</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* QA */}
                <div className="space-y-2">
                  <Label htmlFor="assignedTo" className="text-card-foreground">
                    QA
                  </Label>
                  <Input
                    value={
                      projectMembers.find((m) => m.id === assignedTo)
                        ?.full_name ?? "Usuario logueado"
                    }
                    readOnly
                    className="bg-muted text-foreground"
                  />
                </div>
              </div>

              {/* Desarrollador */}

              {/* Desarrollador */}
              <div className="space-y-2">
                <Label htmlFor="developer" className="text-card-foreground">
                  Desarrollador
                </Label>
                <Select value={developer} onValueChange={setDeveloper}>
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Selecciona un desarrollador" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin asignar</SelectItem>
                    {developers.length > 0 ? (
                      developers.map((dev) => (
                        <SelectItem key={dev.id} value={dev.id}>
                          {dev.full_name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem key="no-devs" value="no-devs" disabled>
                        No hay desarrolladores en este proyecto
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Pasos para reproducir */}
              <div className="space-y-2">
                <Label
                  htmlFor="stepsToReproduce"
                  className="text-card-foreground"
                >
                  Pasos para Reproducir
                </Label>
                <Textarea
                  id="stepsToReproduce"
                  placeholder={
                    "1. Ir a la página de login\n2. Ingresar email válido\n3. Ingresar contraseña válida\n4. Hacer clic en 'Iniciar Sesión'"
                  }
                  value={stepsToReproduce}
                  onChange={(e) => setStepsToReproduce(e.target.value)}
                  className="bg-input border-border text-foreground min-h-[100px]"
                />
              </div>

              {/* Comportamiento esperado y actual */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="expectedBehavior"
                    className="text-card-foreground"
                  >
                    Comportamiento Esperado
                  </Label>
                  <Textarea
                    id="expectedBehavior"
                    placeholder="El usuario debería ser redirigido al dashboard..."
                    value={expectedBehavior}
                    onChange={(e) => setExpectedBehavior(e.target.value)}
                    className="bg-input border-border text-foreground min-h-[80px]"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="actualBehavior"
                    className="text-card-foreground"
                  >
                    Comportamiento Actual
                  </Label>
                  <Textarea
                    id="actualBehavior"
                    placeholder="Se muestra un mensaje de error..."
                    value={actualBehavior}
                    onChange={(e) => setActualBehavior(e.target.value)}
                    className="bg-input border-border text-foreground min-h-[80px]"
                  />
                </div>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              {/* Botones */}
              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={isLoading}
                >
                  {isLoading ? "Creando..." : "Reportar Bug"}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="flex-1 border-border bg-transparent"
                >
                  <Link
                    href={`/bugs${
                      selectedProject ? `?project=${selectedProject}` : ""
                    }`}
                  >
                    Cancelar
                  </Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
