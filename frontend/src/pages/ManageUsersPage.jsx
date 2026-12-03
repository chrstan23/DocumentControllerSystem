import { useEffect, useState } from "react";
import { deleteUser, getUsers, setUserStatus, updateUser } from "../api/api";
import UserForm from "../components/UserForm";
import UserTable from "../components/UserTable";
import { usePrompt } from "../prompts/promptContext";

function ManageUsersPage() {
    const [users, setUsers] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const { notify, confirm } = usePrompt();
    const [reloadKey, setReload] = useState(0);

    useEffect(() => {
        getUsers().then(setUsers).catch((err) => notify.error(err.message));
    }, [reloadKey, notify]);

    function reload(){
        setReload(reloadKey + 1);
    }

    async function handleToggle(user) {
        const activate = user.accountStatus !== 'ACTIVE';
        try {
            await setUserStatus(user.employeeId, activate);
            notify.success(`${user.fullName} is now ${activate ? "active" : "inactive"}.`);
            reload();
        }catch (err) {
            notify.error(err.message);
        }
    }

    async function handleDelete(user) {
        const confirmed = await confirm({
            title: "Delete user",
            message: `Are you sure you want to delete ${user.fullName}'s account? This cannot be undone.`,
            confirmText: "Delete",
            danger: true,
        });

        if (!confirmed) {
            return;
        }

        try {
            await deleteUser(user.employeeId);
            notify.success(`${user.fullName} was deleted.`);
            reload();
        } catch (err) {
            notify.error(err.message);
        }
    }

    async function handleSave(form){
        await updateUser(editingUser.employeeId, form);
        notify.success("User updated.")
        setEditingUser(null);
        reload();
    }

    return (
        <div>
            <h2>Manage Users</h2>

            {editingUser && (
                <UserForm 
                    key={editingUser.employeeId}
                    user={editingUser}
                    onSave={handleSave}
                    onCancel={() => setEditingUser(null)}
                />
            )}

            <UserTable 
                users={users}
                onToggle={handleToggle}
                onEdit={setEditingUser}
                onDelete={handleDelete}
            />
        </div>
    );
}

export default ManageUsersPage;