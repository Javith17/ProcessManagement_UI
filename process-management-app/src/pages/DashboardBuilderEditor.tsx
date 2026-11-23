import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, Card, Typography, TextField, IconButton, List, ListItemButton, ListItemText, Divider, CircularProgress } from '@mui/material';
import { Add, ArrowBackIos, Close } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import SidebarNav from './SidebarNav';
import { nav_dashboard_builder } from '../constants';
import { useAppDispatch } from '../hooks/redux-hooks';
import { createCustomDashboard, updateCustomDashboard, fetchCustomDashboardById } from '../slices/customDashboardSlice';
import DisplaySnackbar from '../utils/DisplaySnackbar';
import CustomDashboardGrid, { CustomDashboardGridItem } from '../components/CustomDashboardGrid';
import { widgetRegistry, widgetCategories, getWidget } from '../widgets/widgetRegistry';

export default function DashboardBuilderEditor() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { state } = useLocation();
    const dashboardId: string | undefined = state?.id;

    const [name, setName] = useState('');
    const [items, setItems] = useState<CustomDashboardGridItem[]>([]);
    const [loading, setLoading] = useState(!!dashboardId);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!dashboardId) return;
        dispatch(fetchCustomDashboardById(dashboardId)).unwrap().then((res: any) => {
            setName(res?.customDashboard?.name || '');
            setItems(res?.customDashboard?.widgets || []);
        }).catch(() => {
            enqueueSnackbar('Unable to load dashboard', { variant: 'error' });
        }).finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dashboardId]);

    const addWidget = (widgetKey: string) => {
        const def = getWidget(widgetKey);
        if (!def) return;
        setItems((prev) => [...prev, {
            id: crypto.randomUUID(),
            widgetKey,
            x: 0,
            y: Infinity as any,
            w: def.defaultSize.w,
            h: def.defaultSize.h,
        }]);
    };

    const removeWidget = (id: string) => {
        setItems((prev) => prev.filter((it) => it.id !== id));
    };

    const handleSave = () => {
        if (name.trim().length === 0) {
            enqueueSnackbar('Enter a dashboard name');
            return;
        }
        if (items.length === 0) {
            enqueueSnackbar('Add at least one widget');
            return;
        }
        setSaving(true);
        const widgets = items.map(({ id, widgetKey, x, y, w, h }) => ({ id, widgetKey, x, y, w, h }));
        const action = dashboardId
            ? updateCustomDashboard({ id: dashboardId, name, widgets })
            : createCustomDashboard({ name, widgets });

        dispatch(action as any).unwrap().then((res: any) => {
            setSaving(false);
            if (res?.message && res.message.includes('already exists')) {
                enqueueSnackbar(res.message, { variant: 'error' });
                return;
            }
            DisplaySnackbar(dashboardId ? 'Custom dashboard updated successfully' : 'Custom dashboard created successfully', 'success', enqueueSnackbar);
            navigate('/dashboard-builder');
        }).catch((err: any) => {
            setSaving(false);
            DisplaySnackbar(err?.message || 'Unable to save dashboard', 'error', enqueueSnackbar);
        });
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', direction: 'column' }}>
                <SidebarNav currentPage={nav_dashboard_builder} />
                <Box sx={{ flexGrow: 1, mt: 10, p: 2, textAlign: 'center' }}>
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', direction: 'column' }}>
            <SidebarNav currentPage={nav_dashboard_builder} />

            <Box sx={{ flexGrow: 1, mt: 10, p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <IconButton size="small" onClick={() => navigate('/dashboard-builder')}><ArrowBackIos fontSize="small" /></IconButton>
                    <TextField
                        size="small"
                        label="Dashboard Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        sx={{ minWidth: 280 }}
                    />
                    <Box sx={{ flexGrow: 1 }} />
                    <Button variant="outlined" onClick={() => navigate('/dashboard-builder')}>Cancel</Button>
                    <Button variant="contained" disabled={saving} onClick={handleSave}>{dashboardId ? 'Update' : 'Save'}</Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                    <Card sx={{ p: 2, width: 280, flexShrink: 0, maxHeight: '70vh', overflow: 'auto' }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Widgets</Typography>
                        {widgetCategories.map((category) => (
                            <Box key={category} sx={{ mb: 1 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700 }}>{category}</Typography>
                                <List dense disablePadding>
                                    {widgetRegistry.filter((w) => w.category === category).map((w) => (
                                        <ListItemButton key={w.key} onClick={() => addWidget(w.key)} sx={{ borderRadius: 1 }}>
                                            <ListItemText primary={w.label} />
                                            <Add fontSize="small" />
                                        </ListItemButton>
                                    ))}
                                </List>
                                <Divider sx={{ mt: 0.5 }} />
                            </Box>
                        ))}
                    </Card>

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        {items.length === 0 ? (
                            <Card sx={{ p: 4, textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary">
                                    Click a widget on the left to add it to this dashboard, then drag/resize it here.
                                </Typography>
                            </Card>
                        ) : (
                            <CustomDashboardGrid
                                items={items}
                                editable
                                onLayoutChange={setItems}
                                renderItem={(item) => {
                                    const def = getWidget(item.widgetKey);
                                    if (!def) return null;
                                    const Widget = def.Component;
                                    return (
                                        <Box sx={{ position: 'relative', height: '100%' }}>
                                            <IconButton
                                                size="small"
                                                onClick={() => removeWidget(item.id)}
                                                sx={{ position: 'absolute', top: 2, right: 2, zIndex: 1, backgroundColor: 'background.paper', '&:hover': { backgroundColor: 'background.paper' } }}
                                            >
                                                <Close fontSize="small" />
                                            </IconButton>
                                            <Box sx={{ height: '100%' }}>
                                                <Widget />
                                            </Box>
                                        </Box>
                                    );
                                }}
                            />
                        )}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
