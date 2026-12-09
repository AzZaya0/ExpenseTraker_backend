import { useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import api, { errorMessage, validationErrors } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useColorMode } from '../context/ColorModeContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { initials } from '../format.js';
import PageHeader from '../components/PageHeader.jsx';
import PasswordField from '../components/PasswordField.jsx';

/** Shared form state + submit handling for the two forms on this page */
function useForm(initial, submitFn) {
    const notify = useNotify();
    const [values, setValues] = useState(initial);
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);

    const field = (name) => ({
        name, value: values[name], fullWidth: true,
        onChange: (e) => setValues({ ...values, [name]: e.target.value }),
        error: Boolean(errors[name]), helperText: errors[name],
    });

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setErrors({});
        try {
            await submitFn(values, setValues);
        } catch (error) {
            const fieldErrors = validationErrors(error);
            setErrors(fieldErrors);
            if (Object.keys(fieldErrors).length === 0) notify(errorMessage(error), 'error');
        } finally {
            setBusy(false);
        }
    };

    return { values, field, submit, busy };
}

export default function Profile() {
    const { user, setUser } = useAuth();
    const { mode, toggle } = useColorMode();
    const notify = useNotify();

    const profile = useForm({ name: user.name, email: user.email }, async (values) => {
        const { data } = await api.put('/user', values);
        setUser(data.data);
        notify('Profile updated');
    });

    const password = useForm({ current_password: '', password: '', password_confirmation: '' }, async (values, setValues) => {
        await api.put('/user/password', values);
        setValues({ current_password: '', password: '', password_confirmation: '' });
        notify('Password changed. Other devices have been signed out.');
    });

    const profileChanged = profile.values.name !== user.name || profile.values.email !== user.email;

    return (
        <>
            <PageHeader title="Profile" subtitle="Manage your account and preferences." />

            <Card sx={{ mb: 2.5, overflow: 'hidden' }}>
                <Box sx={{ height: 96, background: 'linear-gradient(120deg, #4338CA 0%, #6366F1 50%, #14B8A6 120%)' }} />
                <CardContent sx={{ display: 'flex', alignItems: 'flex-start', gap: 2.5, p: 2.5, '&:last-child': { pb: 2.5 } }}>
                    <Avatar sx={{ width: 88, height: 88, fontSize: 32, mt: -7, bgcolor: 'primary.main', color: '#fff', border: 4, borderColor: 'background.paper' }}>
                        {initials(user.name)}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="h5" noWrap>{user.name}</Typography>
                        <Typography color="text.secondary">{user.email}</Typography>
                    </Box>
                </CardContent>
            </Card>

            <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card component="form" onSubmit={profile.submit} noValidate sx={{ height: '100%' }}>
                        <CardHeader title="Personal details" subheader="Your name and the email you log in with." />
                        <CardContent>
                            <Stack spacing={2.5}>
                                <TextField label="Full name" autoComplete="name" {...profile.field('name')} />
                                <TextField label="Email" type="email" autoComplete="email" {...profile.field('email')} />
                                <Box><Button type="submit" variant="contained" disabled={profile.busy || !profileChanged}>Save changes</Button></Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card component="form" onSubmit={password.submit} noValidate sx={{ height: '100%' }}>
                        <CardHeader title="Change password" subheader="You'll stay signed in here; other devices are signed out." />
                        <CardContent>
                            <Stack spacing={2.5}>
                                <PasswordField label="Current password" autoComplete="current-password" {...password.field('current_password')} />
                                <PasswordField label="New password" autoComplete="new-password" {...password.field('password')}
                                               helperText={password.field('password').helperText ?? 'At least 8 characters'} />
                                <PasswordField label="Confirm new password" autoComplete="new-password" {...password.field('password_confirmation')} />
                                <Box>
                                    <Button type="submit" variant="contained"
                                            disabled={password.busy || !password.values.current_password || !password.values.password}>
                                        Update password
                                    </Button>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={12}>
                    <Card>
                        <CardHeader title="Preferences" />
                        <CardContent>
                            <Divider sx={{ mb: 2 }} />
                            <FormControlLabel
                                control={<Switch checked={mode === 'dark'} onChange={toggle} />}
                                label={<Box><Typography>Dark mode</Typography><Typography variant="body2" color="text.secondary">Easier on the eyes at night.</Typography></Box>}
                                sx={{ alignItems: 'flex-start', '& .MuiSwitch-root': { mt: -0.5 } }}
                            />
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </>
    );
}
