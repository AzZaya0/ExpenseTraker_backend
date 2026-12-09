import { Suspense, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Fab from '@mui/material/Fab';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha } from '@mui/material/styles';
import DashboardRoundedIcon from '@mui/icons-material/SpaceDashboardRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { useColorMode } from '../context/ColorModeContext.jsx';
import { useExpenseEditor } from '../context/ExpenseEditorContext.jsx';
import { initials } from '../format.js';
import { usePrefetchPage } from '../queries.js';
import Logo from './Logo.jsx';

const DRAWER_WIDTH = 264;

const NAV = [
    { to: '/dashboard', label: 'Dashboard', icon: DashboardRoundedIcon },
    { to: '/expenses', label: 'Expenses', icon: ReceiptLongRoundedIcon },
    { to: '/categories', label: 'Categories', icon: CategoryRoundedIcon },
    { to: '/profile', label: 'Profile', icon: PersonRoundedIcon },
];

function Sidebar({ onNavigate }) {
    const { user } = useAuth();
    const { openNew } = useExpenseEditor();
    const prefetch = usePrefetchPage();

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
            <Box sx={{ px: 1, py: 1.5 }}><Logo /></Box>

            <Button variant="contained" size="large" startIcon={<AddRoundedIcon />} sx={{ my: 2.5 }}
                    onClick={() => { onNavigate?.(); openNew(); }}>
                New expense
            </Button>

            <Typography variant="overline" color="text.secondary" sx={{ px: 1.5 }}>Menu</Typography>
            <List sx={{ display: 'grid', gap: 0.5 }}>
                {NAV.map(({ to, label, icon: Icon }) => (
                    <ListItemButton key={to} component={NavLink} to={to} onClick={onNavigate}
                                    onMouseEnter={() => prefetch(to)} onFocus={() => prefetch(to)} onTouchStart={() => prefetch(to)}
                                    sx={(theme) => ({
                                        color: 'text.secondary',
                                        '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 40 },
                                        '&.active': {
                                            color: 'primary.main',
                                            bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.18 : 0.08),
                                            '& .MuiListItemText-primary': { fontWeight: 600 },
                                        },
                                    })}>
                        <ListItemIcon><Icon /></ListItemIcon>
                        <ListItemText primary={label} />
                    </ListItemButton>
                ))}
            </List>

            <Box sx={{ mt: 'auto' }}>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: 38, height: 38, fontSize: 15 }}>{initials(user?.name)}</Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle2" noWrap>{user?.name}</Typography>
                        <Typography variant="caption" color="text.secondary" noWrap component="div">{user?.email}</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    const { mode, toggle } = useColorMode();
    const { openNew } = useExpenseEditor();
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState(null);

    const current = NAV.find((item) => location.pathname.startsWith(item.to));

    const handleLogout = async () => {
        setMenuAnchor(null);
        await logout();
        navigate('/login');
    };

    const drawerPaper = { width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: 1, borderColor: 'divider' };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
                <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
                        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': drawerPaper }}>
                    <Sidebar onNavigate={() => setMobileOpen(false)} />
                </Drawer>
                <Drawer variant="permanent" open
                        sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': drawerPaper }}>
                    <Sidebar />
                </Drawer>
            </Box>

            <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <AppBar position="sticky" color="inherit" elevation={0}
                        sx={(theme) => ({
                            bgcolor: alpha(theme.palette.background.default, 0.8),
                            backdropFilter: 'blur(10px)',
                            borderBottom: 1, borderColor: 'divider',
                        })}>
                    <Toolbar sx={{ gap: 1 }}>
                        <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ display: { md: 'none' } }} aria-label="Open menu">
                            <MenuRoundedIcon />
                        </IconButton>
                        <Typography variant="subtitle1" sx={{ flexGrow: 1 }} color="text.secondary">
                            {current?.label}
                        </Typography>
                        <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
                            <IconButton onClick={toggle} aria-label="Toggle colour mode">
                                {mode === 'dark' ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Account">
                            <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ p: 0.5 }} aria-label="Account menu">
                                <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: 34, height: 34, fontSize: 14 }}>{initials(user?.name)}</Avatar>
                            </IconButton>
                        </Tooltip>
                        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
                              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                              slotProps={{ paper: { sx: { mt: 1, minWidth: 220 } } }}>
                            <Box sx={{ px: 2, py: 1 }}>
                                <Typography variant="subtitle2">{user?.name}</Typography>
                                <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
                            </Box>
                            <Divider sx={{ my: 1 }} />
                            <MenuItem onClick={() => { setMenuAnchor(null); navigate('/profile'); }}>
                                <ListItemIcon><PersonRoundedIcon fontSize="small" /></ListItemIcon> Profile
                            </MenuItem>
                            <MenuItem onClick={handleLogout}>
                                <ListItemIcon><LogoutRoundedIcon fontSize="small" /></ListItemIcon> Log out
                            </MenuItem>
                        </Menu>
                    </Toolbar>
                </AppBar>

                <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3, lg: 4 }, maxWidth: 1400, width: '100%', mx: 'auto' }}>
                    {/* Pages load on demand; show a thin bar while one downloads */}
                    <Suspense fallback={<LinearProgress sx={{ height: 3 }} />}>
                        <Outlet />
                    </Suspense>
                </Box>
            </Box>

            {/* Quick add on phones */}
            <Fab color="primary" aria-label="New expense" onClick={() => openNew()}
                 sx={{ position: 'fixed', right: 20, bottom: 20, display: { md: 'none' } }}>
                <AddRoundedIcon />
            </Fab>
        </Box>
    );
}
