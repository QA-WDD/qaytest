"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Member, Project, TestCase } from "./types";

export default function useNewBugLogic() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [stepsToReproduce, setStepsToReproduce] = useState("");
    const [expectedBehavior, setExpectedBehavior] = useState("");
    const [actualBehavior, setActualBehavior] = useState("");
    const [priority, setPriority] = useState("medium");
    const [severity, setSeverity] = useState("minor");
    const [assignedTo, setAssignedTo] = useState("unassigned");
    const [testCaseId, setTestCaseId] = useState("");
    const [bugNumber, setBugNumber] = useState<number | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // lists + selection
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProject, setSelectedProject] = useState("");
    const [projectMembers, setProjectMembers] = useState<Member[]>([]);
    const [testCases, setTestCases] = useState<TestCase[]>([]);
    const [developers, setDevelopers] = useState<{ id: string; full_name: string }[]>([]);
    const [developer, setDeveloper] = useState("none");

    const router = useRouter();
    const searchParams = useSearchParams();
    const projectFromUrl = searchParams.get("project");
    const testCaseFromUrl = searchParams.get("testCase");

    // Load user's projects
    useEffect(() => {
        const loadData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Establecemos QA automáticamente
            setAssignedTo(user.id);

            // Traer proyectos del usuario
            const { data: userProjects, error: userProjectsError } = await supabase
                .from("project_members")
                .select("projects ( id, name )")
                .eq("user_id", user.id);

            if (userProjectsError) {
                console.error("Error cargando proyectos:", userProjectsError);
                return;
            }

            const projectsList: Project[] = (userProjects ?? []).flatMap((up: any) =>
                up?.projects ? [{ id: String(up.projects.id), name: String(up.projects.name) }] : []
            );

            setProjects(projectsList);

            const preselected =
                (projectFromUrl && projectsList.find((p) => p.id === projectFromUrl)?.id) ||
                projectsList[0]?.id ||
                "";

            setSelectedProject(preselected);
            if (testCaseFromUrl) setTestCaseId(testCaseFromUrl);
        };

        loadData();
    }, [projectFromUrl, testCaseFromUrl]);

    // Load members y test cases
    useEffect(() => {
        if (!selectedProject) {
            setProjectMembers([]);
            setTestCases([]);
            return;
        }

        const loadProjectData = async () => {
            const supabase = createClient();

            // miembros
            const { data: members, error: membersError } = await supabase
                .from("project_members")
                .select("users ( id, full_name, email )")
                .eq("project_id", selectedProject);

            if (membersError) {
                console.error("Error cargando miembros:", membersError);
            }

            const membersList: Member[] = (members ?? []).flatMap((m: any) =>
                m?.users
                    ? [
                        {
                            id: String(m.users.id),
                            full_name: String(m.users.full_name),
                            email: m.users.email ? String(m.users.email) : undefined,
                        },
                    ]
                    : []
            );
            setProjectMembers(membersList);

            // test cases
            const { data: cases, error: casesError } = await supabase
                .from("test_cases")
                .select("id, title")
                .eq("project_id", selectedProject);

            if (casesError) {
                console.error("Error cargando test cases:", casesError);
            }

            const testCasesList: TestCase[] = (cases ?? []).map((c: any) => ({
                id: String(c.id),
                title: String(c.title),
            }));
            setTestCases(testCasesList);
        };

        loadProjectData();
    }, [selectedProject]);

    useEffect(() => {
        if (!selectedProject) {
            setDevelopers([]);
            return;
        }

        const loadProjectDevelopers = async () => {
            const supabase = createClient();
            const { data: devs, error: devsError } = await supabase
                .from("project_members")
                .select("users ( id, full_name )")
                .eq("project_id", selectedProject)
                .eq("role", "developer");

            if (devsError) {
                console.error("Error cargando developers:", devsError);
            }

            const devList = (devs ?? []).flatMap((d: any) =>
                d?.users ? [{ id: String(d.users.id), full_name: String(d.users.full_name) }] : []
            );

            setDevelopers(devList);
        };

        loadProjectDevelopers();
    }, [selectedProject]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Usuario no autenticado");
            if (!selectedProject) throw new Error("Debe seleccionar un proyecto");
            if (!bugNumber) throw new Error("Debe ingresar un número de bug");

            const test_case_value = testCaseId === "none" || testCaseId === "" ? null : testCaseId;
            const assigned_value = assignedTo === "unassigned" ? null : assignedTo;
            const developer_value = developer === "none" ? null : developer;

            const { data: bug, error: bugError } = await supabase
                .from("bugs")
                .insert({
                    project_id: selectedProject,
                    bug_number: bugNumber,
                    test_case_id: test_case_value,
                    title,
                    description,
                    steps_to_reproduce: stepsToReproduce,
                    expected_behavior: expectedBehavior,
                    actual_behavior: actualBehavior,
                    priority,
                    severity,
                    reported_by: user.id,
                    assigned_to: assigned_value,
                    developer_id: developer_value,
                })
                .select()
                .single();

            if (bugError) throw bugError;
            router.push(`/bugs/${bug.id}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Error al crear el bug");
        } finally {
            setIsLoading(false);
        }
    };

    return {
        title, setTitle,
        description, setDescription,
        stepsToReproduce, setStepsToReproduce,
        expectedBehavior, setExpectedBehavior,
        actualBehavior, setActualBehavior,
        priority, setPriority,
        severity, setSeverity,
        assignedTo, setAssignedTo,
        developer, setDeveloper,
        testCaseId, setTestCaseId,
        bugNumber, setBugNumber,
        error, isLoading,
        projects, selectedProject, setSelectedProject,
        projectMembers, testCases, developers,
        handleSubmit,
    };
}
