"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/axios";
import styles from "./IncidentsView.module.css";

type Incident = {
    id: number;
    title: string;
    description: string | null;
    severity: string;
    status: string;
    project_id: number;
    created_at: string;
    resolved_at: string | null;
};

export default function IncidentsView() {
    const params = useParams();
    const projectId = params.projectId as string;

    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [severity, setSeverity] = useState("warning");
    const [loading, setLoading] = useState(true);

    const fetchIncidents = async () => {
        const token = localStorage.getItem("access_token");

        const response = await api.get(
            `/incidents/projects/${projectId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setIncidents(response.data);
        setLoading(false);
    };

    useEffect(() => {
        fetchIncidents();
    }, [projectId]);

    const createIncident = async (e: React.FormEvent) => {
        e.preventDefault();

        const token = localStorage.getItem("access_token");

        await api.post(
            `/incidents/projects/${projectId}`,
            {
                title,
                description,
                severity,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setTitle("");
        setDescription("");
        setSeverity("warning");

        fetchIncidents();
    };

    const updateStatus = async (
        incidentId: number,
        status: string
    ) => {
        const token = localStorage.getItem("access_token");

        await api.patch(
            `/incidents/${incidentId}`,
            { status },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        fetchIncidents();
    };

    if (loading) {
        return <div className={styles.container}>Loading incidents...</div>;
    }

    return (
        <main className={styles.container}>
            <header className={styles.header}>
                <h1>Incident Management</h1>
                <p>Track, investigate, and resolve project incidents.</p>
            </header>

            <section className={styles.formSection}>
                <h2>Create Incident</h2>

                <form onSubmit={createIncident} className={styles.form}>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Incident title"
                        required
                    />

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe the incident..."
                    />

                    <select
                        value={severity}
                        onChange={(e) => setSeverity(e.target.value)}
                    >
                        <option value="warning">Warning</option>
                        <option value="critical">Critical</option>
                    </select>

                    <button type="submit">Create Incident</button>
                </form>
            </section>

            <section className={styles.incidentsSection}>
                <h2>Incidents ({incidents.length})</h2>

                {incidents.length === 0 ? (
                    <p className={styles.empty}>
                        No incidents recorded yet.
                    </p>
                ) : (
                    incidents.map((incident) => (
                        <article
                            key={incident.id}
                            className={styles.incidentCard}
                        >
                            <div>
                                <h3>{incident.title}</h3>
                                <p>{incident.description}</p>
                            </div>

                            <div className={styles.metadata}>
                                <span>{incident.severity}</span>
                                <span>{incident.status}</span>
                                <span>
                                    {new Date(
                                        incident.created_at
                                    ).toLocaleString()}
                                </span>
                            </div>

                            <select
                                value={incident.status}
                                onChange={(e) =>
                                    updateStatus(
                                        incident.id,
                                        e.target.value
                                    )
                                }
                            >
                                <option value="open">Open</option>
                                <option value="investigating">
                                    Investigating
                                </option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </article>
                    ))
                )}
            </section>
        </main>
    );
}