import { useEffect, useState } from "react";
import { getProcedures, openFile } from "../api/api";
import MasterlistTable from "../components/MasterlistTable";
import { usePrompt } from "../prompts/promptContext";

function MasterlistPage(){
    const [procedures, setProcedures] = useState([]);
    const { notify } = usePrompt();

    useEffect(() => {
        getProcedures().then(setProcedures).catch((err) => notify.error(err.message));
    }, [notify]);

    async function handleView(id){
        try{
            await openFile(id);
        }catch (err){
            notify.error(err.message);
        }
    }

    return (
        <div>
            <h2>Document Masterlist</h2>
            <MasterlistTable procedures={procedures} onView={handleView}/>
        </div>
    );
}

export default MasterlistPage;