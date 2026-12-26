import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { MdOutlineEdit } from "react-icons/md";
import { Box, Button, Grid2, InputAdornment, Paper, TextField, CircularProgress, Pagination, Chip, Alert } from '@mui/material';
import SidebarNav from './SidebarNav';
import { useAppDispatch, useAppSelector } from '../hooks/redux-hooks';
import { useEffect } from 'react';
import { createBudgetCap, deleteBudgetCap, fetchBudgetCaps, updateBudgetCap } from '../slices/financeSlice';
import { Add, Search } from '@mui/icons-material';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { nav_finance_budget_caps, page_limit, TableRowStyled } from '../constants';
import RefreshButton from '../components/RefreshButton';
import { useSnackbar } from 'notistack';
import DisplaySnackbar from '../utils/DisplaySnackbar';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import moment from 'moment';
import { AdminRole, getRole, SuperAdminRole } from '../utils/Permissions';

const emptyForm = { id: '', label: '', cap_amount: '', from_date: null as Dayjs | null, to_date: null as Dayjs | null, remarks: '' }

export default function BudgetCaps() {
  const dispatch = useAppDispatch()
  const { enqueueSnackbar } = useSnackbar()

  const { budgetCaps, status, error } = useAppSelector(
    (state) => state.finance
  );

  const [searchText, setSearchText] = React.useState("")
  const [createDialog, setCreateDialog] = React.useState(false)
  const [form, setForm] = React.useState(emptyForm)
  const [loadingDialog, setLoadingDialog] = React.useState(false)
  const [deleteDialog, setDeleteDialog] = React.useState({ dialog: false, id: '', name: '' })
  const [pageNo, setPageNo] = React.useState(1)
  const currentRole = getRole()
  const isAdmin = currentRole === AdminRole || currentRole === SuperAdminRole

  useEffect(() => {
    dispatch(fetchBudgetCaps({ limit: page_limit, page: pageNo })).unwrap()
  }, [dispatch])

  useEffect(() => {
    setLoadingDialog(status.includes('loading'))
  }, [status])

  const handleSearch = () => {
    dispatch(fetchBudgetCaps({ searchText })).unwrap()
  }

  const handleRefresh = () => {
    dispatch(fetchBudgetCaps({ limit: page_limit, page: pageNo, searchText })).unwrap()
  }

  const resetForm = () => {
    setCreateDialog(false)
    setForm(emptyForm)
  }

  const handleSave = () => {
    if (!form.label || !form.cap_amount || !form.from_date || !form.to_date) {
      DisplaySnackbar('Please fill all required fields', 'error', enqueueSnackbar)
      return
    }
    const payload = {
      label: form.label,
      cap_amount: Number(form.cap_amount),
      from_date: form.from_date.format('YYYY-MM-DD'),
      to_date: form.to_date.format('YYYY-MM-DD'),
      remarks: form.remarks
    }
    const action = form.id ? updateBudgetCap({ ...payload, id: form.id }) : createBudgetCap(payload)
    dispatch(action as any).unwrap().then((res: any) => {
      DisplaySnackbar(res, res.includes('success') ? "success" : "error", enqueueSnackbar)
      if (res.includes('success')) {
        resetForm()
        dispatch(fetchBudgetCaps({ limit: page_limit, page: pageNo })).unwrap()
      }
    }).catch((err: any) => {
      DisplaySnackbar(err || 'Unable to save budget cap', "error", enqueueSnackbar)
    })
  }

  if (!isAdmin) {
    return (
      <Box sx={{ display: 'flex', direction: 'column' }}>
        <SidebarNav currentPage={nav_finance_budget_caps} />
        <Box sx={{ mt: 10, p: 2, flexGrow: 1 }}>
          <Alert severity="warning">You do not have permission to manage budget caps.</Alert>
        </Box>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', direction: 'column' }}>
      <SidebarNav currentPage={nav_finance_budget_caps} />

      <Grid2 container spacing={2} padding={2} sx={{ mt: 10, flexGrow: 1 }}>
        <Grid2 size={{ xs: 6, md: 8 }}>
          <TextField
            placeholder='Search budget cap'
            variant="outlined"
            size='small'
            value={searchText}
            onChange={(e) => { setSearchText(e.target.value) }}
            onKeyDown={(ev) => { if (ev.key == "Enter") { handleSearch() } }}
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
            <Button variant="contained" startIcon={<Add />} size="small" onClick={() => { setCreateDialog(true) }}>
              Add New
            </Button>
          </Box>
        </Grid2>
        <Grid2 size={{ xs: 6, md: 12 }}>
          <TableContainer component={Paper}>
            <Table sx={{ '& .MuiTableCell-head': { lineHeight: 0.8, backgroundColor: "#fadbda", fontWeight: 'bold' } }}>
              <TableHead>
                <TableRow>
                  <TableCell>Year / Label</TableCell>
                  <TableCell>Cap Amount</TableCell>
                  <TableCell>From</TableCell>
                  <TableCell>To</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {budgetCaps.list.length > 0 ? budgetCaps.list.map((row: any) => (
                  <TableRowStyled key={row.id}>
                    <TableCell>{row.label}</TableCell>
                    <TableCell>{row.cap_amount}</TableCell>
                    <TableCell>{moment(row.from_date).format('DD-MM-YYYY')}</TableCell>
                    <TableCell>{moment(row.to_date).format('DD-MM-YYYY')}</TableCell>
                    <TableCell><Chip label={row.is_active ? 'Active' : 'Inactive'} color={row.is_active ? 'success' : 'default'} size='small' /></TableCell>
                    <TableCell><MdOutlineEdit onClick={() => {
                      setForm({
                        id: row.id,
                        label: row.label,
                        cap_amount: row.cap_amount,
                        from_date: dayjs(row.from_date),
                        to_date: dayjs(row.to_date),
                        remarks: row.remarks || ''
                      })
                      setCreateDialog(true)
                    }} /></TableCell>
                  </TableRowStyled>
                )) : <TableRow key={0}>
                  <TableCell colSpan={6} align='center'>No Data</TableCell>
                </TableRow>}
              </TableBody>
            </Table>
          </TableContainer>

          <Pagination count={Math.ceil(budgetCaps.count / page_limit)} shape="rounded" sx={{
            '& > .MuiPagination-ul': { justifyContent: 'center' }, mt: 2
          }} onChange={(e: any, value: number) => {
            setPageNo(value)
            dispatch(fetchBudgetCaps({ limit: page_limit, page: value }))
          }} />
        </Grid2>
      </Grid2>

      <Dialog
        maxWidth={'sm'}
        fullWidth
        open={createDialog}
        onClose={(event, reason) => {
          if (reason == "backdropClick") { return }
          resetForm()
        }}>
        <DialogTitle>{form.id ? 'Update Budget Cap' : 'Create New Budget Cap'}</DialogTitle>
        <DialogContent>
          <Grid2 container spacing={2}>
            <Grid2 size={12}>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Year / Label (e.g. FY 2026-27)"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </Grid2>
            <Grid2 size={12}>
              <TextField
                margin="normal"
                required
                fullWidth
                type="number"
                label="Max Cap Amount"
                value={form.cap_amount}
                onChange={(e) => setForm({ ...form, cap_amount: e.target.value })} />
            </Grid2>
            <Grid2 size={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="From Date"
                  sx={{ width: '100%', mt: 1 }}
                  slotProps={{ textField: { size: 'small' } }}
                  value={form.from_date}
                  onChange={(e: any) => setForm({ ...form, from_date: e })}
                />
              </LocalizationProvider>
            </Grid2>
            <Grid2 size={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="To Date"
                  sx={{ width: '100%', mt: 1 }}
                  slotProps={{ textField: { size: 'small' } }}
                  value={form.to_date}
                  onChange={(e: any) => setForm({ ...form, to_date: e })}
                />
              </LocalizationProvider>
            </Grid2>
            <Grid2 size={12}>
              <TextField
                margin="normal"
                fullWidth
                multiline
                minRows={2}
                label="Remarks"
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </Grid2>
          </Grid2>
        </DialogContent>
        <DialogActions>
          {form.id && <Button onClick={() => {
            setCreateDialog(false)
            setDeleteDialog({ dialog: true, id: form.id, name: form.label })
          }} sx={{ color: '#bb0037' }}>Delete</Button>}
          <Button onClick={resetForm} sx={{ color: '#bb0037' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">{form.id ? 'Update' : 'Save'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog maxWidth={'md'} open={loadingDialog}>
        <CircularProgress color='success' sx={{ m: 3 }} />
      </Dialog>

      <Dialog maxWidth={'sm'} open={deleteDialog.dialog}>
        <DialogTitle>Confirmation</DialogTitle>
        <DialogContent>
          Are you sure you want to delete {deleteDialog.name}?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDeleteDialog({ dialog: false, id: '', name: '' }) }} sx={{ color: '#bb0037' }}>No</Button>
          <Button variant="contained" size="small" onClick={() => {
            dispatch(deleteBudgetCap({ id: deleteDialog.id })).unwrap().then((res: any) => {
              setDeleteDialog({ dialog: false, id: '', name: '' })
              resetForm()
              DisplaySnackbar(res, res.includes('success') ? 'success' : 'error', enqueueSnackbar)
              dispatch(fetchBudgetCaps({ limit: page_limit, page: pageNo }))
            }).catch((err: any) => {
              enqueueSnackbar('Unable to delete budget cap', { variant: 'error' });
            })
          }}>Yes</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
