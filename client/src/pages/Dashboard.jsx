import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { PieChart } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import DonutLargeRoundedIcon from '@mui/icons-material/DonutLargeRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { useExpenseEditor } from '../context/ExpenseEditorContext.jsx';
import { categoryStyle } from '../categories.jsx';
import { useDashboard } from '../queries.js';
import { currentMonth, daysCounted, daysInMonth, formatCompactMoney, formatMoney, monthLabel, plural } from '../format.js';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import MonthSwitcher from '../components/MonthSwitcher.jsx';
import BudgetDialog from '../components/BudgetDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ExpenseListItem from '../components/ExpenseListItem.jsx';
import SpendingPaceCard from '../components/dashboard/SpendingPaceCard.jsx';
import MonthlyTrendCard from '../components/dashboard/MonthlyTrendCard.jsx';
import InsightsCard, { InsightsSkeleton } from '../components/dashboard/InsightsCard.jsx';
import { buildInsights } from '../components/dashboard/insights.js';
import { CountUp } from '../hooks/useCountUp.js';

// The big numbers count up only the first time the dashboard shows data in this page load
let countedUp = false;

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

/**
 * Spending compared with the previous month, in plain words:
 * "↓ 4% less than Nov" (green) or "↑ 12% more than Nov" (red). Spending less is good.
 */
function Trend({ current, previous, previousLabel }) {
    if (!previous) {
        return (
            <Typography variant="body2" color="text.secondary">
                {current ? `No spending in ${previousLabel} to compare` : `Nothing spent this month or in ${previousLabel}`}
            </Typography>
        );
    }
    const change = Math.round(((current - previous) / previous) * 100);
    if (change === 0) {
        return <Typography variant="body2" color="text.secondary">About the same as {previousLabel}</Typography>;
    }
    const up = change > 0;
    return (
        <Typography variant="body2" sx={{ fontWeight: 600, color: up ? 'error.main' : 'success.main' }}>
            {up ? '↑' : '↓'} {Math.abs(change)}% {up ? 'more' : 'less'} than {previousLabel}
        </Typography>
    );
}

export default function Dashboard() {
    const theme = useTheme();
    const { user } = useAuth();
    const { openNew, openEdit } = useExpenseEditor();
    const [searchParams, setSearchParams] = useSearchParams();
    const month = searchParams.get('month') ?? currentMonth();
    const [budgetOpen, setBudgetOpen] = useState(false);

    // Cached months show instantly and refresh in the background; a month never seen before shows skeletons
    const { data, isError, refetch } = useDashboard(month);
    const loading = !data;
    const [animate] = useState(() => !countedUp);
    useEffect(() => {
        if (data) countedUp = true;
    }, [data]);
    const insights = useMemo(() => (data ? buildInsights(data, month) : []), [data, month]);
    const money = (value) => <CountUp value={value} format={formatMoney} animate={animate} />;

    if (!data && isError) {
        return (
            <EmptyState icon={DonutLargeRoundedIcon} title="Couldn't load your dashboard"
                        description="Check your connection and try again."
                        action={<Button variant="contained" onClick={() => refetch()}>Try again</Button>} />
        );
    }
    const total = data?.total ?? 0;
    const budget = data?.budget ?? null;
    const percent = budget ? Math.round((total / budget) * 100) : 0;
    const over = budget !== null && total > budget;
    const budgetColor = over ? 'error' : percent >= 80 ? 'warning' : 'success';
    const days = daysCounted(month);
    const previous = data?.monthly?.[4];

    const categories = (data?.by_category ?? []).map((c) => ({ ...c, color: categoryStyle(c.name, theme.palette.mode).color }));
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

            <Grid container spacing={{ xs: 1.5, sm: 2.5 }} sx={{ mb: 2.5 }}>
                <Grid size={{ xs: 6, lg: 3 }}>
                    <StatCard label={month === currentMonth() ? 'Spent this month' : 'Total spent'} shortLabel="Spent" value={money(total)}
                              icon={PaymentsRoundedIcon} loading={loading} keepOnMobile>
                        {previous && <Trend current={total} previous={previous.total} previousLabel={previous.label.split(' ')[0]} />}
                    </StatCard>
                </Grid>
                <Grid size={{ xs: 6, lg: 3 }}>
                    <StatCard label="Monthly budget" value={budget === null ? 'Not set' : money(budget)}
                              valueColor={budget === null ? 'text.secondary' : undefined}
                              icon={SavingsRoundedIcon} color="secondary" loading={loading} keepOnMobile>
                        {budget === null ? (
                            <Button size="small" variant="outlined" onClick={() => setBudgetOpen(true)} startIcon={<AddRoundedIcon />}>
                                Set a budget
                            </Button>
                        ) : (
                            <>
                                <LinearProgress variant="determinate" value={Math.min(100, percent)} color={budgetColor} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                                    <Typography variant="body2" color="text.secondary" noWrap>{percent}% used</Typography>
                                    <Tooltip title="Edit budget">
                                        <IconButton size="small" aria-label="Edit budget" onClick={() => setBudgetOpen(true)}
                                                    sx={{ my: -0.75, mr: -0.75, color: 'primary.main' }}>
                                            <EditRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </>
                        )}
                    </StatCard>
                </Grid>
                <Grid size={{ xs: 6, lg: 3 }}>
                    <StatCard label={over ? 'Over budget by' : 'Left to spend'} icon={AccountBalanceWalletRoundedIcon}
                              color={budget === null ? 'primary' : budgetColor} loading={loading}
                              value={budget === null ? '—' : money(Math.abs(budget - total))}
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
                <Grid size={{ xs: 6, lg: 3 }}>
                    <StatCard label="Daily average" value={money(days ? total / days : 0)} icon={CalendarMonthRoundedIcon}
                              color="warning" loading={loading}>
                        <Typography variant="body2" color="text.secondary">
                            {plural(data?.count ?? 0, 'expense')} over {plural(days, 'day')}
                        </Typography>
                    </StatCard>
                </Grid>
            </Grid>

            <Box sx={{ mb: 2.5 }}>
                <SpendingPaceCard data={data} month={month} loading={loading} onSetBudget={() => setBudgetOpen(true)} />
            </Box>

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
                    <MonthlyTrendCard monthly={data?.monthly ?? []} budget={budget} loading={loading} />
                </Grid>
            </Grid>

            <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, lg: 7 }}>
                    <Card sx={{ height: '100%' }}>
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
                </Grid>
                <Grid size={{ xs: 12, lg: 5 }}>
                    {loading ? <InsightsSkeleton /> : <InsightsCard insights={insights} month={month} />}
                </Grid>
            </Grid>

            <BudgetDialog open={budgetOpen} month={month} current={budget} onClose={() => setBudgetOpen(false)} />
        </>
    );
}
