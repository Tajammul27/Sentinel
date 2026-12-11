import { Suspense } from "react";
import TracesView from "@/features/traces/components/TracesView";
interface TracesPageProps {
    params: Promise<{ projectId: string }>;
}

async function TracesContent({ params }: TracesPageProps) {
    const { projectId } = await params;

    return <TracesView projectId={projectId} />;
}

export default function TracesPage({ params }: TracesPageProps) {
    return (
        <Suspense fallback={<p>Loading traces...</p>}>
            <TracesContent params={params} />
        </Suspense>
    );
}