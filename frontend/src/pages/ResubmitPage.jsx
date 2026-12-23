import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getRequests, resubmitRequest } from "../api/api";
import { useAuth } from "../auth/authContext";
import RequestForm from "../components/RequestForm";
import { usePrompt } from "../prompts/promptContext";
import { STAGES } from "../stages"

function ResubmitPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const { notify } = usePrompt();
    const navigate = useNavigate();

    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { 
        getRequests().then((list) => setRequest(list.find((r) => String(r.id) === id) ?? null))
                    .catch((err) => notify.error(err.message))
                    .finally(() => setLoading(false));
    }, [id, notify]);

    if (loading) {
        return <p>Loading...</p>
    }

    const canEdit = 
        request &&
        request.revisionStatus === STAGES.rejected &&
        request.requestorId === user.employeeId;

    if (!canEdit) {
        return (
            <div>
                <h2>Edit and Resubmit Request</h2>
                <p>This request cannot be edited.</p>
            </div>
        );
    }

    async function handleSubmit(updated) {
        await resubmitRequest(request.id, updated);
        notify.success("Request resubmitted. The DCC will check it again.");
        navigate("/revision");
    }

    return ( 
        <div>
            <h2>Edit and Resubmit Request</h2>
            <div>
                <strong>DCC remarks:</strong>{request.remarks}
            </div>

            <RequestForm 
                initialForm={{
                    docTitle: request.docTitle,
                    docType: request.docType,
                    section: request.section,
                    effectivityDate: request.effectivityDate,
                    purpose: request.purpose ?? "",
                }}
                requestorName={user.fullName}
                submitLabel="Resubmit Request"
                onSubmit={handleSubmit}
            />
        </div>
    );
}

export default ResubmitPage;