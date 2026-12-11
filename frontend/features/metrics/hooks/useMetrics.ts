import {useCallback, useEffect, useState} from "react";
import { useRouter } from "next/navigation";
import { fetchProjectMetrics } from "../../logs/services/metrics.api";
import type { Metric } from "@/features/metrics/types/metric.types";

export function 
useMetrics(projectId: string) {
    const router = useRouter();
    const [metrics, setMetrics] = useState<Metric[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshMetrics = useCallback(async ()=> {
        const token = localStorage.getItem("access_token");

        if(!token) {
            router.push("/login");
            return;
        }

        try {
            setLoading(true);
            const data = await fetchProjectMetrics(projectId, token);
            setMetrics(data);
            setError("");
        } catch {
            setError("Failed to load metrics.");
        } finally {
            setLoading(false);
        }

    }, [projectId, router]);

    useEffect(()=> {
        refreshMetrics();

    }, [refreshMetrics]);

    return {
        metrics,
        loading,
        error,
        refreshMetrics,
    }
}