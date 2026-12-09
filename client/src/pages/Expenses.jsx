import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import ListItemIcon from '@mui/material/ListItemIcon';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import FileDownloadRoundedIcon from '@mui/icons-material/FileDownloadRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import FilterAltOffRoundedIcon from '@mui/icons-material/FilterAltOffRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import api, { errorMessage } from '../api.js';
import { useExpenseEditor } from '../context/ExpenseEditorContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { CategoryAvatar, CategoryChip } from '../categories.jsx';
import { formatDate, formatMoney, monthLabel, plural, recentMonths } from '../format.js';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';

const FILTERS = ['month', 'category_id', 'search'];
const PAGE_SIZES = [10, 15, 25, 50];
const MONTHS = recentMonths(24);

export default function Expenses() {
    const { openNew, openEdit, remove, version } = useExpenseEditor();
    const notify = useNotify();
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.toString();

    const filters = useMemo(() => Object.fromEntries(
        FILTERS.map((key) => [key, searchParams.get(key) ?? '']).filter(([, v]) => v !== ''),
    ), [searchParams]);
    const page = Number(searchParams.get('page') ?? 1);
    const perPage = Number(searchParams.get('per_page') ?? 15);
    const hasFilters = Object.keys(filters).length > 0;

    const [search, setSearch] = useState(filters.search ?? '');
    const [categories, setCategories] = useState([]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);

    /** Change some URL params; any filter change goes back to page 1 */
    const update = (changes, { keepPage = false } = {}) => {
        const next = new URLSearchParams(searchParams);
        Object.entries(changes).forEach(([key, value]) => (value === '' || value == null ? next.delete(key) : next.set(key, value)));
        if (!keepPage) next.delete('page');
        setSearchParams(next);
    };

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        api.get(`/expenses?${query}`)
            .then(({ data }) => {
                if (cancelled) return;
                // If a delete emptied the last page, step back one
                if (data.data.length === 0 && data.meta.current_page > 1) update({ page: data.meta.last_page }, { keepPage: true });
                else setResult(data);
            })
            .catch((error) => notify(errorMessage(error), 'error'))
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, [query, version]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        api.get('/categories').then(({ data }) => setCategories(data.data));
    }, [version]);

    // Search as you type, after a short pause
    useEffect(() => {
        if (search === (filters.search ?? '')) return undefined;
        const timer = setTimeout(() => update({ search: search.trim() }), 350);
        return () => clearTimeout(timer);
    }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

    // Keep the search box in step with the URL (back/forward, clear)
    useEffect(() => setSearch(filters.search ?? ''), [filters.search]);

    /** The CSV needs the auth token, so download it with axios rather than a plain link */
    const exportCsv = async () => {
        setExporting(true);
        try {
            const response = await api.get('/expenses/export', { params: filters, responseType: 'blob' });
            const name = /filename="?([^"]+)"?/.exec(response.headers['content-disposition'] ?? '')?.[1] ?? 'expenses.csv';
            const url = URL.createObjectURL(response.data);
            Object.assign(document.createElement('a'), { href: url, download: name }).click();
            URL.revokeObjectURL(url);
            notify('Export downloaded');
        } catch (error) {
            notify(errorMessage(error), 'error');
        } finally {
            setExporting(false);
        }
    };

    const total = result?.meta.total ?? 0;
    const rows = result?.data ?? [];

    return (
        <>
            <PageHeader
                title="Expenses"
                subtitle="Search, filter and manage everything you've spent."
                actions={(
                    <>
                        <Button variant="outlined" color="inherit" startIcon={<FileDownloadRoundedIcon />} onClick={exportCsv}
                                disabled={exporting || total === 0} sx={{ borderColor: 'divider' }}>
                            {exporting ? 'Exporting…' : 'Export CSV'}
                        </Button>
                        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openNew()}
                                sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
                            Add expense
                        </Button>
                    </>
                )}
            />

            <Card sx={{ position: 'relative' }}>
                {loading && result && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, borderRadius: 0 }} />}

                {/* Filters */}
                <Box sx={{ p: 2, display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '2fr 1fr 1fr auto' }, alignItems: 'center' }}>
                    <TextField
                        size="small" placeholder="Search by title…" value={search} onChange={(e) => setSearch(e.target.value)}
                        sx={{ gridColumn: { sm: '1 / -1', md: 'auto' } }}
                        slotProps={{
                            input: {
                                startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment>,
                                endAdornment: search && (
                                    <InputAdornment position="end">
                                        <IconButton size="small" onClick={() => setSearch('')} aria-label="Clear search"><CloseRoundedIcon fontSize="small" /></IconButton>
                                    </InputAdornment>
                                ),
                            },
                            htmlInput: { maxLength: 100 },
                        }}
                    />
                    <TextField select size="small" label="Month" slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }} value={filters.month ?? ''} onChange={(e) => update({ month: e.target.value })}>
                        <MenuItem value="">All time</MenuItem>
                        {MONTHS.map((m) => <MenuItem key={m} value={m}>{monthLabel(m)}</MenuItem>)}
                    </TextField>
                    <TextField select size="small" label="Category" slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }} value={filters.category_id ?? ''} onChange={(e) => update({ category_id: e.target.value })}>
                        <MenuItem value="">All categories</MenuItem>
                        {categories.map((c) => (
                            <MenuItem key={c.id} value={String(c.id)}>
                                <ListItemIcon sx={{ minWidth: 36 }}><CategoryAvatar name={c.name} size={24} /></ListItemIcon>
                                {c.name}
                            </MenuItem>
                        ))}
                    </TextField>
                    <Button color="inherit" startIcon={<FilterAltOffRoundedIcon />} disabled={!hasFilters}
                            onClick={() => setSearchParams(perPage !== 15 ? { per_page: perPage } : {})}>
                        Clear
                    </Button>
                </Box>

                <Divider />

                {/* Summary */}
                <Box sx={{ px: 2, py: 1.5, display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <Typography variant="body2" color="text.secondary">
                        {result ? plural(total, 'expense') : <Skeleton width={80} />}{hasFilters && result ? ' match your filters' : ''}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Total{' '}
                        <Box component="span" sx={{ color: 'text.primary', fontWeight: 700, fontSize: '1rem', fontVariantNumeric: 'tabular-nums' }}>
                            {result ? formatMoney(result.filtered_total) : '…'}
                        </Box>
                    </Typography>
                </Box>

                {/* Table */}
                {!result ? (
                    <Box sx={{ px: 2, pb: 2 }}>{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} height={60} />)}</Box>
                ) : rows.length === 0 ? (
                    hasFilters ? (
                        <EmptyState icon={SearchOffRoundedIcon} title="No matching expenses"
                                    description="Try a different search, month or category."
                                    action={<Button onClick={() => setSearchParams({})}>Clear filters</Button>} />
                    ) : (
                        <EmptyState icon={ReceiptLongRoundedIcon} title="No expenses yet"
                                    description="Every expense you add will show up here."
                                    action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openNew()}>Add your first expense</Button>} />
                    )
                ) : (
                    <>
                        <TableContainer>
                            <Table sx={{ minWidth: { md: 720 } }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Expense</TableCell>
                                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Category</TableCell>
                                        <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Date</TableCell>
                                        <TableCell align="right">Amount</TableCell>
                                        <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' }, width: 110 }} />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map((expense) => (
                                        <TableRow key={expense.id} hover onClick={() => openEdit(expense)} sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, minWidth: 0 }}>
                                                    <CategoryAvatar name={expense.category?.name} size={38} />
                                                    <Box sx={{ minWidth: 0 }}>
                                                        <Typography variant="subtitle2" noWrap>{expense.title}</Typography>
                                                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: { xs: 180, sm: 280, lg: 420 } }}>
                                                            <Box component="span" sx={{ display: { sm: 'none' } }}>{formatDate(expense.spent_on)}{expense.notes ? ' · ' : ''}</Box>
                                                            {expense.notes}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                                <CategoryChip name={expense.category?.name} />
                                            </TableCell>
                                            <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, whiteSpace: 'nowrap', color: 'text.secondary' }}>
                                                {formatDate(expense.spent_on)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                                                {formatMoney(expense.amount)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' }, whiteSpace: 'nowrap' }}
                                                       onClick={(e) => e.stopPropagation()}>
                                                <Tooltip title="Edit">
                                                    <IconButton size="small" onClick={() => openEdit(expense)}><EditRoundedIcon fontSize="small" /></IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete">
                                                    <IconButton size="small" color="error" onClick={() => remove(expense)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <Divider />
                        <TablePagination
                            component="div"
                            count={total}
                            page={Math.max(0, page - 1)}
                            rowsPerPage={perPage}
                            rowsPerPageOptions={PAGE_SIZES}
                            onPageChange={(_e, p) => update({ page: p + 1 }, { keepPage: true })}
                            onRowsPerPageChange={(e) => update({ per_page: e.target.value === '15' ? '' : e.target.value })}
                            labelRowsPerPage="Per page"
                            sx={{ '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'flex-end', rowGap: 1 } }}
                        />
                    </>
                )}
            </Card>
        </>
    );
}
