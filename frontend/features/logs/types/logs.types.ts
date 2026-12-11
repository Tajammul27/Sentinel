export interface Log {
    project_id: number;
    timestamp: string;
    level: string;
    message: string;
    service_name: string;
    attributes: Record<string, unknown>;

}