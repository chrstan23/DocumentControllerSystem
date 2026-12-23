import { useAuth } from "../auth/authContext";
import { usePrompt } from  "../prompts/promptContext";
import { useNavigate } from "react-router";
import { createRequest, getDocTypes, getSections } from "../api/api";
import RequestForm from "../components/RequestForm";

const emptyForm = {
    docTitle: "",
    docType: "",
    section: "",
    effectivityDate: "",
    purpose: "",

};

function CreateDocumentPage() {
    const { user } = useAuth();
    const { notify } = usePrompt();
    const navigate = useNavigate();

    async function handleSubmit(request) {
        await createRequest(request);
        notify.success("Request submitted. The DCC will Check it.");
        navigate("/revision");
    }

    return (
        <div>
            <h2>Create Document</h2>
            <RequestForm
            initialForm={emptyForm}
            requestorName={user.fullName}
            submitLabel="Submit Request"
            onSubmit={handleSubmit}            
            />
        </div>
        
    );
}

export default CreateDocumentPage;