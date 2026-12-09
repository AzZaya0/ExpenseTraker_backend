import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { BarChart } from '@mui/x-charts/BarChart';
import { ChartsReferenceLine } from '@mui/x-charts/ChartsReferenceLine';
import { formatCompactMoney, formatMoney } from '../../format.js';

function Key({ color, dashed, label }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            {dashed
                ? <Box sx={{ width: 16, borderTop: '2px dashed', borderColor: color }} />
                : <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: color }} />}
            <Typography variant="caption" color="text.secondary">{label}</Typography>
        </Box>
    );
}

/**
 * Last 6 months. The selected month is drawn at full strength, earlier ones lighter.
 * Months that went over their own budget are red. A dashed line marks the selected
 * month's budget.
 */
export default function MonthlyTrendCard({ monthly, budget, loading }) {
    const theme = useTheme();
    const dark = theme.palette.mode === 'dark';
    const primary = theme.palette.primary.main;
    const red = theme.palette.error.main;
    const faded = (color) => alpha(color, dark ? 0.45 : 0.35);
    const lastIndex = monthly.length - 1;

    const isOver = (m) => m.budget !== null && m.total > m.budget;
    const colors = monthly.map((m, i) => {
        const base = isOver(m) ? red : primary;
        return i === lastIndex ? base : faded(base);
    });
    const anyOver = monthly.some(isOver);
    const top = Math.max(budget ?? 0, ...monthly.map((m) => m.total));

    return (
        <Card sx={{ height: '100%' }}>
            <CardHeader title="Monthly trend" subheader="Total spent over the last 6 months" />
            <CardContent>
                {loading ? (
                    <Skeleton variant="rounded" height={400} />
                ) : (
                    <>
                        <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
                            <Key color={primary} label="Selected month" />
                            {anyOver && <Key color={faded(red)} label="Over that month's budget" />}
                            {budget !== null && <Key color={theme.palette.text.secondary} dashed label="Budget" />}
                        </Stack>
                        <BarChart
                            height={380}
                            hideLegend
                            borderRadius={6}
                            grid={{ horizontal: true }}
                            margin={{ left: 0, right: 8, top: 20 }}
                            slotProps={{ tooltip: { trigger: 'item' } }}
                            xAxis={[{
                                scaleType: 'band',
                                data: monthly.map((m) => m.label),
                                valueFormatter: (value, context) => (context.location === 'tick' ? value.split(' ')[0] : value),
                                colorMap: { type: 'ordinal', values: monthly.map((m) => m.label), colors },
                                disableLine: true, disableTicks: true,
                            }]}
                            yAxis={[{
                                min: 0,
                                max: top ? top * 1.1 : undefined, // keep the budget line inside the chart
                                valueFormatter: (v) => formatCompactMoney(v),
                                disableLine: true, disableTicks: true, width: 56,
                            }]}
                            series={[{
                                data: monthly.map((m) => m.total),
                                label: 'Spent',
                                valueFormatter: (value, { dataIndex }) => {
                                    const m = monthly[dataIndex];
                                    if (!m || m.budget === null) return formatMoney(value);
                                    return isOver(m)
                                        ? `${formatMoney(value)} (${formatMoney(value - m.budget)} over budget)`
                                        : `${formatMoney(value)} of ${formatMoney(m.budget)} budget`;
                                },
                            }]}
                        >
                            {budget !== null && (
                                <ChartsReferenceLine
                                    y={budget}
                                    label="Budget"
                                    labelAlign="end"
                                    lineStyle={{ stroke: theme.palette.text.secondary, strokeDasharray: '6 5', strokeWidth: 1.5 }}
                                    labelStyle={{ fill: theme.palette.text.secondary, fontSize: 12, fontWeight: 600 }}
                                />
                            )}
                        </BarChart>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
