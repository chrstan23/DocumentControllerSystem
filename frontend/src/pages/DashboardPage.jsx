import { useEffect, useState } from "react";
import { getDashboard } from "../api/api";
import DashboardCard from "../components/DashboardCard";
import { usePrompt } from "../prompts/promptContext";

function DashboardPage(){
    const [ summary, setSummary ] = useState(null);
    const [ loading, setLoading ] = useState(true);
    const { notify } = usePrompt();

    useEffect(() => {
        getDashboard().then(setSummary).catch((err) => notify.error(err.message))
        .finally(() => setLoading(false));
    }, [notify]);

    if (loading) {
        return <p>Loading...</p>
    }

    if (!summary) {
        return null;
    }

    return (
        <div>
            <h2>Document Dashboard</h2>
            <DashboardCard label="Total Documents" value={summary.totalDocuments} />
            <DashboardCard label="Under Revision" value={summary.underRevision} />

            <h2>Document Type Dashboard</h2>
            {summary.docTypeCounts.map((t) => (
                <DashboardCard key={t.name} label={t.name} value={t.total} />
            ))}
        </div>
        
    )
}

export default DashboardPage;