import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import api, { errorMessage } from '../api.js';
import { useConfirm } from '../context/ConfirmContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { CategoryAvatar, categoryStyle } from '../categories.jsx';
import { formatMoney, plural } from '../format.js';
import { useCategories, useInvalidate } from '../queries.js';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import CategoryDialog from '../components/CategoryDialog.jsx';

export default function Categories() {
    const navigate = useNavigate();
    const theme = useTheme();
    const confirm = useConfirm();
    const notify = useNotify();
    const invalidate = useInvalidate();
    // Cached list shows instantly and refreshes in the background
    const { data: categories = null, isError, refetch } = useCategories();
    const [sort, setSort] = useState('total');
    const [dialog, setDialog] = useState({ open: false, category: null });
    const [menu, setMenu] = useState({ anchor: null, category: null });

    const grandTotal = useMemo(() => (categories ?? []).reduce((sum, c) => sum + c.expenses_total, 0), [categories]);
    const sorted = useMemo(() => [...(categories ?? [])].sort((a, b) => (
        sort === 'total' ? b.expenses_total - a.expenses_total || a.name.localeCompare(b.name) : a.name.localeCompare(b.name)
    )), [categories, sort]);

    const closeMenu = () => setMenu({ anchor: null, category: null });

    const remove = async (category) => {
        closeMenu();
        const ok = await confirm({
            title: `Delete "${category.name}"?`,
            message: category.expenses_count
                ? `Its ${plural(category.expenses_count, 'expense')} will be kept and marked as Uncategorised.`
                : 'This category has no expenses.',
        });
        if (!ok) return;
        try {
            await api.delete(`/categories/${category.id}`);
            notify('Category deleted');
            invalidate(); // its expenses are now Uncategorised everywhere
        } catch (error) {
            notify(errorMessage(error), 'error');
        }
    };

    return (
        <>
            <PageHeader
                title="Categories"
                subtitle="Group your spending the way that makes sense to you."
                actions={(
                    <>
                        {categories?.length > 1 && (
                            <ToggleButtonGroup size="small" exclusive value={sort} onChange={(_e, v) => v && setSort(v)}>
                                <ToggleButton value="total" sx={{ px: 1.5 }}>Top spend</ToggleButton>
                                <ToggleButton value="name" sx={{ px: 1.5 }}>A–Z</ToggleButton>
                            </ToggleButtonGroup>
                        )}
                        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialog({ open: true, category: null })}>
                            New category
                        </Button>
                    </>
                )}
            />

            {categories === null && isError ? (
                <Card>
                    <EmptyState icon={CategoryRoundedIcon} title="Couldn't load your categories"
                                description="Check your connection and try again."
                                action={<Button variant="contained" onClick={() => refetch()}>Try again</Button>} />
                </Card>
            ) : categories === null ? (
                <Grid container spacing={2.5}>
                    {Array.from({ length: 6 }, (_, i) => (
                        <Grid key={i} size={{ xs: 12, sm: 6, lg: 4 }}><Skeleton variant="rounded" height={170} /></Grid>
                    ))}
                </Grid>
            ) : categories.length === 0 ? (
                <Card>
                    <EmptyState icon={CategoryRoundedIcon} title="No categories yet"
                                description="Create categories like Food, Rent or Travel to see where your money goes."
                                action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialog({ open: true, category: null })}>New category</Button>} />
                </Card>
            ) : (
                <Grid container spacing={2.5}>
                    {sorted.map((category) => {
                        const { color } = categoryStyle(category.name, theme.palette.mode);
                        const share = grandTotal ? (category.expenses_total / grandTotal) * 100 : 0;
                        return (
                            <Grid key={category.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                                <Card sx={{ height: '100%', position: 'relative', transition: 'border-color .2s, transform .2s',
                                            '&:hover': { borderColor: alpha(color, 0.5), transform: 'translateY(-2px)' } }}>
                                    <CardActionArea onClick={() => navigate(`/expenses?category_id=${category.id}`)} sx={{ height: '100%' }}>
                                        <CardContent sx={{ p: 2.5 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4 }}>
                                                <CategoryAvatar name={category.name} size={48} />
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography variant="subtitle1" noWrap>{category.name}</Typography>
                                                    <Typography variant="body2" color="text.secondary">{plural(category.expenses_count, 'expense')}</Typography>
                                                </Box>
                                            </Box>
                                            <Typography variant="h5" sx={{ mt: 2.5, fontVariantNumeric: 'tabular-nums' }}>
                                                {formatMoney(category.expenses_total)}
                                            </Typography>
                                            <LinearProgress variant="determinate" value={share}
                                                            sx={{ mt: 1.5, height: 6, bgcolor: alpha(color, 0.12), '& .MuiLinearProgress-bar': { bgcolor: color } }} />
                                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block' }}>
                                                {share.toFixed(share > 0 && share < 1 ? 1 : 0)}% of all spending
                                            </Typography>
                                        </CardContent>
                                    </CardActionArea>
                                    <IconButton size="small" aria-label={`Options for ${category.name}`}
                                                onClick={(e) => setMenu({ anchor: e.currentTarget, category })}
                                                sx={{ position: 'absolute', top: 12, right: 12 }}>
                                        <MoreVertRoundedIcon fontSize="small" />
                                    </IconButton>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            )}

            <Menu anchorEl={menu.anchor} open={Boolean(menu.anchor)} onClose={closeMenu}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <MenuItem onClick={() => { navigate(`/expenses?category_id=${menu.category.id}`); closeMenu(); }}>
                    <ListItemIcon><ReceiptLongRoundedIcon fontSize="small" /></ListItemIcon> View expenses
                </MenuItem>
                <MenuItem onClick={() => { setDialog({ open: true, category: menu.category }); closeMenu(); }}>
                    <ListItemIcon><EditRoundedIcon fontSize="small" /></ListItemIcon> Rename
                </MenuItem>
                <MenuItem onClick={() => remove(menu.category)} sx={{ color: 'error.main' }}>
                    <ListItemIcon><DeleteOutlineRoundedIcon fontSize="small" color="error" /></ListItemIcon> Delete
                </MenuItem>
            </Menu>

            <CategoryDialog open={dialog.open} category={dialog.category}
                            onClose={() => setDialog((d) => ({ ...d, open: false }))} />
        </>
    );
}
