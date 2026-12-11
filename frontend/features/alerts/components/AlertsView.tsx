"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import api from "@/lib/axios";
import styles from "./AlertsView.module.css";

interface AlertRule {
    id: number;
    name: string;
    metric_name: string;
    operator: string;
    threshold: number;
    severity: string;
    is_active: boolean;
}

interface Alert {
    id: number;
    metric_name: string;
    metric_value: number;
    threshold: number;
    severity: string;
    status: string;
    triggered_at: string;
}

export default function AlertsView() {
    const params = useParams();
    const projectId = params.projectId as string;
    const router = useRouter();

    const [rules, setRules] = useState<AlertRule[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [name, setName] = useState("");
    const [metricName, setMetricName] = useState("cpu_usage");
    const [operator, setOperator] = useState(">");
    const [threshold, setThreshold] = useState("80");
    const [severity, setSeverity] = useState("warning");
    const [creating, setCreating] = useState(false);

    const token = () => localStorage.getItem("access_token");

    async function fetchData() {
        try {
            const headers = {
                Authorization: `Bearer ${token()}`,
            };

            const [rulesResponse, alertsResponse] = await Promise.all([
                api.get(`/alerts/projects/${projectId}/rules`, { headers }),
                api.get(`/alerts/projects/${projectId}`, { headers }),
            ]);

            setRules(rulesResponse.data);
            setAlerts(alertsResponse.data);
        } catch {
            setError("Failed to load alert data.");
        } finally {
            setLoading(false);
        }
    }

    async function createRule(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setCreating(true);
        setError("");

        try {
            await api.post(
                `/alerts/projects/${projectId}/rules`,
                {
                    name,
                    metric_name: metricName,
                    operator,
                    threshold: Number(threshold),
                    severity,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token()}`,
                    },
                }
            );

            setName("");
            await fetchData();
        } catch {
            setError("Failed to create alert rule.");
        } finally {
            setCreating(false);
        }
    }

    async function resolveAlert(alertId: number) {
        try {
            await api.patch(
                `/alerts/rules/alerts/${alertId}/resolve`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token()}`,
                    },
                }
            );

            await fetchData();
        } catch {
            setError("Failed to resolve alert.");
        }
    }

    useEffect(() => {
        if (!token()) {
            router.push("/login");
            return;
        }

        fetchData();
    }, [projectId]);

    if (loading) {
        return <main className={styles.container}>Loading alerts...</main>;
    }

    return (
        <main className={styles.container}>
            <header className={styles.header}>
                <div>
                    <p className={styles.eyebrow}>MONITORING</p>
                    <h1>Alerts</h1>
                    <p>Configure thresholds and investigate triggered alerts.</p>
                </div>

                <button onClick={() => router.push("/projects")}>
                    Back to Projects
                </button>
            </header>

            {error && <div className={styles.error}>{error}</div>}

            <section className={styles.summary}>
                <div>
                    <span>Alert Rules</span>
                    <strong>{rules.length}</strong>
                </div>

                <div>
                    <span>Open Alerts</span>
                    <strong>{alerts.filter(a => a.status === "open").length}</strong>
                </div>

                <div>
                    <span>Resolved Alerts</span>
                    <strong>{alerts.filter(a => a.status === "resolved").length}</strong>
                </div>
            </section>

            <section className={styles.section}>
                <h2>Create Alert Rule</h2>

                <form onSubmit={createRule} className={styles.form}>
                    <input
                        placeholder="Rule name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />

                    <input
                        placeholder="Metric name"
                        value={metricName}
                        onChange={e => setMetricName(e.target.value)}
                        required
                    />

                    <select
                        value={operator}
                        onChange={e => setOperator(e.target.value)}
                    >
                        <option value=">">Greater than (&gt;)</option>
                        <option value="<">Less than (&lt;)</option>
                        <option value=">=">Greater or equal (&gt;=)</option>
                        <option value="<=">Less or equal (&lt;=)</option>
                    </select>

                    <input
                        type="number"
                        step="any"
                        value={threshold}
                        onChange={e => setThreshold(e.target.value)}
                        required
                    />

                    <select
                        value={severity}
                        onChange={e => setSeverity(e.target.value)}
                    >
                        <option value="warning">Warning</option>
                        <option value="critical">Critical</option>
                    </select>

                    <button type="submit" disabled={creating}>
                        {creating ? "Creating..." : "Create Rule"}
                    </button>
                </form>
            </section>

            <section className={styles.section}>
                <h2>Configured Rules</h2>

                {rules.length === 0 ? (
                    <p>No alert rules configured yet.</p>
                ) : (
                    rules.map(rule => (
                        <div className={styles.row} key={rule.id}>
                            <div>
                                <strong>{rule.name}</strong>
                                <p>
                                    {rule.metric_name} {rule.operator} {rule.threshold}
                                </p>
                            </div>
                            <span>{rule.severity.toUpperCase()}</span>
                        </div>
                    ))
                )}
            </section>

            <section className={styles.section}>
                <h2>Triggered Alerts</h2>

                {alerts.length === 0 ? (
                    <p>No alerts triggered yet.</p>
                ) : (
                    alerts.map(alert => (
                        <div className={styles.row} key={alert.id}>
                            <div>
                                <strong>{alert.metric_name}</strong>
                                <p>
                                    Value: {alert.metric_value} · Threshold: {alert.threshold}
                                </p>
                                <small>
                                    {new Date(alert.triggered_at).toLocaleString()}
                                </small>
                            </div>

                            <div>
                                <span>{alert.status.toUpperCase()}</span>

                                {alert.status === "open" && (
                                    <button onClick={()=>{console.log("RESOLVE CLICKED:", alert.id);resolveAlert(alert.id)}}>
                                        Resolve
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </section>
        </main>
    );
}