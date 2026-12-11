import api from "@/lib/axios";
import type { Metric } from "@/features/metrics/types/metric.types";

export async function fetchProjectMetrics(
    projectId: string,
    token: string
): Promise<Metric[]> {
    const response = await api.get(
        `/ingest/metrics/${projectId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        }
    );

    return response.data;
}

export async function fetchMetricTimeseries(
    projectId: string,
    token: string

){
    const response = await api.get(`/ingest/metrics/${projectId}/timeseries`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
    return response.data;
}