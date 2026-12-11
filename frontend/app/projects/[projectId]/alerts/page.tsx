import { Suspense } from "react";
import AlertsView from "@/features/alerts/components/AlertsView";

export default function AlertsPage() {
    return (
        <Suspense fallback={<div>Loading alerts...</div>}>
            <AlertsView />
        </Suspense>
    );
}