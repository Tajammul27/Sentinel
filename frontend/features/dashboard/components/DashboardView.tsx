"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/axios";
import styles from "./DashboardView.module.css";

interface Project {
    id: number;
    name: string;
    description: string | null;
    created_at: string;
}

interface TelemetryOverview {
    total_projects: number;
    total_logs: number;
    total_metrics: number;
    total_traces: number;
    error_logs: number;
    error_traces: number;
}

interface Activity {
    project_id: number;
    project_name: string;
    timestamp: string;
    level: string;
    message: string;
    service_name: string;
}

export default function DashboardView() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [overview, setOverview] = useState<TelemetryOverview | null>(null);
    const [activities, setActivities] = useState<Activity[]>([]);

    useEffect(() => {
        async function loadDashboard() {
            const token = localStorage.getItem("access_token");

            if (!token) {
                router.push("/login");
                return;
            }

            const headers = {
                Authorization: `Bearer ${token}`,
            };

            try {
                const [userResponse, projectsResponse] = await Promise.all([
                    api.get("/auth/me", { headers }),
                    api.get("/projects/", { headers }),
                ]);

                setEmail(userResponse.data.email);
                setProjects(projectsResponse.data);

                const [activityResult, overviewResult] =
                    await Promise.allSettled([
                        api.get("/ingest/activity", { headers }),
                        api.get("/ingest/overview", { headers }),
                    ]);

                if (activityResult.status === "fulfilled") {
                    setActivities(activityResult.value.data);
                } else {
                    console.error(
                        "Activity loading failed:",
                        activityResult.reason
                    );
                }

                if (overviewResult.status === "fulfilled") {
                    setOverview(overviewResult.value.data);
                } else {
                    console.error(
                        "Overview loading failed:",
                        overviewResult.reason
                    );
                    setError("Unable to load telemetry statistics.");
                }
            } catch (error) {
                console.error("Dashboard loading failed:", error);
                setError("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, [router]);

    if (loading) {
        return <main className={styles.loading}>Loading Sentinel...</main>;
    }

    return (
        <main className={styles.dashboard}>
            <aside className={styles.sidebar}>
                <Link href="/" className={styles.logo}>
                    <span className={styles.logoIcon}>S</span>
                    Sentinel
                </Link>

                <p className={styles.navLabel}>WORKSPACE</p>

                <Link href="/dashboard" className={styles.activeNav}>
                    Overview
                </Link>

                <Link href="/projects" className={styles.navItem}>
                    Projects
                </Link>

                <p className={styles.navLabel}>MONITORING</p>
                <span className={styles.navItem}>Logs</span>
                <span className={styles.navItem}>Metrics</span>
                <span className={styles.navItem}>Traces</span>

                <div className={styles.sidebarBottom}>
                    <span>Developer Observability</span>
                    <span>Sentinel v1.0</span>
                </div>
            </aside>

            <section className={styles.mainContent}>
                <header className={styles.topbar}>
                    <span>Workspace / Overview</span>
                    <span className={styles.userEmail}>{email}</span>
                </header>

                <div className={styles.content}>
                    <div className={styles.pageHeading}>
                        <div>
                            <p className={styles.eyebrow}>OVERVIEW</p>
                            <h1>Good to see you again.</h1>
                            <p>Monitor your applications from one place.</p>
                        </div>

                        <button
                            className={styles.primaryButton}
                            onClick={() => router.push("/projects")}
                        >
                            + Create Project
                        </button>
                    </div>

                    <div className={styles.statsGrid}>
                        <article className={styles.statCard}>
                            <span>Total Projects</span>
                            <strong>{projects.length}</strong>
                            <small>Applications in your workspace</small>
                        </article>

                        <article className={styles.statCard}>
                            <span>Logs</span>
                            <strong>{overview?.total_logs ?? "_"}</strong>
                            <small>{overview?.error_logs ?? 0} errors detected</small>
                        </article>

                        <article className={styles.statCard}>
                            <span>Metrics</span>
                            <strong>{overview?.total_metrics ?? "_"}</strong>
                            <small>Recorded metric data points</small>
                        </article>

                        <article className={styles.statCard}>
                            <span>Traces</span>
                            <strong>{overview?.total_traces ?? "_"}</strong>
                            <small>{overview?.error_traces ?? 0} failed spans</small>
                        </article>
                    </div>

                    {error && <p className={styles.error}>{error}</p>}

                    <section className={styles.projectsSection}>
                        <div className={styles.sectionHeading}>
                            <div>
                                <h2>Recent Activity</h2>
                                <p>Latest log events across your projects.</p>
                            </div>
                        </div>

                        {activities.length === 0 ? (
                            <div className={styles.emptyState}>
                                <h3>No recent activity</h3>
                                <p>Your latest application logs</p>
                            </div>
                        ) : (
                            <div className={styles.activityList}>
                                {activities.map((activity, index) => (
                                    <article
                                        key={`${activity.project_id}-${index}`}
                                        className={styles.activityItem}
                                    >
                                        <span
                                            className={styles.activityLevel}
                                            data-level={activity.level.toUpperCase()}
                                        >
                                            {activity.level}
                                        </span>

                                        <span className={styles.activityMessage}>
                                            {activity.message}
                                        </span>

                                        <span className={styles.activityProject}>
                                            {activity.project_name} . {activity.service_name}
                                        </span>

                                        <span className={styles.activityTime}>
                                            {new Date(activity.timestamp).toLocaleString()}
                                        </span>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className={styles.projectsSection}>
                        <div className={styles.sectionHeading}>
                            <div>
                                <h2>Your Projects</h2>
                                <p>Applications connected to Sentinel.</p>
                            </div>

                            <Link href="/projects">View all projects →</Link>
                        </div>

                        {projects.length === 0 ? (
                            <div className={styles.emptyState}>
                                <h3>No projects yet</h3>
                                <p>
                                    Create your first project to start monitoring
                                    your application.
                                </p>

                                <button
                                    className={styles.primaryButton}
                                    onClick={() => router.push("/projects")}
                                >
                                    Create your first project
                                </button>
                            </div>
                        ) : (
                            <div className={styles.projectGrid}>
                                {projects.map((project) => (
                                    <article
                                        key={project.id}
                                        className={styles.projectCard}
                                    >
                                        <div className={styles.projectIcon}>S</div>

                                        <h3>{project.name}</h3>

                                        <p>
                                            {project.description ||
                                                "No description provided."}
                                        </p>

                                        <span>
                                            Created{" "}
                                            {new Date(
                                                project.created_at
                                            ).toLocaleDateString()}
                                        </span>

                                        <div className={styles.projectActions}>
                                            <button
                                                onClick={() =>
                                                    router.push(
                                                        `/projects/${project.id}/logs`
                                                    )
                                                }
                                            >
                                                Open Logs →
                                            </button>

                                            <button
                                                onClick={() =>
                                                    router.push(
                                                        `/projects/${project.id}/metrics`
                                                    )
                                                }
                                            >
                                                Metrics
                                            </button>

                                            <button
                                                onClick={() =>
                                                    router.push(
                                                        `/projects/${project.id}/traces`
                                                    )
                                                }
                                            >
                                                Traces
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </section>
        </main>
    );
}