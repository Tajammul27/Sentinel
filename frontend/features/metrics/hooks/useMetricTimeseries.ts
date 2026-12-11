import {useCallback, useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {fetchMetricTimeseries} from "../../logs/services/metrics.api"

export interface MetricTimeseriesPoint {
    name: string;
    timestamp: string;
    average: number;
    minimum: number;
    maximum: number;
    count: number;
}

export function useMetricTimeseries(projectId: string) {
    const router = useRouter();
    const [timeseries, setTimeseries] = useState<MetricTimeseriesPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshTimeseries = useCallback(async ()=> {
        const token = localStorage.getItem("access_token");

        if (!token) {
            router.push("/login");
            return;
        }

        try {
            setLoading(true);
            const data = await fetchMetricTimeseries(projectId, token);

            setTimeseries(data);
            setError("");
        } catch {
            setError("Failed to load metic timeseries.");

        } finally {
            setLoading(false);
        }
    }, [projectId, router]);

    useEffect(()=>{
        refreshTimeseries();
    }, [refreshTimeseries]);


return {
    timeseries,
    loading,
    error,
    refreshTimeseries,
}

}