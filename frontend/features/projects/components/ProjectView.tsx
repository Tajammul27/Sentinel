"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

import api from "@/lib/axios";
import styles from "./ProjectsView.module.css";

interface Project {
    id: number;
    name: string;
    description: string | null;
    owner_id: number;
    created_at: string;
}

interface GeneratedKey {
    id: number;
    key: string;
}

export default function ProjectsView() {
    const router = useRouter();

    const [projects, setProjects] = useState<Project[]>([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [generatingKey, setGeneratingKey] = useState<number | null>(null);
    const [revokingKey, setRevokingKey] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [showModal, setShowModal] = useState(false);

    const [generatedKeys, setGeneratedKeys] = useState<
        Record<number, GeneratedKey>
    >({});
    const [copiedProject, setCopiedProject] = useState<number | null>(null);

    async function fetchProjects() {
        const token = localStorage.getItem("access_token");

        try {
            const response = await api.get("/projects/", {
                headers: { Authorization: `Bearer ${token}` },
            });

            setProjects(response.data);
        } catch {
            setError("Failed to load projects.");
        } finally {
            setLoading(false);
        }
    }

    async function createProject(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setCreating(true);

        const token = localStorage.getItem("access_token");

        try {
            const response = await api.post(
                "/projects/",
                { name, description: description || null },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setProjects((previous) => [...previous, response.data]);

            setName("");
            setDescription("");
            setShowModal(false);
        } catch {
            setError("Failed to create project. Please try again.");
        } finally {
            setCreating(false);
        }
    }

    async function generateApiKey(projectId: number) {
        setError("");
        setGeneratingKey(projectId);

        const token = localStorage.getItem("access_token");

        try {
            const response = await api.post(
                `/projects/${projectId}/keys`,
                { name: "Production" },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setGeneratedKeys((previous) => ({
                ...previous,
                [projectId]: {
                    id: response.data.id,
                    key: response.data.key,
                },
            }));
        } catch {
            setError("Failed to generate API key.");
        } finally {
            setGeneratingKey(null);
        }
    }

    async function copyApiKey(projectId: number) {
        try {
            await navigator.clipboard.writeText(
                generatedKeys[projectId].key
            );

            setCopiedProject(projectId);

            setTimeout(() => {
                setCopiedProject(null);
            }, 2000);
        } catch {
            setError("Unable to copy API key.");
        }
    }

    async function revokeApiKey(projectId: number) {
        const apiKey = generatedKeys[projectId];

        if (!apiKey) return;

        const confirmed = window.confirm(
            "Are you sure you want to revoke this API key? Applications using it will no longer be able to send telemetry."
        );

        if (!confirmed) return;

        setError("");
        setRevokingKey(projectId);

        const token = localStorage.getItem("access_token");

        try {
            await api.patch(
                `/projects/${projectId}/keys/${apiKey.id}/revoke`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setGeneratedKeys((previous) => {
                const updated = { ...previous };
                delete updated[projectId];
                return updated;
            });

            setCopiedProject(null);
        } catch {
            setError("Failed to revoke API key.");
        } finally {
            setRevokingKey(null);
        }
    }

    useEffect(() => {
        if (!localStorage.getItem("access_token")) {
            router.push("/login");
            return;
        }

        fetchProjects();
    }, [router]);

    return (
        <main className={styles.container}>

            {/* Header */}

            <header className={styles.header}>
                <div>
                    <p className={styles.eyebrow}>WORKSPACE</p>
                    <h1 className={styles.title}>Projects</h1>
                    <p className={styles.subtitle}>
                        Manage and monitor the applications connected to Sentinel.
                    </p>
                </div>

                <button
                    className={styles.primaryButton}
                    onClick={() => setShowModal(true)}
                >
                    + Create Project
                </button>
            </header>

            {/* Summary */}

            <section className={styles.summary}>
                <div className={styles.summaryCard}>
                    <span>Total Projects</span>
                    <strong>{projects.length}</strong>
                    <small>Applications in your workspace</small>
                </div>

                <div className={styles.summaryCard}>
                    <span>Monitoring Platform</span>
                    <strong className={styles.activeStatus}>Active</strong>
                    <small>Sentinel workspace</small>
                </div>
            </section>

            {/* Error */}

            {error && (
                <div className={styles.error}>
                    {error}
                    <button onClick={() => setError("")}>Dismiss</button>
                </div>
            )}

            {/* Project List */}

            <section className={styles.projectsSection}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>Your Applications</h2>
                        <p>All applications registered in your workspace.</p>
                    </div>

                    <span className={styles.projectCount}>
                        {projects.length} PROJECTS
                    </span>
                </div>

                {loading ? (
                    <div className={styles.emptyState}>
                        Loading your projects...
                    </div>
                ) : projects.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>+</div>
                        <h3>No projects yet</h3>
                        <p>
                            Create your first project to start monitoring
                            application logs, metrics and traces.
                        </p>

                        <button
                            className={styles.primaryButton}
                            onClick={() => setShowModal(true)}
                        >
                            Create your first project
                        </button>
                    </div>
                ) : (
                    <div className={styles.grid}>
                        {projects.map((project) => (
                            <article
                                key={project.id}
                                className={styles.card}
                            >
                                <div className={styles.cardHeader}>
                                    <div className={styles.projectIcon}>S</div>
                                    <span className={styles.statusBadge}>
                                        ● Registered
                                    </span>
                                </div>

                                <h3 className={styles.projectName}>
                                    {project.name}
                                </h3>

                                <p className={styles.description}>
                                    {project.description ||
                                        "No description provided."}
                                </p>

                                <div className={styles.projectMeta}>
                                    <span>PROJECT ID</span>
                                    <span>#{project.id}</span>
                                </div>

                                <div className={styles.actions}>
                                    <button
                                        onClick={() =>
                                            router.push(`/projects/${project.id}/logs`)
                                        }
                                    >
                                        Logs
                                    </button>

                                    <button
                                        onClick={() =>
                                            router.push(`/projects/${project.id}/metrics`)
                                        }
                                    >
                                        Metrics
                                    </button>

                                    <button
                                        onClick={() =>
                                            router.push(`/projects/${project.id}/traces`)
                                        }
                                    >
                                        Traces
                                    </button>

                                    <button
                                        onClick={() =>
                                            router.push(`/projects/${project.id}/alerts`)
                                        }
                                    >
                                        Alerts
                                    </button>

                                    <button
                                        onClick={() =>
                                            router.push(`/projects/${project.id}/incidents`)
                                        }
                                    >
                                        Incidents
                                    </button>
                                </div>

                                <div className={styles.keySection}>
                                    {generatedKeys[project.id] ? (
                                        <>
                                            <p className={styles.keyLabel}>
                                                NEW API KEY
                                            </p>

                                            <code className={styles.apiKey}>
                                                {generatedKeys[project.id].key}
                                            </code>

                                            <button
                                                className={styles.copyButton}
                                                onClick={() =>
                                                    copyApiKey(project.id)
                                                }
                                            >
                                                {copiedProject === project.id
                                                    ? "Copied!"
                                                    : "Copy API Key"}
                                            </button>

                                            <button
                                                className={styles.generateButton}
                                                onClick={() =>
                                                    revokeApiKey(project.id)
                                                }
                                                disabled={revokingKey === project.id}
                                            >
                                                {revokingKey === project.id
                                                    ? "Revoking..."
                                                    : "Revoke API Key"}
                                            </button>

                                            <p className={styles.keyWarning}>
                                                Save this key securely. It is only
                                                displayed here after generation.
                                            </p>
                                        </>
                                    ) : (
                                        <button
                                            className={styles.generateButton}
                                            onClick={() =>
                                                generateApiKey(project.id)
                                            }
                                            disabled={generatingKey === project.id}
                                        >
                                            {generatingKey === project.id
                                                ? "Generating..."
                                                : "Generate API Key →"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* Create Project Modal */}

            {showModal && (
                <div
                    className={styles.modalOverlay}
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowModal(false);
                        }
                    }}
                >
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <div>
                                <p className={styles.eyebrow}>NEW APPLICATION</p>
                                <h2>Create a project</h2>
                                <p>
                                    Add an application to your Sentinel workspace.
                                </p>
                            </div>

                            <button
                                className={styles.closeButton}
                                onClick={() => setShowModal(false)}
                                aria-label="Close modal"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={createProject}
                            className={styles.form}
                        >
                            <label htmlFor="projectName">
                                Project name
                            </label>

                            <input
                                id="projectName"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Payment Service"
                                required
                                maxLength={100}
                                autoFocus
                            />

                            <label htmlFor="projectDescription">
                                Description
                                <span>OPTIONAL</span>
                            </label>

                            <textarea
                                id="projectDescription"
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                placeholder="What does this application do?"
                                maxLength={500}
                            />

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className={styles.primaryButton}
                                    disabled={creating}
                                >
                                    {creating
                                        ? "Creating..."
                                        : "Create Project"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}