const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export const formatMoney = (amount) => money.format(amount ?? 0);

export const formatDate = (isoDate) =>
    new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/** Today's date as YYYY-MM-DD in the user's own time zone */
export const today = () => new Date().toLocaleDateString('en-CA');

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const truncate = (text, length) => (text.length > length ? `${text.slice(0, length)}...` : text);
