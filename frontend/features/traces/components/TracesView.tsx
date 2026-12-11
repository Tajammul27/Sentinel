"use client";

import { useMemo, useState } from "react";
import { useTraces } from "../hooks/useTraces";
import styles from "./TracesView.module.css";

interface TracesViewProps {
    projectId: string;
}

export default function TracesView({ projectId }: TracesViewProps) {
    const { traces, loading, error, refreshTraces } = useTraces(projectId);

    const [selectedTrace, setSelectedTrace] = useState("");

    const groupedTraces = useMemo(() => {
        const groups = new Map<string, typeof traces>();

        traces.forEach((span) => {
            const existing = groups.get(span.trace_id) || [];
            existing.push(span);
            groups.set(span.trace_id, existing);
        });

        return [...groups.entries()].map(([traceId, spans]) => ({
            traceId,
            spans: spans.sort(
                (a, b) =>
                    new Date(a.start_time).getTime() -
                    new Date(b.start_time).getTime()
            ),
            duration: Math.max(
                ...spans.map((span) => span.duration_ms)
            ),
            hasError: spans.some((span) => span.status === "ERROR"),
            serviceCount: new Set(
                spans.map((span) => span.service_name)
            ).size,
        }));
    }, [traces]);

    const activeTrace = groupedTraces.find(
        (trace) => trace.traceId === selectedTrace
    );

    if (loading) {
        return <main className={styles.container}>Loading traces...</main>;
    }

    if (error) {
        return <main className={styles.container}>{error}</main>;
    }

    return (
        <main className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Distributed Traces</h1>
                    <p>Follow requests across your application services.</p>
                </div>

                <button onClick={refreshTraces}>Refresh</button>
            </header>

            <section className={styles.summary}>
                <article>
                    <span>Total Traces</span>
                    <h2>{groupedTraces.length}</h2>
                </article>

                <article>
                    <span>Error Traces</span>
                    <h2>
                        {groupedTraces.filter((trace) => trace.hasError).length}
                    </h2>
                </article>

                <article>
                    <span>Services</span>
                    <h2>
                        {new Set(traces.map((span) => span.service_name)).size}
                    </h2>
                </article>
            </section>

            <section className={styles.content}>
                <div className={styles.traceList}>
                    <h2>Recent Traces</h2>

                    {groupedTraces.length === 0 ? (
                        <p className={styles.empty}>No traces available yet.</p>
                    ) : (
                        groupedTraces.map((trace) => (
                            <button
                                key={trace.traceId}
                                className={`${styles.traceItem} ${
                                    selectedTrace === trace.traceId
                                        ? styles.active
                                        : ""
                                }`}
                                onClick={() => setSelectedTrace(trace.traceId)}
                            >
                                <div className={styles.traceInfo}>
                                    <strong>{trace.spans[0].name}</strong>
                                    <span>{trace.traceId.slice(0, 16)}...</span>
                                </div>

                                <div className={styles.traceMeta}>
                                    <span>{trace.duration.toFixed(2)} ms</span>
                                    <span className={trace.hasError ? styles.error : styles.success}>
                                        {trace.hasError ? "ERROR" : "OK"}
                                    </span>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                <div className={styles.details}>
                    {!activeTrace ? (
                        <div className={styles.placeholder}>
                            Select a trace to inspect its spans.
                        </div>
                    ) : (
                        <>
                            <h2>Trace Details</h2>

                            <div className={styles.traceDetails}>
                                <p>Trace ID: <strong>{activeTrace.traceId}</strong></p>
                                <p>
                                    Duration: <strong>{activeTrace.duration.toFixed(2)} ms</strong>
                                </p>
                                <p>Spans: <strong>{activeTrace.spans.length}</strong></p>
                            </div>

                            <h3>Span Timeline</h3>

                            <div className={styles.spanList}>
                                {activeTrace.spans.map((span) => (
                                    <article key={span.span_id} className={styles.span}>
                                        <div>
                                            <strong>{span.name}</strong>
                                            <span>{span.service_name}</span>
                                        </div>

                                        <div>
                                            <span>{span.duration_ms.toFixed(2)} ms</span>
                                            <span className={span.status === "ERROR" ? styles.error : styles.success}>
                                                {span.status}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}