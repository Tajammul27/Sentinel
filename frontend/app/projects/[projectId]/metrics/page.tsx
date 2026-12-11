import { Suspense } from "react";
import MetricsView from "@/features/metrics/components/MetricsView";

interface MetricsPageProps {
    params: Promise<{
        projectId: string;
    }>;
}

async function MetricsContent({ params }: MetricsPageProps) {
    const { projectId } = await params;

    return <MetricsView projectId={projectId} />;
}

export default function MetricsPage({ params }: MetricsPageProps) {
    return (
        <Suspense fallback={<p>Loading metrics...</p>}>
            <MetricsContent params={params} />
        </Suspense>
    );
}