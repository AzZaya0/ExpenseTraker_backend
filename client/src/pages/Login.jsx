import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage, validationErrors } from '../api.js';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [values, setValues] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [failure, setFailure] = useState(null);
    const [busy, setBusy] = useState(false);

    const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

    const submit = async (event, credentials = values) => {
        event?.preventDefault();
        setBusy(true);
        setErrors({});
        setFailure(null);
        try {
            await login(credentials);
            const from = location.state?.from;
            navigate(from ? from.pathname + from.search : '/dashboard', { replace: true });
        } catch (error) {
            const fieldErrors = validationErrors(error);
            setErrors(fieldErrors);
            if (Object.keys(fieldErrors).length === 0) setFailure(errorMessage(error));
            setBusy(false);
        }
    };

    const useDemo = () => {
        const demo = { email: 'demo@example.com', password: 'password' };
        setValues(demo);
        submit(null, demo);
    };

    return (
        <AuthLayout title="Welcome back" subtitle="Log in to see your spending.">
            <Stack component="form" onSubmit={submit} spacing={2.5} noValidate>
                {failure && <Alert severity="error">{failure}</Alert>}
                <TextField label="Email" name="email" type="email" value={values.email} onChange={change} autoFocus autoComplete="email"
                           error={Boolean(errors.email)} helperText={errors.email} fullWidth />
                <PasswordField label="Password" name="password" value={values.password} onChange={change} autoComplete="current-password"
                               error={Boolean(errors.password)} helperText={errors.password} fullWidth />
                <Button type="submit" variant="contained" size="large" disabled={busy} fullWidth>
                    {busy ? 'Logging in…' : 'Log in'}
                </Button>
                {import.meta.env.DEV && (
                    <>
                        <Divider>or</Divider>
                        <Button variant="outlined" size="large" onClick={useDemo} disabled={busy} fullWidth>
                            Try the demo account
                        </Button>
                    </>
                )}
            </Stack>
            <Typography color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
                New here? <Link component={RouterLink} to="/register" sx={{ fontWeight: 600 }}>Create an account</Link>
            </Typography>
        </AuthLayout>
    );
}
