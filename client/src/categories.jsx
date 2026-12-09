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
import { alpha, useTheme } from '@mui/material/styles';

/*
 * Earthy categorical palette, in a fixed order. Each slot has a light-mode and a
 * dark-mode step of the same hue. Both sets were checked with a palette validator:
 * lightness band, chroma, colour-blind separation of neighbours, normal-vision
 * separation and >= 3:1 contrast against the card surface all pass.
 */
const SLOTS = {
    light: ['#2366A8', '#C8553D', '#16917A', '#C08A1E', '#8E4A7E', '#6B8E23', '#5E5BA8', '#A63D40'],
    dark: ['#5B93D1', '#DE7058', '#2FA88C', '#C9922C', '#B573A4', '#7C9E33', '#8C89D6', '#D0605F'],
};
const UNCATEGORISED = { light: '#8A8378', dark: '#8F887C' };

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

/** Fixed slots for the default categories so they look the same for everyone */
const FIXED = { transport: 0, food: 1, other: 2, bills: 3, shopping: 4, groceries: 5, entertainment: 6, health: 7 };

function hash(text) {
    let h = 0;
    for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
}

/** Colour and icon for a category name (null / undefined = Uncategorised) */
export function categoryStyle(name, mode = 'light') {
    if (!name || name === 'Uncategorised') return { color: UNCATEGORISED[mode], Icon: HelpOutlineRoundedIcon };
    const key = name.toLowerCase();
    const slots = SLOTS[mode];
    const color = slots[FIXED[key] ?? hash(key) % slots.length];
    const Icon = ICONS.find(([pattern]) => pattern.test(key))?.[1] ?? SellRoundedIcon;
    return { color, Icon };
}

/** categoryStyle for the current light/dark mode */
export function useCategoryStyle() {
    const mode = useTheme().palette.mode;
    return (name) => categoryStyle(name, mode);
}

export function CategoryAvatar({ name, size = 40 }) {
    const theme = useTheme();
    const { color, Icon } = categoryStyle(name, theme.palette.mode);
    return (
        <Avatar variant="rounded" sx={{ width: size, height: size, bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.2 : 0.12), color, borderRadius: 1.5 }}>
            <Icon sx={{ fontSize: size * 0.55 }} />
        </Avatar>
    );
}

export function CategoryChip({ name, size = 'small' }) {
    const theme = useTheme();
    const { color, Icon } = categoryStyle(name, theme.palette.mode);
    return (
        <Chip
            size={size}
            icon={<Icon style={{ color }} />}
            label={name ?? 'Uncategorised'}
            variant="outlined"
            sx={{ borderColor: alpha(color, 0.35), color: 'text.primary', '& .MuiChip-icon': { fontSize: 16 } }}
        />
    );
}
