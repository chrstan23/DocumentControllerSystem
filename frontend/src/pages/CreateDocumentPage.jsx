import { useEffect, useState } from "react";
import { useAuth } from "../auth/authContext";
import { usePrompt } from  "../prompts/promptContext";
import { useNavigate } from "react-router";
import { createRequest, getDocTypes, getSections } from "../api/api";
import LookupSelect from "../components/LookupSelect";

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

    const [form, setForm] = useState(emptyForm);
    const [docTypes, setDocTypes] = useState([]);
    const [sections, setSections] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        getDocTypes().then(setDocTypes).catch((err) => notify.error(err.message));
    }, [notify]);

    useEffect(() => {
        if (!form.docType) { 
            setSections([]); 
            return;
        }

        getSections(form.docType).then(setSections).catch((err) => notify.error(err.message));
    }, [form.docType, notify]);

    function handleChange(e) {
        const { name, value } = e.target;

        if (name === "docType") {
            setForm({ ...form, docType: value, section: "" });
        }else {
            setForm({ ...form, [name]: value });
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);

        try{
            await createRequest({
                docTitle: form.docTitle.trim(),
                docType: form.docType,
                section: form.section,
                effectivityDate: form.effectivityDate,
                purpose: form.purpose.trim(),
            });

            notify.success("Request submitted. The DCC will review the request.");
            navigate("/revision");
        }catch (err) {
            notify.error(err.message);
        }finally {
            setSubmitting(false);
        }        
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Create Document</h2>

            <div>
                <label>Requestor</label>
                <input value={user.fullName} readOnly />
            </div>

            <div>
                <label>Document Title</label>
                <input 
                    name="docTitle"
                    value={form.docTitle} 
                    onChange={handleChange}
                    maxLength={200}
                    required
                />
            </div>

            <div>
                <label>Document Type</label>
                <LookupSelect
                    name="docType"
                    items={docTypes}
                    value={form.docType} 
                    onChange={handleChange}
                    placeholder="-- Select document type --"
                />
            </div>

            <div>
                <label>Section</label>
                <LookupSelect 
                    name="section"
                    items={sections}
                    value={form.section} 
                    onChange={handleChange}
                    placeholder={form.docType ? "-- Select section --" : "-- Select document type --"}
                    disabled={!form.docType}
                />
            </div>

            <div>
                <label>Effectivity Date</label>
                <input 
                    type="date"
                    name="effectivityDate"
                    value={form.effectivityDate} 
                    onChange={handleChange}
                    maxLength={200}
                    required
                />
            </div>

            <div>
                <label>Purpose of Creating the Document</label>
                <textarea
                    name="purpose"
                    value={form.purpose} 
                    onChange={handleChange}
                    maxLength={1000}
                    rows={4}
                    required
                />
            </div>

            <button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit"}
            </button>
        </form>
    );
}

export default CreateDocumentPage;