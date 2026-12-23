import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { 
    admrApproveRequest,
    admrRejectRequest,
    agmrApproveRequest,
    agmrRejectRequest,
    approveRequest,
    getRequests,
    openRequestPdf,
    rejectRequest,
    uploadRequestPdf,
} from "../api/api";
import { useAuth } from "../auth/authContext";
import RequestTable from "../components/RequestTable";
import { usePrompt } from "../prompts/promptContext";
import { STAGES } from "../stages";

function RevisionPage() {
    const { user } = useAuth();
    const { notify, confirm, ask } = usePrompt();
    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [showCompleted, setShowCompleted] = useState(false);
    const [reloadKey, setReload] = useState(0);

    useEffect(() => {
        getRequests().then(setRequests).catch((err) => notify.error(err.message));
    }, [reloadKey, notify]);

    function reload(){
        setReload(reloadKey + 1);
    }

    async function run (action, successMessage) {
        try {
            await action();
            notify.success(successMessage);
        }catch (err){
            console.error(err)
            notify.error(err.message);
        }
        reload();
    }

    async function handleApprove(request) {
        const docNo = await ask({
            title: "Approve request",
            message: `Enter the document number for "${request.docTitle}".`,
            confirmText: "Approve",
            maxLength: 30,
        });

        if (!docNo){
            return;
        }

        run(() => approveRequest(request.id, docNo), `Request approved. Document number ${docNo} was issued.`);
    }

    async function handleReject(request){
        const reason = await ask({
            title: "Reject request",
            message: `Why is "${request.docTitle}" being rejected?`,
            confirmText: "Reject",
            danger: true,
            multiline: true,
            maxLength: 1000,
        });

        if (!reason) {
            return;
        }
        
        run(() => rejectRequest(request.id, reason), "Request rejected. The requestor can now edit and resubmit the document.");
    }

    function handleResubmit(request) {
        navigate(`/revision/${request.id}/resubmit`);
    }

    function handleUploadPdf(request, file){
        run(() => uploadRequestPdf(request.id, file), "PDF uploaded. It is now waiting for ADMR approval.");
    }

    async function handleViewPdf(request) {
        try {
            await openRequestPdf(request.id);
        }catch (err){
            notify.error(err.message);
        }
    }

    async function handleAdmrApprove(request, file){
        const comment = await ask({
            title: "Approve for AGMR",
            message: `Approve "${request.docTitle}" with the stamped file "${file.name}"? It will be forwarded to the AGMR for their review. You may leave a comment.`,
            confirmText: "Approve",
            multiline: true,
            optional: true,
            maxLength: 1000,
        });

        if (comment === null) {
             return;
        }

        run(() => admrApproveRequest(request.id, file, comment), "Approved. The request is now waiting for AGMR approval.");
    }

    async function handleAdmrReject(request) {
        const reason = await ask ({
            title: "Reject and return",
            message: `Tell the requestor what must be revised in "${request.docTitle}".`,
            confirmText: "Return to requestor",
            danger: true,
            multiline: true,
            maxLength: 1000,
        });

        if (!reason) {
            return;
        }

        run(() => admrRejectRequest(request.id, reason), "Returned to the requestor for revision of document.");
    }

    async function handleAgmrApprove(request, file){
        const confirmed = await confirm({
            title: "Approve document", 
            message: `Approve "${request.docTitle}" with the stamped file "${file.name}"? The document will proceed to the DCC for final stamping.`,
            confirmText: "Approve",
        });

        if(!confirmed){
            return;
        }

        run(() => agmrApproveRequest(request.id, file), "Approved. The procedure will proceed to the DCC.");
    }

    async function handleAgmrReject(request) {
        const reason = await ask ({
            title: "Return for revision",
            message: `Tell the requestor what must be revised in "${request.docTitle}".`,
            confirmText: "Return to requestor",
            danger: true,
            multiline: true,
            maxLength: 1000,
        });

        if (!reason) {
            return;
        }

        run(() => agmrRejectRequest(request.id, reason), "Returned to the requestor for revision of document. ");
    }

    const actions = {
        approve: handleApprove,
        reject: handleReject,
        resubmit: handleResubmit,
        uploadPdf: handleUploadPdf,
        viewPdf: handleViewPdf,
        admrApprove: handleAdmrApprove,
        admrReject: handleAdmrReject,
        agmrApprove: handleAgmrApprove,
        agmrReject: handleAgmrReject,
    };

    const visibleRequests = showCompleted
    ? requests
    : requests.filter((r) => r.revisionStatus !== STAGES.completed);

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

            <RequestTable 
                requests={visibleRequests}
                currentUser={user}
                actions={actions}
            />
        </div>
    );
}

export default RevisionPage;