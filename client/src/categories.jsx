import LocalDiningRoundedIcon from '@mui/icons-material/LocalDiningRounded';
import DirectionsBusRoundedIcon from '@mui/icons-material/DirectionsBusRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded';
import MovieRoundedIcon from '@mui/icons-material/MovieRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import FlightRoundedIcon from '@mui/icons-material/FlightRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import LocalCafeRoundedIcon from '@mui/icons-material/LocalCafeRounded';
import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import CardGiftcardRoundedIcon from '@mui/icons-material/CardGiftcardRounded';
import SubscriptionsRoundedIcon from '@mui/icons-material/SubscriptionsRounded';
import LocalGasStationRoundedIcon from '@mui/icons-material/LocalGasStationRounded';
import LocalGroceryStoreRoundedIcon from '@mui/icons-material/LocalGroceryStoreRounded';
import SellRoundedIcon from '@mui/icons-material/SellRounded';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';

export const COLOURS = ['#6366F1', '#14B8A6', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316', '#06B6D4', '#EC4899', '#22C55E', '#3B82F6'];
const UNCATEGORISED = '#94A3B8';

/** Icons picked by keywords in the category name */
const ICONS = [
    [/grocer|supermarket/, LocalGroceryStoreRoundedIcon],
    [/food|restaurant|dining|lunch|dinner|eat/, LocalDiningRoundedIcon],
    [/coffee|cafe/, LocalCafeRoundedIcon],
    [/fuel|petrol|gas/, LocalGasStationRoundedIcon],
    [/transport|travel|bus|train|car|taxi/, DirectionsBusRoundedIcon],
    [/bill|utilit|electric|water|phone/, ReceiptLongRoundedIcon],
    [/shop|cloth/, ShoppingBagRoundedIcon],
    [/entertain|movie|cinema|fun|game/, MovieRoundedIcon],
    [/health|medic|doctor|pharma/, FavoriteRoundedIcon],
    [/home|rent|house|mortgage/, HomeRoundedIcon],
    [/holiday|flight|trip|vacation/, FlightRoundedIcon],
    [/school|educat|course|book/, SchoolRoundedIcon],
    [/gym|sport|fitness/, FitnessCenterRoundedIcon],
    [/pet|dog|cat/, PetsRoundedIcon],
    [/gift|present|charity/, CardGiftcardRoundedIcon],
    [/subscri|stream|netflix|spotify/, SubscriptionsRoundedIcon],
];

/** Fixed colours for the default categories so they look the same for everyone */
const FIXED = { food: 0, transport: 1, bills: 2, shopping: 7, entertainment: 4, health: 3, other: 6 };

function hash(text) {
    let h = 0;
    for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
}

/** Colour and icon for a category name (null / undefined = Uncategorised) */
export function categoryStyle(name) {
    if (!name || name === 'Uncategorised') return { color: UNCATEGORISED, Icon: HelpOutlineRoundedIcon };
    const key = name.toLowerCase();
    const color = COLOURS[FIXED[key] ?? hash(key) % COLOURS.length];
    const Icon = ICONS.find(([pattern]) => pattern.test(key))?.[1] ?? SellRoundedIcon;
    return { color, Icon };
}

export function CategoryAvatar({ name, size = 40 }) {
    const { color, Icon } = categoryStyle(name);
    return (
        <Avatar variant="rounded" sx={{ width: size, height: size, bgcolor: alpha(color, 0.14), color, borderRadius: 2.5 }}>
            <Icon sx={{ fontSize: size * 0.55 }} />
        </Avatar>
    );
}

export function CategoryChip({ name, size = 'small' }) {
    const { color, Icon } = categoryStyle(name);
    return (
        <Chip
            size={size}
            icon={<Icon style={{ color }} />}
            label={name ?? 'Uncategorised'}
            sx={{ bgcolor: alpha(color, 0.12), color: 'text.primary', '& .MuiChip-icon': { fontSize: 16 } }}
        />
    );
}
