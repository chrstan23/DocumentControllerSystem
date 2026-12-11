function RequestTable({ requests }) {
    if (requests.length === 0) {
        return <p>No requests to show.</p>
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
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default RequestTable;