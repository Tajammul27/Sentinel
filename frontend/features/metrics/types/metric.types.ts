export interface Metric {
    project_id: number;
    timestamp: string;
    name: string;
    value: number;
    unit: string;
    service_name: string;
    attributes: Record<string, unknown>;
}