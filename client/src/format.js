const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const compactMoney = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', notation: 'compact', maximumFractionDigits: 1 });

export const formatMoney = (amount) => money.format(amount ?? 0);
export const formatCompactMoney = (amount) => compactMoney.format(amount ?? 0);

export const formatDate = (isoDate, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', options);

/** "Today", "Yesterday" or a short date */
export function relativeDate(isoDate) {
    if (isoDate === today()) return 'Today';
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (isoDate === yesterday.toLocaleDateString('en-CA')) return 'Yesterday';
    return formatDate(isoDate);
}

/** Today's date as YYYY-MM-DD in the user's own time zone */
export const today = () => new Date().toLocaleDateString('en-CA');

export const currentMonth = () => today().slice(0, 7);

/** "2026-12" → "December 2026" */
export const monthLabel = (month, style = 'long') =>
    new Date(`${month}-01T00:00:00`).toLocaleDateString('en-GB', { month: style, year: 'numeric' });

/** The last `count` months, newest first, as YYYY-MM */
export function recentMonths(count) {
    const date = new Date();
    date.setDate(1);
    return Array.from({ length: count }, () => {
        const value = date.toLocaleDateString('en-CA').slice(0, 7);
        date.setMonth(date.getMonth() - 1);
        return value;
    });
}

export function daysInMonth(month) {
    const [year, m] = month.split('-').map(Number);
    return new Date(year, m, 0).getDate();
}

/** Days of the month that count towards a daily average: all of a past month, up to today for this month */
export function daysCounted(month) {
    if (month === currentMonth()) return new Date().getDate();
    return month > currentMonth() ? 0 : daysInMonth(month);
}

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const initials = (name = '') =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?';
