import { NavLink } from "react-router";
import { useAuth } from "../auth/authContext";
import { PAGES, canAccess } from "../auth/permissions";

const TABS = [
    { to: "/", label: "Dashboard", end: true },
    { to: "/masterlist", label: "Document Masterlist" },
    { to: "/create-document", label: "Create Document" },
    { to: "/revision", label: "Revision" },
    { to: "/add-existing", label: "Add Existing Document" },
    { to: "/manage-users", label: "Manage Users" },

];

function TabBar() {
    const {user} = useAuth();
    const visiblePages = PAGES.filter((page) => canAccess(user, page.roles));

    return (
        <nav>
            {visiblePages.map((page) => (
                <NavLink
                    key={page.to}
                    to={page.to}
                    end={page.end}
                    style={({ isActive }) => ({
                        fontWeight: isActive ? "bold" : "normal",
                        marginRight: "16px",
                    })}
                >
                    {page.label}                    
                </NavLink>
            ))}
        </nav>
    );
}

export default TabBar;