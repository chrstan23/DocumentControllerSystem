import { clearToken, getToken } from "../auth/token";
const API_URL = import.meta.env.VITE_API_URL;

function readError(data, status) {
    if (data?.message) return data.message;
    if (data?.errors) return Object.values(data.errors).flat().join(" ");
    return status ? `Something went wrong (error ${status}).` : "Something went wrong." ;
}


async function apiFetch(path, options = {}) {
    console.log(options.method ?? "GET", `${API_URL}${path}`);
    
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...options.headers,
            Authorization: `Bearer ${getToken()}`,
        },
    });

    if (response.status === 401){
        clearToken();
        sessionStorage.setItem("sessionEnded", "1");
        window.location.assign("/login");
        throw new Error("Please log in again.");
    }

    if (response.status === 403) {
        throw new Error ("You do not have permission to do this.");
    }

    return response;
}

async function getJson(path, errorMessage) {
    const response = await apiFetch(path);

    if (!response.ok) {
        throw new Error(errorMessage);
    }

    return response.json();
}

async function sendRequest(path, options){
    const response = await apiFetch(path, options);

    if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(readError(data, response.status));
    }
}

//login api
export async function login(username, password) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
        const data = await response.json().catch(() => null);
        const error = new Error(readError(data, status));
        error.status = response.status;
        throw error;
    }

    return response.json();
}

//register api
export async function register(user) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
    });

    if (!response.ok){
        const data = await response.json().catch(() => null);
        throw new Error(readError(data, status));
    }
    return response.json();
}

export async function getMe(){
    const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${getToken()}`},
    });

    if (!response.ok){
        throw new Error("Session expired.");
    }

    return response.json();
}

//lookups api
export function getSections(docType = "") {
    const query = docType ? `?docType=${encodeURIComponent(docType)}` : "";
    return getJson(`/api/lookups/sections${query}`, "Failed to load sections");
}

export function getDocTypes() {
    return getJson("/api/lookups/doctypes", "Failed to load sections");
}

//procedures api
export function getProcedures() {
    return getJson("/api/procedures", "Failed to load procedures");
}

async function openPdf(path){
    const newTab = window.open("", "_blank");

    if(!newTab){
        throw new Error("Please allow pop-ups for this site to view documents.");
    }

    try {
        const response = await apiFetch(path);

        if (!response.ok){
            throw new Error("Failed to open the file.");
        }

        const blob = await response.blob();
        newTab.location.href = URL.createObjectURL(blob);
    }catch (err) {
        newTab.close();
        throw err;
    }
}

export function openFile(id){
    return openPdf(`/api/procedures/${id}/file`);
}

export function openRequestPdf(id){
    return openPdf(`/api/requests/${id}/pdf`);
}

export function uploadRequestPdf(id, file){
    const formData = new FormData();
    formData.append("file", file);

    return sendRequest(`/api/requests/${id}/pdf`, {
        method: "POST",
        body: formData,
    });
}

// export async function openFile(id){
//     const newTab = window.open("", "_blank");

//     if (!newTab) {
//         throw new Error("Please allow pop-ups for this site to view documents.");
//     }

//     try {
//         const response = await apiFetch(`/api/procedures/${id}/file`);

//         if (!response.ok) {
//             throw new Error("Failed to open the file.");
//         }

//         const blob = await response.blob();
//         newTab.location.href = URL.createObjectURL(blob);
//     }catch (err){
//         newTab.close();
//         throw err;
//     }
// }

export async function addExistingProcedure(formData) {
    const response = await apiFetch(`/api/procedures/existing`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok){
        const data = await response.json().catch(() => null);
        throw new Error(readError(data, status));        
    }
    return response.json();
}

//dashboard api
export async function getDashboard() {
    return getJson("/api/dashboard", "Failed to load dashboard.")
}

//users api
export async function getUsers() {
    return getJson("/api/users", "Failed to load users.")
}

export function updateUser(employeeId, user){
    return sendRequest(`/api/users/${employeeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
    });
}

export function setUserStatus(employeeId, active){
    return sendRequest(`/api/users/${employeeId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({active}),
    });
}

export function deleteUser(employeeId){
    return sendRequest(`/api/users/${employeeId}`, {
        method: "DELETE"
    });

}

//requests api
export function getRequests() {
    return getJson("/api/requests", "Failed to load requests.");
}

export function createRequest(request) {
    return sendRequest("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
}

export function approveRequest(id, docNo){
    return sendRequest(`/api/requests/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docNo }),
    });
}

export function rejectRequest(id, reason) {
    return sendRequest(`/api/requests/${id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
    });
}

export function resubmitRequest(id, request) {
    return sendRequest(`/api/requests/${id}`, {
        method: "PUT", 
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(request),

    });
}

export function admrApproveRequest(id, file, comment){
    const formData = new FormData();
    formData.append("file", file);

    if (comment) {
        formData.append("comment", comment);
    }
    
    return sendRequest(`/api/requests/${id}/admr/approve`, {
        method: "POST",
        body: formData,
    });
}

export function admrRejectRequest(id, reason) {
    return sendRequest(`/api/requests/${id}/admr/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
    });
}

export function agmrApproveRequest(id, file) {
    const formData = new FormData();
    formData.append("file", file);

    return sendRequest(`/api/requests/${id}/agmr/approve`, { 
        method: "POST",
        body: formData, 
    });
}

export function agmrRejectRequest(id, reason) {
    return sendRequest(`/api/requests/${id}/agmr/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
    });
}