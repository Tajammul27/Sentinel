import { Suspense } from "react";
import LogsView from "@/features/logs/components/LogsView";

interface LogsPageProps {
    params: Promise<{
        projectId: string;
    }>;
}

async function LogsContent({ params }: LogsPageProps) {
    const { projectId } = await params;

    return <LogsView projectId={projectId} />;
}

export default function LogsPage({ params }: LogsPageProps) {
    return (
        <Suspense fallback={<p>Loading logs...</p>}>
            <LogsContent params={params} />
        </Suspense>
    );
}