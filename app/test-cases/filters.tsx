"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Project } from "./type";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface FiltersProps {
  projects: Project[];
  selectedProjectId?: string;
  filterStatus?: string;
  month?: string;
  sprint?: string;
  search?: string;
}

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const SPRINTS = ["S1", "S2"];

export default function Filters({
  projects,
  selectedProjectId,
  filterStatus,
  month,
  sprint,
  search,
}: FiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 👇 Estado local para el input
  const [localSearch, setLocalSearch] = useState(search || "");

  // 👇 Debounce: actualiza la URL solo después de 500ms sin escribir
  useEffect(() => {
    const delay = setTimeout(() => {
      updateFilters({ search: localSearch });
    }, 500);

    return () => clearTimeout(delay);
  }, [localSearch]);

  const updateFilters = (newValues: Partial<FiltersProps>) => {
    const params = new URLSearchParams(searchParams.toString());

    if (newValues.selectedProjectId !== undefined)
      params.set("project", newValues.selectedProjectId || "");
    if (newValues.filterStatus !== undefined)
      params.set("status", newValues.filterStatus || "");
    if (newValues.month !== undefined)
      params.set("month", newValues.month || "");
    if (newValues.sprint !== undefined)
      params.set("sprint", newValues.sprint || "");
    if (newValues.search !== undefined)
      params.set("search", newValues.search || "");

    router.push(`/test-cases?${params.toString()}`);
  };

  return (
    <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      {/* 🔎 Buscar */}
      <div>
        <Label className="block text-sm font-medium text-card-foreground mb-1">
          Buscar TestCase:
        </Label>
        <Input
          type="text"
          placeholder="Nombre o número..."
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Proyecto */}
      <div>
        <Label className="block text-sm font-medium text-card-foreground mb-1">
          Proyecto:
        </Label>
        <Select
          value={selectedProjectId || "all"}
          onValueChange={(value) =>
            updateFilters({ selectedProjectId: value === "all" ? "" : value })
          }
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Selecciona un proyecto" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Estado */}
      <div>
        <Label className="block text-sm font-medium text-card-foreground mb-1">
          Filtrar por estado:
        </Label>
        <Select
          value={filterStatus || "all"}
          onValueChange={(value) =>
            updateFilters({ filterStatus: value === "all" ? "" : value })
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Selecciona estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Activos</SelectItem>
            <SelectItem value="closed">Cerrados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Mes */}
      <div>
        <Label className="block text-sm font-medium text-card-foreground mb-1">
          Mes:
        </Label>
        <Select
          value={month || "all"}
          onValueChange={(value) =>
            updateFilters({ month: value === "all" ? "" : value })
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {MONTHS.map((m) => (
              <SelectItem key={m} value={m}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sprint */}
      <div>
        <Label className="block text-sm font-medium text-card-foreground mb-1">
          Sprint:
        </Label>
        <Select
          value={sprint || "all"}
          onValueChange={(value) =>
            updateFilters({ sprint: value === "all" ? "" : value })
          }
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {SPRINTS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
