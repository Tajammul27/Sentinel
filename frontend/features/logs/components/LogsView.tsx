"use client";

import { useLogs } from "../hooks/useLogs";
import styles from "./LogsView.module.css";

interface LogsViewProps {
    projectId: string;
}

export default function LogsView({ projectId }: LogsViewProps) {
    const { logs, loading, error, refreshLogs } = useLogs(projectId);

    return (
        <main className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Logs</h1>
                    <p className={styles.subtitle}>
                        Monitor application events.
                    </p>
                </div>

                <button
                    onClick={refreshLogs}
                    className={styles.refreshButton}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <p className={styles.error}>{error}</p>
            )}

            {loading ? (
                <p className={styles.status}>Loading logs...</p>
            ) : logs.length === 0 ? (
                <p className={styles.status}>
                    No logs received yet.
                </p>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead className={styles.tableHead}>
                            <tr>
                                <th className={styles.tableCell}>Timestamp</th>
                                <th className={styles.tableCell}>Level</th>
                                <th className={styles.tableCell}>Service</th>
                                <th className={styles.tableCell}>Message</th>
                            </tr>
                        </thead>

                        <tbody>
                            {logs.map((log, index) => (
                                <tr
                                    key={`${log.timestamp}-${index}`}
                                    className={styles.tableRow}
                                >
                                    <td className={`${styles.tableCell} ${styles.timestamp}`}>
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>

                                    <td className={`${styles.tableCell} ${styles.level}`}>
                                        {log.level}
                                    </td>

                                    <td className={styles.tableCell}>
                                        {log.service_name}
                                    </td>

                                    <td className={styles.tableCell}>
                                        {log.message}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}