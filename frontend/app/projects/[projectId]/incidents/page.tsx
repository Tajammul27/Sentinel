import { Suspense } from "react";
import IncidentsView from "@/features/incidents/components/IncidentsView";

export default function IncidentsPage() {
    return (
        <Suspense fallback={<div>Loading incidents...</div>}>
            <IncidentsView />
        </Suspense>
    );
}