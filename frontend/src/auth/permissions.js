const ALL = ["ADMIN", "DCC", "ADMR", "AGMR", "EMPLOYEE"];

export const ACCESS = {
    dashboard: ALL,
    masterlist: ALL,
    createDocument: ["ADMIN", "DCC", "EMPLOYEE"],
    revision: ALL,
    addExisting: ["DCC"],
    manageUsers: ["ADMIN"],
};

export const PAGES = [
    { to: "/", label: "Dashboard", end: true, roles: ACCESS.dashboard},
    { to: "/masterlist", label: "Document Masterlist", roles: ACCESS.masterlist},
    { to: "/create-document", label: "Create Document", roles: ACCESS.createDocument},
    { to: "/revision", label: "Revision", roles: ACCESS.revision},
    { to: "/add-existing", label: "Add Existing Procedure", roles: ACCESS.addExisting},
    { to: "/manage-users", label: "Manage Users", roles: ACCESS.manageUsers},
];

export function canAccess(user, roles) {
    return Boolean(user) && user.accountStatus === "ACTIVE" && roles.includes(user.role);
}