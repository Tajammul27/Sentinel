export interface TraceSpan {
    project_id: number;
    trace_id: string;
    span_id: string;
    parent_span_id: string | null;
    name: string;
    service_name: string;
    start_time: string;
    end_time: string;
    duration_ms: number;
    status: "OK" | "ERROR";
    attributes: Record<string, unknown>;
}