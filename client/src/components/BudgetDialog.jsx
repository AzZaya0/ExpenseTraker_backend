import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import api, { errorMessage, validationErrors } from '../api.js';
import { monthLabel } from '../format.js';
import { useNotify } from '../context/NotifyContext.jsx';
import { useInvalidate } from '../queries.js';

export default function BudgetDialog({ open, month, current, onClose }) {
    const notify = useNotify();
    const invalidate = useInvalidate();
    const [amount, setAmount] = useState('');
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setAmount(current ?? '');
            setError(null);
            setSaving(false);
        }
    }, [open, current]);

    const save = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            await api.put('/budget', { month, amount });
            notify(`Budget for ${monthLabel(month)} saved`);
            invalidate('dashboard');
            onClose();
        } catch (err) {
            setError(validationErrors(err).amount ?? errorMessage(err));
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
                slotProps={{ paper: { component: 'form', onSubmit: save, noValidate: true } }}>
            <DialogTitle>{current === null ? 'Set' : 'Edit'} monthly budget</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ mb: 2.5 }}>
                    How much do you want to spend at most in {monthLabel(month)}? We'll warn you at 80%.
                </DialogContentText>
                <TextField label="Budget" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus fullWidth
                           error={Boolean(error)} helperText={error}
                           slotProps={{
                               input: { startAdornment: <InputAdornment position="start">£</InputAdornment> },
                               htmlInput: { step: '0.01', min: '0', inputMode: 'decimal' },
                           }} />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button color="inherit" onClick={onClose}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={saving || amount === ''}>Save budget</Button>
            </DialogActions>
        </Dialog>
    );
}
