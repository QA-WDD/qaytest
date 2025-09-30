"use client";

import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import { useCallback } from "react";

interface ProjectReport {
    name: string;
    total_bugs: number;
    open_bugs: number;
    resolved_bugs: number;
    total_test_cases: number;
    active_test_cases: number;
    closed_test_cases: number;
}

export function useExportReport() {
    // 🔹 Exportar a Excel
    const exportToExcel = useCallback(
        (projects: ProjectReport[], selectedProject: string) => {
            const worksheetData = projects.map((project) => {
                const successRate =
                    project.total_bugs + project.total_test_cases > 0
                        ? Math.round(
                            ((project.resolved_bugs + project.closed_test_cases) /
                                (project.total_bugs + project.total_test_cases)) *
                            100
                        )
                        : 0;

                return {
                    Proyecto: project.name,
                    "Total Bugs": project.total_bugs,
                    "Bugs Abiertos": project.open_bugs,
                    "Bugs Cerrados": project.resolved_bugs,
                    "Casos de Prueba": project.total_test_cases,
                    "Casos Activos": project.active_test_cases,
                    "Casos Cerrados": project.closed_test_cases,
                    "Tasa de Éxito (%)": successRate,
                };
            });

            const worksheet = XLSX.utils.json_to_sheet(worksheetData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte");

            const excelBuffer = XLSX.write(workbook, {
                bookType: "xlsx",
                type: "array",
            });

            const blob = new Blob([excelBuffer], {
                type: "application/octet-stream",
            });

            saveAs(
                blob,
                `reporte-${selectedProject}-${new Date()
                    .toISOString()
                    .split("T")[0]}.xlsx`
            );
        },
        []
    );



    return { exportToExcel };
}
