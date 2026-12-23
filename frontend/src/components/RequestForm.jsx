import { useEffect, useState } from "react";
import { getDocTypes, getSections } from "../api/api";
import { usePrompt } from "../prompts/promptContext";
import LookupSelect from "./LookupSelect";

function RequestForm({ initialForm, requestorName, submitLabel, onSubmit }) {
    const { notify } = usePrompt();

    const [form, setForm] = useState(initialForm);
    const [docTypes, setDocType] = useState ([]);
    const [sections, setSections] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        getDocTypes().then(setDocType).catch((err) => notify.error(err.message));
    }, [notify]);

    useEffect(() => {
        if(!form.docType){
            setSections([]);
            return;
        }

        getSections().then(setSections).catch((err) => notify.error(err.message));
    }, [form.docType, notify]);

    function handleChange(e) {
        const { name, value } = e.target;

        if (name === "docType") {
            setForm({ ...form, docType: value, section: ""});
        }else{
            setForm({ ...form, [name]: value });
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);

        try{
            await onSubmit({
                docTitle: form.docTitle.trim(),
                docType: form.docType,
                section: form.section,
                effectivityDate: form.effectivityDate,
                purpose: form.purpose.trim(),
            });
        }catch (err){
            notify.error(err.message);
        }finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label>Requestor</label>
                <input value={requestorName} readOnly />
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
                    placeholder="-- Select Type --"
                />
            </div>

            <div>
                <label>Section</label>
                <LookupSelect
                    name="section"
                    items={sections}
                    value={form.section}
                    onChange={handleChange}
                    placeholder={form.docTypes ? "-- Select section --" : "-- Select document type first --"}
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
                {submitting ? "Submitting..." : submitLabel}
            </button>            
        </form>
    );
}

export default RequestForm;