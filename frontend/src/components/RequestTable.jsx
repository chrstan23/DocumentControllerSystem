import { STAGES } from "../stages";
import UploadPdfButton from "./UploadPdfButton";

const PDF_Stages= [
    STAGES.forAdmr,
    STAGES.forAgmr,
    STAGES.returned,
    STAGES.awaitingEditable,
    STAGES.checkingEditable,
    STAGES.forStamping,
];

function RequestTable({ requests, currentUser, actions }) {
    if (requests.length === 0) {
        return <p>No requests to show.</p>
    }

    function actionButton(key, label, onClick){
        return(
            <button type="button" key={key} onClick={onClick} style={{ marginRight: 6 }}>
                {label}
            </button>
        );
    }

    function renderActions(request){
        const stage = request.revisionStatus;
        const role = currentUser.role;
        const isOwner = request.requestorId === currentUser.employeeId;
        const buttons = [];

        if (PDF_Stages.includes(stage)){
            buttons.push(actionButton("view", "View PDF", () => actions.viewPdf(request)));
        }

        if(role === "DCC" && stage === STAGES.dccChecking) {
            buttons.push(actionButton("approve", "Approve", () => actions.approve(request)));
            buttons.push(actionButton("reject", "Reject", () => actions.reject(request)));
        }

        if (isOwner && stage === STAGES.rejected) {
            buttons.push(actionButton("resubmit", "Edit and resubmit", () => actions.resubmit(request)));
        }

        if (isOwner && (stage === STAGES.creating || stage === STAGES.returned)){
            buttons.push(
                <UploadPdfButton 
                    key="upload"
                    label={stage === STAGES.creating ? "Upload PDF" : "Upload revised PDF"}
                    onFileChosen={(file) => actions.uploadPdf(request, file)}
                />
            )
        };

        if (role === "ADMR" && stage === STAGES.forAdmr) {
            buttons.push(<UploadPdfButton key={"admr-approve"} label={"Approve (uploaded stamped PDF)"} onFileChosen={(file) => actions.admrApprove(request, file)}/>)
            buttons.push(actionButton("admr-reject", "Reject", () => actions.admrReject(request)));
        }

        if (role === "AGMR" && stage === STAGES.forAgmr) {
            buttons.push(<UploadPdfButton key={"agmr-approve"} label={"Approve (uploaded stamped PDF)"} onFileChosen={(file) => actions.agmrApprove(request, file)}/>)
            buttons.push(actionButton("agmr-reject", "Reject", () => actions.agmrReject(request)));
        }

        return buttons.length > 0 ? buttons : "-";

    }

    return (
        <table>
            <thead>
                <tr>
                    <th>Requested</th>
                    <th>Doc No</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Section</th>
                    <th>Rev</th>
                    <th>Kind</th>
                    <th>Requested By</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody>
                {requests.map((r) => (
                    <tr key = {r.id}>
                        <td>{r.requestDate ?? "-"}</td>
                        <td>{r.docNo ?? "Not issued yet"}</td>
                        <td>{r.docTitle}</td>
                        <td>{r.docType}</td>
                        <td>{r.section}</td>
                        <td>{r.revision}</td>
                        <td>{r.status === "Pending" ? "New document" : "Revision"}</td>
                        <td>{r.preparedBy}</td>
                        <td>{r.revisionStatus}</td>
                        <td>{r.remarks ?? ""}</td>
                        <td>{renderActions(r)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default RequestTable;