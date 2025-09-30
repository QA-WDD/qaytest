/* "use client";
 */

import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Step } from "./types";

export function useExecuteTestCase(params: Promise<{ id: string }>) {
    const [testCase, setTestCase] = useState<any>(null);
    const [status, setStatus] = useState("not_executed");
    const [actualResult, setActualResult] = useState("");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [testCaseId, setTestCaseId] = useState<string>("");
    const [steps, setSteps] = useState<Step[]>([]);

    const router = useRouter();

    // Obtener params
    useEffect(() => {
        const getParams = async () => {
            const resolvedParams = await params;
            setTestCaseId(resolvedParams.id);
        };
        getParams();
    }, [params]);

    // Cargar test case
    useEffect(() => {
        if (!testCaseId) return;

        const loadTestCase = async () => {
            const supabase = createClient();

            const { data, error } = await supabase
                .from("test_cases")
                .select(
                    `*,
           projects (
             id,
             name
           )`
                )
                .eq("id", testCaseId)
                .single();

            if (error || !data) {
                router.push("/test-cases");
                return;
            }

            setTestCase(data);

            try {
                const parsedSteps: Step[] = JSON.parse(data.steps || "[]");
                setSteps(parsedSteps);
            } catch {
                setSteps([]);
            }
        };

        loadTestCase();
    }, [testCaseId, router]);

    // Handlers
    const handleToggleStep = (index: number) => {
        const updatedSteps = [...steps];
        updatedSteps[index] = {
            ...updatedSteps[index],
            completed: !updatedSteps[index].completed,
        };
        setSteps(updatedSteps);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const supabase = createClient();
        setIsLoading(true);
        setError(null);

        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) throw new Error("Usuario no autenticado");

            // Insert ejecución
            const { error: executionError } = await supabase
                .from("test_executions")
                .insert({
                    test_case_id: testCaseId,
                    executed_by: user.id,
                    status,
                    actual_result: actualResult,
                    notes,
                    steps_status: steps,
                });

            if (executionError) throw executionError;

            // Actualizar estado del test case
            if (status === "passed") {
                await supabase.from("test_cases").update({ status: "closed" }).eq("id", testCaseId);
            } else if (status === "failed") {
                await supabase.from("test_cases").update({ status: "active" }).eq("id", testCaseId);
            }

            router.push(`/test-cases/${testCaseId}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Error al registrar la ejecución");
        } finally {
            setIsLoading(false);
        }
    };

    // Porcentaje completado
    const completionPercentage = useMemo(() => {
        if (steps.length === 0) return 0;
        const completedSteps = steps.filter((s) => s.completed).length;
        return Math.round((completedSteps / steps.length) * 100);
    }, [steps]);

    return {
        testCase,
        testCaseId,
        status,
        setStatus,
        actualResult,
        setActualResult,
        notes,
        setNotes,
        error,
        isLoading,
        steps,
        handleToggleStep,
        handleSubmit,
        completionPercentage,
    };
}
