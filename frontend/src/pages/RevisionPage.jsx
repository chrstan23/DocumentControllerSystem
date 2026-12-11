import { useEffect, useState } from "react";
import { getRequests } from "../api/api";
import { useAuth } from "../auth/authContext";
import RequestTable from "../components/RequestTable";
import { usePrompt } from "../prompts/promptContext";

function RevisionPage() {
    const { user } = useAuth();
    const { notify } = usePrompt();
    const [requests, setRequests] = useState([]);
    const [showCompleted, setShowCompleted] = useState(false);

    useEffect(() => {
        getRequests().then(setRequests).catch((err) => notify.error(err.message));
    }, [notify]);

    const visibleRequests = showCompleted
    ? requests
    : requests.filter((r) => r.revisionStatus !== "Completed");

    const title = user.role === "EMPLOYEE" ? "My Requests" : "All Requests";

    return (
        <div>
            <h2>{title}</h2>

            <label>
                <input 
                    type="checkbox" 
                    checked={showCompleted} 
                    onChange={(e) => setShowCompleted(e.target.checked)} 
            />{" "}
            Show completed
            </label>

            <RequestTable requests={visibleRequests}/>
        </div>
    );
}

export default RevisionPage;