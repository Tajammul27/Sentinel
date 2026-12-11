import api from "@/lib/axios";
import type {Log} from "../types/logs.types"

export async function fetchProjectsLogs(
    projectId: string,
    token: string

): Promise<Log[]> {
    const response = await api.get(
        `/ingest/logs/${projectId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        }
    )

    return response.data;
}