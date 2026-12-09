import Box from '@mui/material/Box';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import { CategoryAvatar } from '../categories.jsx';
import { formatMoney, relativeDate } from '../format.js';

/** Compact row: category icon, title, category · date, amount */
export default function ExpenseListItem({ expense, onClick }) {
    return (
        <ListItemButton onClick={onClick} sx={{ gap: 2, py: 1.25 }}>
            <CategoryAvatar name={expense.category?.name} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap>{expense.title}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                    {expense.category?.name ?? 'Uncategorised'} · {relativeDate(expense.spent_on)}
                </Typography>
            </Box>
            <Typography variant="subtitle2" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                −{formatMoney(expense.amount)}
            </Typography>
        </ListItemButton>
    );
}
