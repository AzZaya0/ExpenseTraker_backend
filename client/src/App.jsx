import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Expenses from './pages/Expenses.jsx';
import ExpenseCreate from './pages/ExpenseCreate.jsx';
import ExpenseEdit from './pages/ExpenseEdit.jsx';
import Categories from './pages/Categories.jsx';

function Loading() {
    return (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
        </div>
    );
}

/** Only for logged-in users; others go to the login page */
function RequireAuth() {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <Loading />;
    return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

/** Only for visitors; logged-in users go to the dashboard */
function GuestOnly() {
    const { user, loading } = useAuth();
    if (loading) return <Loading />;
    return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route element={<GuestOnly />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>
                <Route element={<RequireAuth />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/expenses" element={<Expenses />} />
                    <Route path="/expenses/create" element={<ExpenseCreate />} />
                    <Route path="/expenses/:id/edit" element={<ExpenseEdit />} />
                    <Route path="/categories" element={<Categories />} />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
        </Routes>
    );
}
