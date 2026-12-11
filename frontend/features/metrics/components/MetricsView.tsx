
"use client";

import { useMemo, useState } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

import { useMetrics } from "../hooks/useMetrics";
import { useMetricTimeseries } from "../hooks/useMetricTimeseries";
import styles from "./MetricsView.module.css";

interface MetricsViewProps {
    projectId: string;
}

export default function MetricsView({ projectId }: MetricsViewProps) {
    const {
        metrics,
        loading: metricsLoading,
        error: metricsError,
        refreshMetrics,
    } = useMetrics(projectId);

    const {
        timeseries,
        loading: timeseriesLoading,
        error: timeseriesError,
        refreshTimeseries,
    } = useMetricTimeseries(projectId);

    const [selectedMetric, setSelectedMetric] = useState("");
    const [selectedService, setSelectedService] = useState("All");

    const metricNames = useMemo(
        () => [...new Set(metrics.map((metric) => metric.name))],
        [metrics]
    );

    const services = useMemo(
        () => [...new Set(metrics.map((metric) => metric.service_name))],
        [metrics]
    );

    const timeseriesNames = useMemo(
        () => [...new Set(timeseries.map((metric) => metric.name))],
        [timeseries]
    );

    const filteredMetrics = useMemo(() => {
        return metrics
            .filter((metric) =>
                selectedService === "All" ||
                metric.service_name === selectedService
            )
            .filter((metric) =>
                !selectedMetric || metric.name === selectedMetric
            )
            .sort(
                (a, b) =>
                    new Date(a.timestamp).getTime() -
                    new Date(b.timestamp).getTime()
            );
    }, [metrics, selectedMetric, selectedService]);

    const filteredTimeseries = useMemo(() => {
        return timeseries
            .filter((metric) =>
                !selectedMetric || metric.name === selectedMetric
            )
            .sort(
                (a, b) =>
                    new Date(a.timestamp).getTime() -
                    new Date(b.timestamp).getTime()
            );
    }, [timeseries, selectedMetric]);

    const latestMetrics = useMemo(() => {
        const latest = new Map();

        metrics.forEach((metric) => {
            const existing = latest.get(metric.name);

            if (
                !existing ||
                new Date(metric.timestamp).getTime() >
                    new Date(existing.timestamp).getTime()
            ) {
                latest.set(metric.name, metric);
            }
        });

        return [...latest.values()].slice(0, 4);
    }, [metrics]);

    async function handleRefresh() {
        await Promise.all([
            refreshMetrics(),
            refreshTimeseries(),
        ]);
    }

    return (
        <main className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Metrics Overview</h1>
                    <p>Monitor your application's performance.</p>
                </div>

                <button onClick={handleRefresh}>Refresh</button>
            </header>

            {metricsError && <p>{metricsError}</p>}
            {timeseriesError && <p>{timeseriesError}</p>}

            <section className={styles.cards}>
                {metricsLoading ? (
                    <p>Loading metrics...</p>
                ) : latestMetrics.map((metric) => (
                    <article className={styles.card} key={metric.name}>
                        <p>{metric.name}</p>
                        <h2>
                            {metric.value} {metric.unit}
                        </h2>
                        <span>{metric.service_name}</span>
                    </article>
                ))}
            </section>

            <section className={styles.chartSection}>
                <div className={styles.chartHeader}>
                    <h2>Metric Trends</h2>

                    <div className={styles.filters}>
                        <select
                            value={selectedMetric}
                            onChange={(e) => setSelectedMetric(e.target.value)}
                        >
                            <option value="">All metrics</option>
                            {metricNames.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={selectedService}
                            onChange={(e) => setSelectedService(e.target.value)}
                        >
                            <option value="All">All services</option>
                            {services.map((service) => (
                                <option key={service} value={service}>
                                    {service}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className={styles.chart}>
                    {metricsLoading ? (
                        <p>Loading metric trends...</p>
                    ) : filteredMetrics.length === 0 ? (
                        <p>No metric data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={filteredMetrics}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                                <XAxis
                                    dataKey="timestamp"
                                    tickFormatter={(value) =>
                                        new Date(value).toLocaleTimeString()
                                    }
                                    stroke="#71717a"
                                />
                                <YAxis stroke="#71717a" />
                                <Tooltip
                                    labelFormatter={(value) =>
                                        value ? new Date(String(value)).toLocaleString() : ""
                                    }
                                    contentStyle={{
                                        background: "#18181b",
                                        border: "1px solid #3f3f46",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#818cf8"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 5 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>

            <section className={styles.chartSection}>
                <div className={styles.chartHeader}>
                    <div>
                        <h2>24-Hour Performance</h2>
                        <p>Hourly average metric values</p>
                    </div>

                    <select
                        value={selectedMetric}
                        onChange={(e) => setSelectedMetric(e.target.value)}
                    >
                        <option value="">All metrics</option>
                        {timeseriesNames.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.chart}>
                    {timeseriesLoading ? (
                        <p>Loading 24-hour performance...</p>
                    ) : filteredTimeseries.length === 0 ? (
                        <p>No aggregated metric data available yet.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={filteredTimeseries}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                                <XAxis
                                    dataKey="timestamp"
                                    tickFormatter={(value) =>
                                        new Date(value).toLocaleTimeString()
                                    }
                                    stroke="#71717a"
                                />
                                <YAxis stroke="#71717a" />
                                <Tooltip
                                    labelFormatter={(value) =>
                                        value ? new Date(String(value)).toLocaleString() : ""
                                    }
                                    contentStyle={{
                                        background: "#18181b",
                                        border: "1px solid #3f3f46",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="average"
                                    stroke="#34d399"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 5 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>
        </main>
    );
}
