import { useRef } from "react";

function UploadPdfButton({ label, onFileChosen }) {
    const inputRef = useRef(null);

    function handleChange(e) {
        const file = e.target.files[0];
        
        e.target.value = "";
        
        if (file) {
            onFileChosen(file);
        }   
    }
    
    return (
        <>
            <input 
                ref={inputRef}
                type="file" 
                accept="application/pdf"
                onChange={handleChange}
                style={{ display: "none" }}
            />

            <button type="button" onClick={() => inputRef.current.click()} style={{ marginRight: 6}}>
                {label}
            </button>    
        </>
    );
}

export default UploadPdfButton;