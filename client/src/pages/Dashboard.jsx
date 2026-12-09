import { useEffect, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { PieChart } from '@mui/x-charts/PieChart';
import { BarChart } from '@mui/x-charts/BarChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import DonutLargeRoundedIcon from '@mui/icons-material/DonutLargeRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useExpenseEditor } from '../context/ExpenseEditorContext.jsx';
import { categoryStyle } from '../categories.jsx';
import { currentMonth, daysCounted, daysInMonth, formatCompactMoney, formatMoney, monthLabel, plural } from '../format.js';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import MonthSwitcher from '../components/MonthSwitcher.jsx';
import BudgetDialog from '../components/BudgetDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ExpenseListItem from '../components/ExpenseListItem.jsx';

function greeting() {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

function PieCenterLabel({ primary, secondary }) {
    const { width, height, left, top } = useDrawingArea();
    const theme = useTheme();
    const x = left + width / 2;
    const y = top + height / 2;
    return (
        <>
            <text x={x} y={y - 9} textAnchor="middle" dominantBaseline="central"
                  style={{ fontSize: 20, fontWeight: 700, fill: theme.palette.text.primary }}>{primary}</text>
            <text x={x} y={y + 14} textAnchor="middle" dominantBaseline="central"
                  style={{ fontSize: 12, fill: theme.palette.text.secondary }}>{secondary}</text>
        </>
    );
}

/** Spending change vs the previous month. Spending less is good, so down is green. */
function Trend({ current, previous, previousLabel }) {
    if (!previous) {
        return <Typography variant="body2" color="text.secondary">No spending in {previousLabel}</Typography>;
    }
    const change = ((current - previous) / previous) * 100;
    const up = change > 0;
    return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Chip size="small" color={up ? 'error' : 'success'} variant="outlined"
                  icon={up ? <TrendingUpRoundedIcon /> : <TrendingDownRoundedIcon />}
                  label={`${Math.abs(change).toFixed(0)}%`} sx={{ fontWeight: 600 }} />
            <Typography variant="body2" color="text.secondary">vs {previousLabel}</Typography>
        </Stack>
    );
}

export default function Dashboard() {
    const theme = useTheme();
    const { user } = useAuth();
    const { openNew, openEdit, version } = useExpenseEditor();
    const [searchParams, setSearchParams] = useSearchParams();
    const month = searchParams.get('month') ?? currentMonth();
    const [data, setData] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [budgetOpen, setBudgetOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        api.get('/dashboard', { params: { month } }).then(({ data }) => !cancelled && setData(data));
        return () => { cancelled = true; };
    }, [month, version, reloadKey]);

    const loading = !data || data.month !== month;
    const total = data?.total ?? 0;
    const budget = data?.budget ?? null;
    const percent = budget ? Math.round((total / budget) * 100) : 0;
    const over = budget !== null && total > budget;
    const budgetColor = over ? 'error' : percent >= 80 ? 'warning' : 'success';
    const days = daysCounted(month);
    const previous = data?.monthly?.[4];

    const categories = (data?.by_category ?? []).map((c) => ({ ...c, color: categoryStyle(c.name).color }));
    const monthly = data?.monthly ?? [];

    return (
        <>
            <PageHeader
                title={`${greeting()}, ${user.name.split(' ')[0]}`}
                subtitle={`Here's your spending for ${monthLabel(month)}.`}
                actions={(
                    <>
                        <MonthSwitcher month={month} onChange={(m) => setSearchParams(m === currentMonth() ? {} : { month: m })} />
                        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openNew()}
                                sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
                            Add expense
                        </Button>
                    </>
                )}
            />

            {!loading && over && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    <AlertTitle>Over budget</AlertTitle>
                    You've spent <strong>{formatMoney(total - budget)}</strong> more than your {formatMoney(budget)} budget for {monthLabel(month)}.
                </Alert>
            )}
            {!loading && !over && budget > 0 && percent >= 80 && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    <AlertTitle>Getting close</AlertTitle>
                    You've used {percent}% of your budget for {monthLabel(month)} — {formatMoney(budget - total)} left.
                </Alert>
            )}

            <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <StatCard label={month === currentMonth() ? 'Spent this month' : 'Total spent'} value={formatMoney(total)} icon={PaymentsRoundedIcon} loading={loading}>
                        {previous && <Trend current={total} previous={previous.total} previousLabel={previous.label.split(' ')[0]} />}
                    </StatCard>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <StatCard label="Monthly budget" value={budget === null ? 'Not set' : formatMoney(budget)}
                              valueColor={budget === null ? 'text.secondary' : undefined}
                              icon={SavingsRoundedIcon} color="secondary" loading={loading}>
                        {budget === null ? (
                            <Button size="small" variant="outlined" onClick={() => setBudgetOpen(true)} startIcon={<AddRoundedIcon />}>
                                Set a budget
                            </Button>
                        ) : (
                            <>
                                <LinearProgress variant="determinate" value={Math.min(100, percent)} color={budgetColor} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                                    <Typography variant="body2" color="text.secondary">{percent}% used</Typography>
                                    <Button size="small" startIcon={<EditRoundedIcon />} onClick={() => setBudgetOpen(true)} sx={{ py: 0 }}>
                                        Edit
                                    </Button>
                                </Box>
                            </>
                        )}
                    </StatCard>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <StatCard label={over ? 'Over budget by' : 'Left to spend'} icon={AccountBalanceWalletRoundedIcon}
                              color={budget === null ? 'primary' : budgetColor} loading={loading}
                              value={budget === null ? '—' : formatMoney(Math.abs(budget - total))}
                              valueColor={budget === null ? 'text.secondary' : `${budgetColor}.main`}>
                        <Typography variant="body2" color="text.secondary">
                            {budget === null
                                ? 'Set a budget to track this'
                                : over ? 'Try to cut back for the rest of the month' : month === currentMonth() && days
                                    ? `About ${formatMoney((budget - total) / (daysInMonth(month) - days + 1))} a day for the rest of the month`
                                    : 'Unspent budget'}
                        </Typography>
                    </StatCard>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                    <StatCard label="Daily average" value={formatMoney(days ? total / days : 0)} icon={CalendarMonthRoundedIcon}
                              color="warning" loading={loading}>
                        <Typography variant="body2" color="text.secondary">
                            {plural(data?.count ?? 0, 'expense')} over {plural(days, 'day')}
                        </Typography>
                    </StatCard>
                </Grid>
            </Grid>

            <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
                <Grid size={{ xs: 12, lg: 5 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardHeader title="Spending by category" subheader={monthLabel(month)} />
                        <CardContent>
                            {loading ? (
                                <Skeleton variant="circular" width={200} height={200} sx={{ mx: 'auto' }} />
                            ) : categories.length === 0 ? (
                                <EmptyState compact icon={DonutLargeRoundedIcon} title="Nothing spent yet"
                                            description="Your category breakdown will appear here." />
                            ) : (
                                <>
                                    <PieChart
                                        height={220}
                                        hideLegend
                                        series={[{
                                            data: categories.map((c, i) => ({ id: i, value: c.total, label: c.name, color: c.color })),
                                            innerRadius: 72, outerRadius: 104, paddingAngle: 2, cornerRadius: 6,
                                            highlightScope: { fade: 'global', highlight: 'item' },
                                            valueFormatter: (item) => formatMoney(item.value),
                                        }]}
                                    >
                                        <PieCenterLabel primary={total >= 10000 ? formatCompactMoney(total) : formatMoney(total)} secondary="total spent" />
                                    </PieChart>
                                    <Stack spacing={1.25} sx={{ mt: 2 }}>
                                        {categories.map((c) => (
                                            <Box key={c.name} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: c.color, flexShrink: 0 }} />
                                                <Typography variant="body2" sx={{ flexGrow: 1 }} noWrap>{c.name}</Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ width: 44, textAlign: 'right' }}>
                                                    {total ? Math.round((c.total / total) * 100) : 0}%
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 600, width: 84, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                                                    {formatMoney(c.total)}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Stack>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 12, lg: 7 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardHeader title="Monthly trend" subheader="Total spent over the last 6 months" />
                        <CardContent>
                            {loading ? (
                                <Skeleton variant="rounded" height={400} />
                            ) : (
                                <BarChart
                                    height={400}
                                    hideLegend
                                    borderRadius={8}
                                    grid={{ horizontal: true }}
                                    margin={{ left: 0, right: 8 }}
                                    xAxis={[{
                                        scaleType: 'band',
                                        data: monthly.map((m) => m.label),
                                        valueFormatter: (value, context) => (context.location === 'tick' ? value.split(' ')[0] : value),
                                        colorMap: {
                                            type: 'ordinal',
                                            values: monthly.map((m) => m.label),
                                            colors: monthly.map((_, i) => (i === monthly.length - 1
                                                ? theme.palette.primary.main
                                                : alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.4 : 0.25))),
                                        },
                                        disableLine: true, disableTicks: true,
                                    }]}
                                    yAxis={[{ valueFormatter: (v) => formatCompactMoney(v), disableLine: true, disableTicks: true, width: 56 }]}
                                    series={[{ data: monthly.map((m) => m.total), label: 'Spent', valueFormatter: (v) => formatMoney(v) }]}
                                />
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card>
                <CardHeader title="Recent activity" subheader="Your latest expenses"
                            action={<Button component={RouterLink} to="/expenses" size="small">View all</Button>}
                            sx={{ '& .MuiCardHeader-action': { alignSelf: 'center', m: 0 } }} />
                <CardContent sx={{ px: 1, '&:last-child': { pb: 1 } }}>
                    {loading ? (
                        <Stack spacing={1} sx={{ px: 2 }}>{[0, 1, 2].map((i) => <Skeleton key={i} height={56} />)}</Stack>
                    ) : data.recent.length === 0 ? (
                        <EmptyState compact icon={ReceiptLongRoundedIcon} title="No expenses yet"
                                    description="Add your first expense to start tracking."
                                    action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openNew()}>Add expense</Button>} />
                    ) : (
                        <List disablePadding>
                            {data.recent.map((expense) => (
                                <ExpenseListItem key={expense.id} expense={expense} onClick={() => openEdit(expense)} />
                            ))}
                        </List>
                    )}
                </CardContent>
            </Card>

            <BudgetDialog open={budgetOpen} month={month} current={budget} onClose={() => setBudgetOpen(false)}
                          onSaved={() => setReloadKey((k) => k + 1)} />
        </>
    );
}
