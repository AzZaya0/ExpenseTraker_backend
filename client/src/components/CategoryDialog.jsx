import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import api, { errorMessage, validationErrors } from '../api.js';
import { CategoryAvatar } from '../categories.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { useInvalidate } from '../queries.js';

/** Create a category, or rename `category` when given */
export default function CategoryDialog({ open, category, onClose }) {
    const notify = useNotify();
    const invalidate = useInvalidate();
    const [name, setName] = useState('');
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setName(category?.name ?? '');
            setError(null);
            setSaving(false);
        }
    }, [open, category]);

    const save = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            if (category) await api.put(`/categories/${category.id}`, { name: name.trim() });
            else await api.post('/categories', { name: name.trim() });
            notify(category ? 'Category renamed' : 'Category added');
            // A rename shows up on expenses and the dashboard too
            invalidate();
            onClose();
        } catch (err) {
            setError(validationErrors(err).name ?? errorMessage(err));
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
                slotProps={{ paper: { component: 'form', onSubmit: save, noValidate: true } }}>
            <DialogTitle>{category ? 'Rename category' : 'New category'}</DialogTitle>
            <DialogContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, mt: 0.5 }}>
                    <CategoryAvatar name={name.trim() || 'New'} size={48} />
                    <Typography variant="body2" color="text.secondary">
                        Icons and colours are picked from the name — try "Coffee", "Gym" or "Rent".
                    </Typography>
                </Box>
                <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} autoFocus fullWidth
                           error={Boolean(error)} helperText={error} slotProps={{ htmlInput: { maxLength: 50 } }} />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button color="inherit" onClick={onClose}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={saving || !name.trim()}>
                    {category ? 'Save' : 'Add category'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
