import * as React from 'react';
import { useEffect, useRef } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {
  Box, Button, Grid2, TextField, Paper, Pagination, FormControl, InputLabel, Select, MenuItem, Chip, Alert, InputAdornment, Card, Typography
} from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { Search } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import moment from 'moment';
import SidebarNav from './SidebarNav';
import StatTile from '../components/StatTile';
import RefreshButton from '../components/RefreshButton';
import { useAppDispatch, useAppSelector } from '../hooks/redux-hooks';
import { fetchCapSummary, fetchFinanceCategories, fetchFinanceTransactions } from '../slices/financeSlice';
import DisplaySnackbar from '../utils/DisplaySnackbar';
import { nav_finance_transactions, page_limit, primaryColor, secondaryColor, errorTextColor, TableRowStyled } from '../constants';
import { ensureOrdersCategory } from '../utils/ordersCategory';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

export default function FinanceTransactions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { transactions, capSummary, categories } = useAppSelector((state) => state.finance)

  const [searchText, setSearchText] = React.useState("")
  const [withTaxFilter, setWithTaxFilter] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [fromDate, setFromDate] = React.useState<any>(null)
  const [toDate, setToDate] = React.useState<any>(null)
  const [pageNo, setPageNo] = React.useState(1)
  const alertedRef = useRef(false)

  const loadTransactions = (page: number = pageNo) => {
    dispatch(fetchFinanceTransactions({
      limit: page_limit,
      page,
      searchText,
      with_tax: withTaxFilter ? withTaxFilter === 'with_tax' : undefined,
      category_id: categoryId || undefined,
      from_date: fromDate ? fromDate.format('YYYY-MM-DD') : undefined,
      to_date: toDate ? toDate.format('YYYY-MM-DD') : undefined
    }))
  }

  useEffect(() => {
    dispatch(fetchCapSummary())
    dispatch(fetchFinanceCategories({ limit: 100, page: 1 })).unwrap().then((res: any) => {
      ensureOrdersCategory(dispatch, res.list, () => dispatch(fetchFinanceCategories({ limit: 100, page: 1 })))
    })
    loadTransactions(1)
  }, [dispatch])

  useEffect(() => {
    if (capSummary?.isExceeded && !alertedRef.current) {
      alertedRef.current = true
      DisplaySnackbar('Budget cap exceeded for the active period', 'error', enqueueSnackbar)
    }
  }, [capSummary?.isExceeded])

  const handleSearch = () => {
    setPageNo(1)
    loadTransactions(1)
  }

  const handleRefresh = () => {
    dispatch(fetchCapSummary())
    loadTransactions(pageNo)
  }

  return (
    <Box sx={{ display: 'flex', direction: 'column' }}>
      <SidebarNav currentPage={nav_finance_transactions} />

      <Grid2 container spacing={2} padding={2} sx={{ mt: 10, flexGrow: 1 }}>

        <Grid2 size={12}>
          <Grid2 container spacing={2}>
            <Grid2 size={{ xs: 12, md: 7 }}>
              <Grid2 container spacing={2}>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Total Paid" value={capSummary?.totalPaid ?? '0'} sub={`${capSummary?.percentUsed ?? 0}% of cap`} color={capSummary?.isExceeded ? errorTextColor : secondaryColor} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="With Tax Paid" value={capSummary?.withTaxPaid ?? '0'} color={primaryColor} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Without Tax Paid" value={capSummary?.withoutTaxPaid ?? '0'} color={primaryColor} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Total Cap" value={capSummary?.capAmount ?? '0'} color={primaryColor} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Pending Limit" value={capSummary?.pendingLimit ?? '0'} color={capSummary?.isExceeded ? errorTextColor : secondaryColor} />
                </Grid2>
                {capSummary?.isExceeded && (
                  <Grid2 size={12}>
                    <Alert severity="error">Budget cap exceeded!</Alert>
                  </Grid2>
                )}
              </Grid2>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 5 }}>
              <Card sx={{ p: 2, height: '100%' }}>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700 }}>Payments by Category</Typography>
                {capSummary?.byCategory && capSummary.byCategory.length > 0 ? (
                  <PieChart
                    height={190}
                    series={[{
                      data: capSummary.byCategory.map((c: any, i: number) => ({ id: i, value: Number(c.total), label: c.category_name })),
                      innerRadius: 40,
                      outerRadius: 75,
                      arcLabel: (params) => params.label ?? '',
                      arcLabelMinAngle: 20,
                    }]}
                    slotProps={{
                      legend: { direction: 'column', position: { vertical: 'middle', horizontal: 'right' }, padding: 2, itemMarkWidth: 10, itemMarkHeight: 10, labelStyle: { fontSize: 11 } },
                    }}
                  />
                ) : <Typography color="text.secondary">No payment data yet.</Typography>}
              </Card>
            </Grid2>
          </Grid2>
        </Grid2>

        <Grid2 size={12}>
          <Grid2 container spacing={2} alignItems="center">
            <Grid2 size={{ xs: 12, md: 3 }}>
              <TextField
                fullWidth
                placeholder='Search transactions'
                variant="outlined"
                size='small'
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(ev) => { if (ev.key == "Enter") { handleSearch() } }}
                slotProps={{ input: { startAdornment: (<InputAdornment position="start"><Search /></InputAdornment>) } }}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth size='small'>
                <InputLabel>Tax</InputLabel>
                <Select label="Tax" value={withTaxFilter} onChange={(e) => { setWithTaxFilter(e.target.value); }}>
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="with_tax">With Tax</MenuItem>
                  <MenuItem value="without_tax">Without Tax</MenuItem>
                </Select>
              </FormControl>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth size='small'>
                <InputLabel>Category</InputLabel>
                <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <MenuItem value="">All</MenuItem>
                  {categories.list.map((c: any) => (
                    <MenuItem key={c.id} value={c.id}>{c.category_name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid2>
            <Grid2 size={{ xs: 6, md: 2 }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker label="From" sx={{ width: '100%' }} slotProps={{ textField: { size: 'small' } }} value={fromDate} onChange={(v: any) => setFromDate(v)} />
              </LocalizationProvider>
            </Grid2>
            <Grid2 size={{ xs: 6, md: 2 }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker label="To" sx={{ width: '100%' }} slotProps={{ textField: { size: 'small' } }} value={toDate} onChange={(v: any) => setToDate(v)} />
              </LocalizationProvider>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 1 }}>
              <Button fullWidth variant='contained' size='small' onClick={handleSearch}>Filter</Button>
            </Grid2>
          </Grid2>
        </Grid2>

        <Grid2 size={12} display="flex" justifyContent="flex-end" gap={1}>
          <RefreshButton onClick={handleRefresh} />
          <Button variant="contained" size="small" onClick={() => navigate('/finance/payment-entry')}>New Payment</Button>
        </Grid2>

        <Grid2 size={12}>
          <TableContainer component={Paper}>
            <Table sx={{ '& .MuiTableCell-head': { lineHeight: 0.8, backgroundColor: "#fadbda", fontWeight: 'bold' } }}>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Tax</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Pay To / Customer</TableCell>
                  <TableCell>Order No</TableCell>
                  <TableCell>Mode</TableCell>
                  <TableCell>Remarks</TableCell>
                  <TableCell>Source</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.list.length > 0 ? transactions.list.map((row: any) => (
                  <TableRowStyled key={row.id}>
                    <TableCell>{moment(row.created_at).format('DD-MM-YYYY')}</TableCell>
                    <TableCell><Chip size='small' label={row.with_tax ? 'With Tax' : 'Without Tax'} color={row.with_tax ? 'success' : 'default'} /></TableCell>
                    <TableCell>{row.category_name}</TableCell>
                    <TableCell>{row.amount}</TableCell>
                    <TableCell>{row.payee_name || row.customer_name || '-'}</TableCell>
                    <TableCell>{row.order_no || '-'}</TableCell>
                    <TableCell>{row.mode || '-'}</TableCell>
                    <TableCell>{row.remarks || '-'}</TableCell>
                    <TableCell><Chip size='small' variant='outlined' label={row.source} /></TableCell>
                  </TableRowStyled>
                )) : <TableRow key={0}>
                  <TableCell colSpan={9} align='center'>No Data</TableCell>
                </TableRow>}
              </TableBody>
            </Table>
          </TableContainer>

          <Pagination count={Math.ceil(transactions.count / page_limit)} shape="rounded" sx={{
            '& > .MuiPagination-ul': { justifyContent: 'center' }, mt: 2
          }} onChange={(e: any, value: number) => {
            setPageNo(value)
            loadTransactions(value)
          }} />
        </Grid2>
      </Grid2>
    </Box>
  );
}
