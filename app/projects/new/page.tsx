"use client";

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
import Link from "next/link";
import { useNewProject } from "./useNewProject";

export default function NewProjectPage() {
  const {
    name,
    description,
    status,
    error,
    isLoading,
    userRole,
    forbidden,
    setName,
    setDescription,
    setStatus,
    handleSubmit,
  } = useNewProject();

  if (forbidden) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-card-foreground">
                Crear Proyecto
              </h1>
              <p className="text-sm text-muted-foreground">
                No tienes permisos para crear proyectos
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              className="border-border bg-transparent"
            >
              <Link href="/projects">Volver</Link>
            </Button>
          </div>
        </header>
        <main className="container mx-auto px-4 py-16 max-w-2xl">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">
                Acceso restringido
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Debes ser administrador o líder para crear proyectos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/projects">Ir a Proyectos</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (userRole === null) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-card-foreground">
              Crear Proyecto
            </h1>
            <p className="text-sm text-muted-foreground">
              Crea un nuevo proyecto de testing
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-border bg-transparent"
          >
            <Link href="/projects">Cancelar</Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">
              Información del Proyecto
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Completa los datos para crear un nuevo proyecto
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-card-foreground">
                  Nombre del Proyecto *
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Ej: Sistema de Facturación v2.0"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-input border-border text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-card-foreground">
                  Descripción
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe el proyecto y sus objetivos..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-input border-border text-foreground min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-card-foreground">
                  Estado Inicial
                </Label>
                <Select
                  value={status}
                  onValueChange={(value) =>
                    setStatus(value as "active" | "inactive")
                  }
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Activo</SelectItem>
                    <SelectItem value="inactive">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={isLoading}
                >
                  {isLoading ? "Creando..." : "Crear Proyecto"}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="flex-1 border-border bg-transparent"
                >
                  <Link href="/projects">Cancelar</Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
