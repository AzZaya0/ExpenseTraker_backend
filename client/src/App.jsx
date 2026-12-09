import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuth } from './context/AuthContext.jsx';
import { ExpenseEditorProvider } from './context/ExpenseEditorContext.jsx';
import AppLayout from './components/AppLayout.jsx';
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Expenses = lazy(() => import('./pages/Expenses.jsx'));
const Categories = lazy(() => import('./pages/Categories.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function FullPageLoader() {
    return (
        <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
        </Box>
    );
}

/** Logged-in area: sidebar layout + the shared add/edit expense dialog */
function RequireAuth() {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <FullPageLoader />;
    if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
    return (
        <ExpenseEditorProvider>
            <AppLayout />
        </ExpenseEditorProvider>
    );
}

/** Only for visitors; logged-in users go to the dashboard */
function GuestOnly() {
    const { user, loading } = useAuth();
    if (loading) return <FullPageLoader />;
    return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

export default function App() {
    return (
        <Suspense fallback={<FullPageLoader />}>
            <Routes>
                <Route element={<GuestOnly />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>
                <Route element={<RequireAuth />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/expenses" element={<Expenses />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </Suspense>
    );
}
