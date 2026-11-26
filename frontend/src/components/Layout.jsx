import { Link, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth/authContext';
import TabBar from './TabBar';

function Layout () {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("login");
    }

    return (
        <div>
            <h1>Document Control System</h1>

            {user ? (
                <p>
                    {user.fullName} ({user.role ?? "no role yet" }) {" "}
                    <button type="button" onClick={handleLogout}>
                        Logout
                    </button>
                </p>
            ): (
                <p>
                    <Link to="/login">Login</Link>
                </p>
            )}

            <TabBar />
            <hr />
            <Outlet />
        </div>
    );
}

export default Layout;