import { useEffect, useState } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { MdOutlineEdit, MdDeleteOutline } from "react-icons/md";
import { Box, Button, Grid2, InputAdornment, Paper, TextField, CircularProgress, Pagination } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { Add, Search } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import SidebarNav from './SidebarNav';
import RefreshButton from '../components/RefreshButton';
import { useAppDispatch, useAppSelector } from '../hooks/redux-hooks';
import { fetchCustomDashboards, deleteCustomDashboard } from '../slices/customDashboardSlice';
import DisplaySnackbar from '../utils/DisplaySnackbar';
import { nav_dashboard_builder, page_limit, TableRowStyled } from '../constants';

export default function DashboardBuilderList() {
    const dispatch = useAppDispatch();
    const { enqueueSnackbar } = useSnackbar();
    const navigate = useNavigate();

    const { customDashboards, status } = useAppSelector((state) => state.customDashboard);

    const [searchText, setSearchText] = useState("");
    const [pageNo, setPageNo] = useState(1);
    const [loadingDialog, setLoadingDialog] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ dialog: false, id: '', name: '' });

    useEffect(() => {
        dispatch(fetchCustomDashboards({ limit: page_limit, page: pageNo }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch]);

    useEffect(() => {
        setLoadingDialog(status.includes('loading'));
    }, [status]);

    const handleSearch = () => {
        dispatch(fetchCustomDashboards({ searchText }));
    };

    const handleRefresh = () => {
        dispatch(fetchCustomDashboards({ limit: page_limit, page: pageNo, searchText }));
    };

    return (
        <Box sx={{ display: 'flex', direction: 'column' }}>
            <SidebarNav currentPage={nav_dashboard_builder} />

            <Grid2 container spacing={2} padding={2} sx={{ mt: 10, flexGrow: 1 }}>
                <Grid2 size={{ xs: 6, md: 8 }}>
                    <TextField
                        placeholder='Search dashboard'
                        variant="outlined"
                        size='small'
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyDown={(ev) => { if (ev.key === "Enter") handleSearch(); }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                </Grid2>
                <Grid2 size="grow" display="flex" alignItems="end" flexDirection="column">
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <RefreshButton onClick={handleRefresh} />
                        <Button variant="contained" startIcon={<Add />} size="small" onClick={() => navigate('/dashboard-builder/edit')}>
                            Add New
                        </Button>
                    </Box>
                </Grid2>
                <Grid2 size={{ xs: 6, md: 12 }}>
                    <TableContainer component={Paper}>
                        <Table sx={{ '& .MuiTableCell-head': { lineHeight: 0.8, backgroundColor: "#fadbda", fontWeight: 'bold' } }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Widgets</TableCell>
                                    <TableCell></TableCell>
                                    <TableCell></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {customDashboards.list?.length > 0 ? customDashboards.list.map((row: any) => (
                                    <TableRowStyled key={row.id}>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{(row.widgets || []).length}</TableCell>
                                        <TableCell><MdOutlineEdit style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard-builder/edit', { state: { id: row.id } })} /></TableCell>
                                        <TableCell><MdDeleteOutline style={{ cursor: 'pointer' }} onClick={() => setDeleteDialog({ dialog: true, id: row.id, name: row.name })} /></TableCell>
                                    </TableRowStyled>
                                )) : <TableRow key={0}>
                                    <TableCell colSpan={4} align='center'>No Data</TableCell>
                                </TableRow>}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Pagination count={Math.ceil(customDashboards.count / page_limit)} shape="rounded" sx={{
                        '& > .MuiPagination-ul': { justifyContent: 'center' }, mt: 2
                    }} onChange={(e: any, value: number) => {
                        setPageNo(value);
                        dispatch(fetchCustomDashboards({ limit: page_limit, page: value }));
                    }} />
                </Grid2>
            </Grid2>

            <Dialog maxWidth={'md'} open={loadingDialog}>
                <CircularProgress color='success' sx={{ m: 3 }} />
            </Dialog>

            <Dialog maxWidth={'sm'} open={deleteDialog.dialog}>
                <DialogTitle>Confirmation</DialogTitle>
                <DialogContent>
                    Are you sure you want to delete {deleteDialog.name}?
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog({ dialog: false, id: '', name: '' })} sx={{ color: '#bb0037' }}>No</Button>
                    <Button variant="contained" size="small" onClick={() => {
                        dispatch(deleteCustomDashboard({ id: deleteDialog.id })).unwrap().then((res: any) => {
                            setDeleteDialog({ dialog: false, id: '', name: '' });
                            DisplaySnackbar(res, res.includes('success') ? 'success' : 'error', enqueueSnackbar);
                            dispatch(fetchCustomDashboards({ limit: page_limit, page: pageNo }));
                        }).catch(() => {
                            enqueueSnackbar('Unable to delete dashboard', { variant: 'error' });
                        });
                    }}>Yes</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
