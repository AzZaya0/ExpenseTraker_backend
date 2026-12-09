import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import ListItemIcon from '@mui/material/ListItemIcon';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import api, { errorMessage, validationErrors } from '../api.js';
import { today } from '../format.js';
import { CategoryAvatar } from '../categories.jsx';
import { useNotify } from './NotifyContext.jsx';
import { useConfirm } from './ConfirmContext.jsx';

const ExpenseEditorContext = createContext(null);

const EMPTY = { title: '', amount: '', spent_on: '', category_id: '', notes: '' };

/**
 * One add/edit expense dialog for the whole app.
 *   const { openNew, openEdit, remove, version } = useExpenseEditor();
 * `version` goes up after every save or delete, so pages can reload their data.
 */
export function ExpenseEditorProvider({ children }) {
    const notify = useNotify();
    const confirm = useConfirm();
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null); // the expense being edited, or null when adding
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [failure, setFailure] = useState(null);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState([]);
    const [version, setVersion] = useState(0);

    const refresh = useCallback(() => setVersion((v) => v + 1), []);

    useEffect(() => {
        if (open) api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
    }, [open]);

    const show = (expense, defaults = {}) => {
        setEditing(expense);
        setValues(expense
            ? {
                title: expense.title,
                amount: String(expense.amount),
                spent_on: expense.spent_on,
                category_id: expense.category_id ?? '',
                notes: expense.notes ?? '',
            }
            : { ...EMPTY, spent_on: today(), ...defaults });
        setErrors({});
        setFailure(null);
        setSaving(false);
        setOpen(true);
    };

    const openNew = useCallback((defaults) => show(null, defaults), []); // eslint-disable-line react-hooks/exhaustive-deps
    const openEdit = useCallback((expense) => show(expense), []); // eslint-disable-line react-hooks/exhaustive-deps

    const remove = useCallback(async (expense) => {
        const ok = await confirm({
            title: 'Delete expense?',
            message: `"${expense.title}" will be removed permanently.`,
        });
        if (!ok) return false;
        try {
            await api.delete(`/expenses/${expense.id}`);
            notify('Expense deleted');
            refresh();
            return true;
        } catch (error) {
            notify(errorMessage(error), 'error');
            return false;
        }
    }, [confirm, notify, refresh]);

    const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

    const save = async (event) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setFailure(null);
        const payload = {
            ...values,
            category_id: values.category_id === '' ? null : Number(values.category_id),
            notes: values.notes.trim() || null,
        };
        try {
            if (editing) await api.put(`/expenses/${editing.id}`, payload);
            else await api.post('/expenses', payload);
            notify(editing ? 'Expense updated' : 'Expense added');
            setOpen(false);
            refresh();
        } catch (error) {
            const fieldErrors = validationErrors(error);
            setErrors(fieldErrors);
            if (Object.keys(fieldErrors).length === 0) setFailure(errorMessage(error));
            setSaving(false);
        }
    };

    const deleteFromDialog = async () => {
        if (await remove(editing)) setOpen(false);
    };

    const fieldProps = (name) => ({
        name,
        value: values[name],
        onChange: change,
        error: Boolean(errors[name]),
        helperText: errors[name],
        fullWidth: true,
    });

    return (
        <ExpenseEditorContext.Provider value={{ openNew, openEdit, remove, refresh, version }}>
            {children}
            <Dialog open={open} onClose={() => !saving && setOpen(false)} fullWidth maxWidth="sm" fullScreen={fullScreen}
                    slotProps={{ paper: { component: 'form', onSubmit: save, noValidate: true } }}>
                <DialogTitle sx={{ pr: 7 }}>
                    {editing ? 'Edit expense' : 'New expense'}
                    <IconButton onClick={() => setOpen(false)} sx={{ position: 'absolute', right: 12, top: 12 }} aria-label="Close">
                        <CloseRoundedIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    {failure && <Alert severity="error" sx={{ mb: 2 }}>{failure}</Alert>}
                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField {...fieldProps('amount')} label="Amount" type="number" autoFocus required
                                       slotProps={{
                                           input: { startAdornment: <InputAdornment position="start">£</InputAdornment> },
                                           htmlInput: { step: '0.01', min: '0.01', inputMode: 'decimal' },
                                       }} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField {...fieldProps('spent_on')} label="Date" type="date" required
                                       slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today() } }} />
                        </Grid>
                        <Grid size={12}>
                            <TextField {...fieldProps('title')} label="What was it for?" placeholder="e.g. Weekly shop" required
                                       slotProps={{ htmlInput: { maxLength: 100 } }} />
                        </Grid>
                        <Grid size={12}>
                            <TextField {...fieldProps('category_id')} select label="Category"
                                       slotProps={{ select: { renderValue: (id) => {
                                           const category = categories.find((c) => c.id === Number(id));
                                           return (
                                               <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                   <CategoryAvatar name={category?.name} size={24} />
                                                   {category?.name ?? 'Uncategorised'}
                                               </Box>
                                           );
                                       }, displayEmpty: true } }}>
                                <MenuItem value="">
                                    <ListItemIcon><CategoryAvatar name={null} size={28} /></ListItemIcon>
                                    Uncategorised
                                </MenuItem>
                                {categories.map((category) => (
                                    <MenuItem key={category.id} value={category.id}>
                                        <ListItemIcon><CategoryAvatar name={category.name} size={28} /></ListItemIcon>
                                        {category.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid size={12}>
                            <TextField {...fieldProps('notes')} label="Notes (optional)" multiline minRows={3}
                                       slotProps={{ htmlInput: { maxLength: 1000 } }} />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    {editing && (
                        <Button color="error" startIcon={<DeleteOutlineRoundedIcon />} onClick={deleteFromDialog} sx={{ mr: 'auto' }}>
                            Delete
                        </Button>
                    )}
                    <Button color="inherit" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button type="submit" variant="contained" disabled={saving}>
                        {saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
                    </Button>
                </DialogActions>
            </Dialog>
        </ExpenseEditorContext.Provider>
    );
}

export const useExpenseEditor = () => useContext(ExpenseEditorContext);
