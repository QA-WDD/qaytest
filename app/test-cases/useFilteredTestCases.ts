"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

const supabase = createClient();

interface FiltersProps {
    projectId?: string;
    status?: string;
    month?: string;
    sprint?: string;
    search?: string;
}

export default function useFilteredTestCases(filters: FiltersProps) {
    const [testCases, setTestCases] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);

            try {
                let query = supabase
                    .from("test_cases")
                    .select(
                        `*, 
             users!test_cases_created_by_fkey(full_name), 
             month, 
             sprint`
                    )
                    .order("created_at", { ascending: false });

                if (filters.projectId) {
                    query = query.eq("project_id", filters.projectId);
                }

                if (filters.status && filters.status !== "all") {
                    query = query.eq("status", filters.status);
                }

                if (filters.month && filters.month !== "all") {
                    query = query.eq("month", filters.month);
                }

                if (filters.sprint && filters.sprint !== "all") {
                    query = query.eq("sprint", filters.sprint);
                }

                if (filters.search && filters.search.trim() !== "") {
                    const searchValue = filters.search.trim();
                    query = query.or(
                        `title.ilike.%${searchValue}%,case_number.ilike.%${searchValue}%`
                    );
                }

                const { data, error } = await query;

                if (error) {
                    console.error("❌ Error al consultar Supabase:", error.message);
                } else {
                    setTestCases(data || []);
                }
            } catch (err) {
                console.error("⚠️ Error inesperado:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [
        filters.projectId,
        filters.status,
        filters.month,
        filters.sprint,
        filters.search,
    ]);

    return { testCases, isLoading };
}
