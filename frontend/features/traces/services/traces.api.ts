import api from "@/lib/axios";
import type {TraceSpan} from "../types/trace.types";

export async function fetchProjectTraces(
    projectId: string,
    token: string
): Promise<TraceSpan[]> {
    const response = await api.get(
        `/ingest/traces/${projectId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
}