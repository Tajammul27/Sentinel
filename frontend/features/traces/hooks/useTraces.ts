import {useCallback, useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {fetchProjectTraces} from "../services/traces.api";
import type {TraceSpan} from "../types/trace.types";


export function useTraces(projectId: string) {
    const router = useRouter();
    const [traces, setTraces] = useState<TraceSpan[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const refreshTraces = useCallback(async()=> {
        const token = localStorage.getItem("access_token");

        if(!token) {
            router.push("/login");
            return;
        }

        try {
            setLoading(true);

            const data = await fetchProjectTraces(projectId, token);
            setTraces(data);
            setError("");
        } catch {
            setError("Failed to load traces.");
        }finally {
            setLoading(false);
        }
    }, [projectId, router]);

    useEffect(()=>{
        refreshTraces();
    }, [refreshTraces]);

    return {
        traces,
        loading,
        error,
        refreshTraces,

    };
}