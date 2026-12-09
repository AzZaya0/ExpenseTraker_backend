import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { errorMessage, validationErrors } from '../api.js';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';

export default function Register() {
    const { register } = useAuth();
    const notify = useNotify();
    const navigate = useNavigate();
    const [values, setValues] = useState({ name: '', email: '', password: '', password_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [failure, setFailure] = useState(null);
    const [busy, setBusy] = useState(false);

    const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setErrors({});
        setFailure(null);
        try {
            const user = await register(values);
            notify(`Welcome, ${user.name}! We've added some starter categories for you.`);
            navigate('/dashboard', { replace: true });
        } catch (error) {
            const fieldErrors = validationErrors(error);
            setErrors(fieldErrors);
            if (Object.keys(fieldErrors).length === 0) setFailure(errorMessage(error));
            setBusy(false);
        }
    };

    const field = (name) => ({
        name, value: values[name], onChange: change, fullWidth: true,
        error: Boolean(errors[name]), helperText: errors[name],
    });

    return (
        <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
            <Stack component="form" onSubmit={submit} spacing={2.5} noValidate>
                {failure && <Alert severity="error">{failure}</Alert>}
                <TextField label="Full name" autoFocus autoComplete="name" {...field('name')} />
                <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
                <PasswordField label="Password" autoComplete="new-password" {...field('password')}
                               helperText={errors.password ?? 'At least 8 characters'} />
                <PasswordField label="Confirm password" autoComplete="new-password" {...field('password_confirmation')} />
                <Button type="submit" variant="contained" size="large" disabled={busy} fullWidth>
                    {busy ? 'Creating account…' : 'Create account'}
                </Button>
            </Stack>
            <Typography color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
                Already have an account? <Link component={RouterLink} to="/login" sx={{ fontWeight: 600 }}>Log in</Link>
            </Typography>
        </AuthLayout>
    );
}
