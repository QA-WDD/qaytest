"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function useNewProject() {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<"active" | "inactive">("active");

    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [forbidden, setForbidden] = useState(false);

    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
    const [developers, setDevelopers] = useState<{ id: string; full_name: string }[]>([]);

    const router = useRouter();
    const supabase = createClient();

    // 🔹 Cargar rol y permisos del usuario
    useEffect(() => {
        const checkUserRole = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/auth/login");
                return;
            }

            let { data: userProfile } = await supabase
                .from("users")
                .select("role")
                .eq("id", user.id)
                .single();

            if (!userProfile) {
                const meta = user.user_metadata || {};
                const fullName = meta.full_name || user.email;
                const rawRoleInput = (meta.role || meta.Role || meta.ROLE || "") as string;
                const normalizedInput = rawRoleInput.trim().toLowerCase();

                const role =
                    ["admin", "padmin", "superadmin", "owner", "administrator"].includes(normalizedInput)
                        ? "admin"
                        : ["lead", "leader", "manager", "pm"].includes(normalizedInput)
                            ? "lead"
                            : "tester";

                await supabase.from("users").upsert(
                    { id: user.id, email: user.email, full_name: fullName, role },
                    { onConflict: "id" }
                );

                const { data: createdProfile } = await supabase
                    .from("users")
                    .select("role")
                    .eq("id", user.id)
                    .single();

                userProfile = createdProfile as typeof userProfile;
            }

            const effectiveRole = (userProfile?.role as string | undefined)?.toLowerCase();
            if (effectiveRole !== "admin" && effectiveRole !== "lead") {
                setForbidden(true);
                return;
            }

            setUserRole(effectiveRole || null);
        };

        checkUserRole();
    }, [router, supabase]);

    // 🔹 Cargar todos los developers
    useEffect(() => {
        const loadDevelopers = async () => {
            const { data, error } = await supabase
                .from("developers")
                .select("id, full_name");

            if (error) console.error("Error cargando desarrolladores:", error);
            else setDevelopers(data || []);
        };

        loadDevelopers();
    }, []);

    // 🔹 Crear proyecto y asignar miembros
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Usuario no autenticado");

            // Crear proyecto
            const { data: project, error: projectError } = await supabase
                .from("projects")
                .insert({
                    name,
                    description,
                    status,
                    created_by: user.id, // El creador siempre es admin
                })
                .select()
                .single();

            if (projectError) throw projectError;

            // Agregar miembros seleccionados como devs
            if (selectedMembers.length > 0) {
                const { error: membersError } = await supabase
                    .from("project_developers")
                    .insert(
                        selectedMembers.map((developerId) => ({
                            project_id: project.id,
                            developer_id: developerId,
                        }))
                    );
                if (membersError) throw membersError;
            }

            router.push(`/projects/${project.id}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Error al crear el proyecto");
        } finally {
            setIsLoading(false);
        }
    };

    return {
        name,
        description,
        status,
        error,
        isLoading,
        userRole,
        forbidden,
        selectedMembers,
        developers,
        setName,
        setDescription,
        setStatus,
        setSelectedMembers,
        handleSubmit,
    };
}
