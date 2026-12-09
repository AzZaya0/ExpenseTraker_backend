import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';
import RepeatRoundedIcon from '@mui/icons-material/RepeatRounded';
import { currentMonth, daysCounted, formatDate, formatMoney, formatWholeMoney, monthLabel, plural } from '../../format.js';

/** Where this month is heading at the current daily average (current month only, else null) */
export function projectMonth(data, month) {
    const elapsed = daysCounted(month);
    const daysInMonth = data.daily.length;
    if (month !== currentMonth() || !elapsed || elapsed >= daysInMonth || !data.total) return null;
    return { total: (data.total / elapsed) * daysInMonth, endLabel: `${daysInMonth} ${monthLabel(month, 'short').split(' ')[0]}` };
}

/**
 * Plain-English insights from simple rules (no AI). Each rule returns at most one
 * insight with a priority; the dashboard shows the top four.
 *
 * @param data  the /api/dashboard response
 * @param month the selected month, YYYY-MM
 */
export function buildInsights(data, month) {
    const insights = [];
    const isCurrent = month === currentMonth();
    const elapsed = daysCounted(month); // days of the month so far (all of them for a past month)
    const daysInMonth = data.daily.length;
    const monthName = monthLabel(month).split(' ')[0];
    if (!elapsed || !data.count) return insights; // a future month, or nothing spent yet

    // 1. Budget: days left and what can still be spent each day (current month only)
    if (isCurrent && data.budget !== null) {
        const daysLeft = daysInMonth - elapsed + 1; // including today
        const remaining = data.budget - data.total;
        if (remaining >= 0) {
            insights.push({
                priority: 100,
                icon: SavingsRoundedIcon,
                text: `${plural(daysLeft, 'day')} left — spend up to ${formatMoney(remaining / daysLeft)} a day to stay within your budget.`,
            });
        } else {
            insights.push({
                priority: 110,
                icon: WarningAmberRoundedIcon,
                tone: 'error',
                text: `You're ${formatMoney(-remaining)} over budget with ${plural(daysLeft, 'day')} still to go.`,
            });
        }
    }

    // 2. Where the month is heading at the current daily average
    const projection = projectMonth(data, month);
    if (projection) {
        const { total, endLabel } = projection;
        const lead = `At this rate you'll spend about ${formatWholeMoney(total)} by ${endLabel}`;
        if (data.budget === null) {
            insights.push({ priority: 80, icon: QueryStatsRoundedIcon, text: `${lead}.` });
        } else if (total > data.budget) {
            insights.push({
                priority: 95,
                icon: QueryStatsRoundedIcon,
                tone: 'warning',
                text: `${lead}, ${formatWholeMoney(total - data.budget)} over your ${formatWholeMoney(data.budget)} budget.`,
            });
        } else {
            insights.push({
                priority: 95,
                icon: QueryStatsRoundedIcon,
                tone: 'success',
                text: `${lead}, ${formatWholeMoney(data.budget - total)} under your ${formatWholeMoney(data.budget)} budget.`,
            });
        }
    }

    // 3. The category most above its usual level (average of the previous 3 months).
    //    The baseline is a whole month, so a month still in progress is only flagged once a
    //    category has already passed its usual whole-month total; a finished month needs 20%+.
    const usual = Object.fromEntries(data.category_baseline.map((c) => [c.name, c.average]));
    const inProgress = elapsed < daysInMonth;
    const spikes = data.by_category
        .filter((c) => usual[c.name] >= 5) // needs a real history to compare against
        .map((c) => ({ ...c, usual: usual[c.name], change: (c.total - usual[c.name]) / usual[c.name] }))
        .filter((c) => (inProgress ? c.total - c.usual >= 5 : c.change >= 0.2 && c.total - c.usual >= 10))
        .sort((a, b) => b.change - a.change);
    if (spikes.length) {
        const top = spikes[0];
        const percent = Math.round(top.change * 100);
        insights.push({
            priority: 90,
            icon: TrendingUpRoundedIcon,
            tone: 'warning',
            text: inProgress
                ? `${top.name} is already ${percent}% above a typical month (${formatMoney(top.total)} vs about ${formatMoney(top.usual)}), with ${plural(daysInMonth - elapsed, 'day')} to go.`
                : `You spent ${percent}% more on ${top.name} than usual in ${monthName} (${formatMoney(top.total)} vs about ${formatMoney(top.usual)} a month).`,
        });
    }

    // 4. Biggest single expense
    if (data.largest) {
        const share = data.total ? data.largest.amount / data.total : 0;
        insights.push({
            priority: 70,
            icon: ReceiptLongRoundedIcon,
            text: `Your biggest expense was ${data.largest.title}: ${formatMoney(data.largest.amount)} on ${formatDate(data.largest.spent_on)}`
                + (share >= 0.25 ? `, ${Math.round(share * 100)}% of the month's spending.` : '.'),
        });
    }

    // 5. Most frequent category (by number of expenses; ties go to the bigger total)
    const frequent = [...data.by_category].sort((a, b) => b.count - a.count || b.total - a.total)[0];
    if (frequent && frequent.count >= 2) {
        insights.push({
            priority: 65,
            icon: RepeatRoundedIcon,
            text: `Most frequent category: ${frequent.name} (${plural(frequent.count, 'expense')}, ${formatMoney(frequent.total)} in total).`,
        });
    }

    // 6. Days with no spending so far
    const quietDays = data.daily.slice(0, elapsed).filter((amount) => amount === 0).length;
    if (elapsed >= 3 && quietDays >= 2 && quietDays < elapsed) {
        insights.push({
            priority: 60,
            icon: EventAvailableRoundedIcon,
            tone: 'success',
            text: `No spending recorded on ${plural(quietDays, 'day')} ${isCurrent ? 'this month' : `in ${monthName}`}.`,
        });
    }

    return insights.sort((a, b) => b.priority - a.priority).slice(0, 4);
}
