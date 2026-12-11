import {useCallback, useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {fetchProjectsLogs} from "../services/logs.api";
import type {Log} from "../types/logs.types"

export function useLogs(projectId: string) {
    const router = useRouter();

    const [logs, setLogs] = useState<Log[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshLogs = useCallback(async ()=> {
        const token = localStorage.getItem("access_token");

        if(!token) {
            router.push("/login");
            return;
        }

        try {
            setLoading(true);
            const data = await fetchProjectsLogs(projectId,token);
            setLogs(data);
            setError("");
        } catch {
            setError("Failed to load logs.");

        } finally {
            setLoading(false);
        }
    }, [projectId, router]);

    useEffect(()=> {
        refreshLogs();

    }, [refreshLogs]);

    return {
        logs,
        loading,
        error,
        refreshLogs,
        
    }
}