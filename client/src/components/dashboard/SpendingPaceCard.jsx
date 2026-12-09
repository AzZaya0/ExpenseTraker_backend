import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { LineChart } from '@mui/x-charts/LineChart';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { daysCounted, formatAxisMoney, formatMoney, formatWholeMoney, monthLabel } from '../../format.js';
import { projectMonth } from './insights.js';

/** On track / ahead of pace / slow down — always icon + words, never colour alone */
function PacePill({ status }) {
    const theme = useTheme();
    const { tone, icon: Icon, label } = status;
    const color = theme.palette[tone].main;
    return (
        <Chip size="small" icon={<Icon />} label={label}
              sx={{ fontWeight: 600, color, bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.18 : 0.1),
                    '& .MuiChip-icon': { color, fontSize: 18 } }} />
    );
}

const DASH = { dashed: '4 4', dotted: '0.1 4.5' };

function LegendItem({ color, line = 'solid', label }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box component="svg" width={22} height={8} sx={{ flexShrink: 0 }}>
                <line x1="2" y1="4" x2="21" y2="4" stroke={color} strokeWidth="2.5" strokeLinecap="round"
                      strokeDasharray={DASH[line]} />
            </Box>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
        </Box>
    );
}

/**
 * Compares cumulative spending with an even spread of the budget across the month.
 * Status uses "today" (or the month's last day for past months). Ahead of pace by up to 10%
 * is a warning; more than that is "Slow down".
 */
export function paceStatus(spentSoFar, idealSoFar) {
    const ahead = spentSoFar - idealSoFar;
    const gap = formatWholeMoney(Math.abs(ahead));
    if (ahead <= 0) {
        return { tone: 'success', icon: CheckCircleRoundedIcon, label: Math.round(-ahead) >= 1 ? `On track · ${gap} under pace` : 'On track' };
    }
    if (ahead <= idealSoFar * 0.1) return { tone: 'warning', icon: SpeedRoundedIcon, label: `${gap} ahead of pace` };
    return { tone: 'error', icon: WarningAmberRoundedIcon, label: `Slow down · ${gap} over pace` };
}

export default function SpendingPaceCard({ data, month, loading, onSetBudget }) {
    const theme = useTheme();

    if (loading) {
        return (
            <Card>
                <CardHeader title={<Skeleton width={140} />} subheader={<Skeleton width={220} />} />
                <CardContent><Skeleton variant="rounded" height={240} /></CardContent>
            </Card>
        );
    }

    const daily = data.daily;
    const daysInMonth = daily.length;
    const elapsed = daysCounted(month);
    const budget = data.budget;
    const monthShort = monthLabel(month, 'short').split(' ')[0];

    const days = daily.map((_, i) => i + 1);
    let running = 0;
    const actual = daily.map((amount, i) => {
        running += amount;
        return i < elapsed ? Math.round(running * 100) / 100 : null; // nothing after today
    });
    const ideal = budget === null ? null : days.map((day) => Math.round((budget / daysInMonth) * day * 100) / 100);

    const spentSoFar = elapsed ? actual[elapsed - 1] : 0;
    const status = budget !== null && elapsed ? paceStatus(spentSoFar, ideal[elapsed - 1]) : null;
    const idealColor = theme.palette.text.secondary;
    const projectedColor = alpha(theme.palette.primary.main, 0.7);

    // Current month only: carry on from today at the current daily average to the month's end
    const projection = projectMonth(data, month);
    const projected = projection && days.map((day) => (
        day < elapsed ? null : Math.round((spentSoFar + (spentSoFar / elapsed) * (day - elapsed)) * 100) / 100
    ));

    const series = [{
        id: 'actual', data: actual, label: 'Spent so far', color: theme.palette.primary.main,
        showMark: false, curve: 'linear', valueFormatter: (v) => (v === null ? null : formatMoney(v)),
    }];
    if (projected) {
        series.push({
            id: 'projected', data: projected, label: 'Projected', color: projectedColor,
            showMark: false, curve: 'linear', valueFormatter: (v, { dataIndex }) => (v === null || dataIndex < elapsed ? null : formatMoney(v)),
        });
    }
    if (ideal) {
        series.push({
            id: 'ideal', data: ideal, label: 'Ideal pace', color: idealColor,
            showMark: false, curve: 'linear', valueFormatter: (v) => formatMoney(v),
        });
    }

    return (
        <Card>
            <CardHeader
                title="Spending pace"
                subheader={budget === null
                    ? `Running total for ${monthLabel(month)}`
                    : `Running total vs. an even spread of your ${formatMoney(budget)} budget`}
                action={status && <PacePill status={status} />}
                sx={{ flexWrap: 'wrap', rowGap: 1, '& .MuiCardHeader-action': { alignSelf: 'center', m: 0 } }}
            />
            <CardContent>
                <Stack direction="row" spacing={2.5} sx={{ flexWrap: 'wrap', alignItems: 'center', rowGap: 1 }}>
                    <LegendItem color={theme.palette.primary.main} label={`Spent so far: ${formatMoney(spentSoFar)}`} />
                    {projected && (
                        <LegendItem color={projectedColor} line="dotted" label={`Projected: ${formatWholeMoney(projection.total)} by ${projection.endLabel}`} />
                    )}
                    {ideal ? (
                        <LegendItem color={idealColor} line="dashed" label={`Ideal pace: ${formatMoney(ideal[Math.max(0, elapsed - 1)])} by day ${elapsed}`} />
                    ) : (
                        <Link component="button" variant="body2" onClick={onSetBudget} sx={{ fontWeight: 600 }}>
                            Set a budget to see your pace
                        </Link>
                    )}
                </Stack>
                <LineChart
                    height={240}
                    hideLegend
                    grid={{ horizontal: true }}
                    margin={{ left: 0, right: 12, top: 16 }}
                    series={series}
                    xAxis={[{
                        data: days,
                        scaleType: 'point',
                        disableLine: true,
                        disableTicks: true,
                        tickInterval: (day) => day === 1 || day % 5 === 0,
                        valueFormatter: (day, context) => (context.location === 'tick' ? String(day) : `${day} ${monthShort}`),
                    }]}
                    yAxis={[{ min: 0, tickNumber: 5, valueFormatter: (v) => formatAxisMoney(v), disableLine: true, disableTicks: true, width: 60 }]}
                    sx={{
                        '& path[data-series="ideal"]': { strokeDasharray: '6 5', strokeWidth: 2 },
                        '& path[data-series="actual"]': { strokeWidth: 2.5 },
                        '& path[data-series="projected"]': { strokeDasharray: '0.1 6', strokeLinecap: 'round', strokeWidth: 3 },
                    }}
                />
            </CardContent>
        </Card>
    );
}
