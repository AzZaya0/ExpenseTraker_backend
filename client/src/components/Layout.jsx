import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

/**
 * Page frame: navbar, success message and footer.
 * Pages show a success message either by navigating with state { flash: '...' }
 * or by calling flash('...') from useOutletContext().
 */
export default function Layout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        setMessage(location.state?.flash ?? null);
        setMenuOpen(false);
    }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

    return (
        <>
            {user && (
                <nav className="navbar navbar-expand-md navbar-dark bg-primary mb-4">
                    <div className="container">
                        <Link className="navbar-brand fw-semibold" to="/dashboard">
                            <i className="bi bi-wallet2" /> Expense Tracker
                        </Link>
                        <button className="navbar-toggler" type="button" onClick={() => setMenuOpen(!menuOpen)}>
                            <span className="navbar-toggler-icon" />
                        </button>
                        <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`}>
                            <ul className="navbar-nav me-auto">
                                <li className="nav-item"><NavLink className={navClass} to="/dashboard">Dashboard</NavLink></li>
                                <li className="nav-item"><NavLink className={navClass} to="/expenses">Expenses</NavLink></li>
                                <li className="nav-item"><NavLink className={navClass} to="/categories">Categories</NavLink></li>
                            </ul>
                            <span className="navbar-text text-white me-3">
                                <i className="bi bi-person-circle" /> {user.name}
                            </span>
                            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Log out</button>
                        </div>
                    </div>
                </nav>
            )}

            <main className={`container${user ? '' : ' py-5'}`}>
                {message && (
                    <div className="alert alert-success alert-dismissible">
                        {message}
                        <button type="button" className="btn-close" onClick={() => setMessage(null)} />
                    </div>
                )}
                <Outlet context={{ flash: setMessage }} />
            </main>

            <footer className="text-center text-muted small py-4">Expense Tracker · React + Laravel on Microsoft Azure</footer>
        </>
    );
}
