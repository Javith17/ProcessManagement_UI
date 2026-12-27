import * as React from 'react';
import { useEffect, useRef } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {
  Box, Button, Grid2, TextField, Paper, Pagination, FormControl, InputLabel, Select, MenuItem, Chip, Alert, InputAdornment, Card, Typography,
  FormLabel, RadioGroup, FormControlLabel, Radio, CircularProgress
} from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { Search, Add } from '@mui/icons-material';
import { IoMdCloseCircle } from "react-icons/io";
import Autocomplete from '@mui/material/Autocomplete';
import { useSnackbar } from 'notistack';
import moment from 'moment';
import V2PageShell from '../components/V2PageShell';
import V2Drawer from '../components/V2Drawer';
import StatTile from '../../components/StatTile';
import RefreshButton from '../../components/RefreshButton';
import OrderPicker from '../../components/OrderPicker';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { fetchCapSummary, fetchFinanceCategories, fetchFinanceTransactions, createFinancePayment } from '../../slices/financeSlice';
import { fetchVendors, fetchSuppliers } from '../../slices/adminSlice';
import { fetchOrdersList } from '../../slices/quotationSlice';
import { createAttachment } from '../../slices/machineSlice';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { page_limit, VisuallyHiddenInput } from '../../constants';
import { ensureOrdersCategory, isOrdersCategoryRow } from '../../utils/ordersCategory';
import { V2TableRowStyled } from '../components/v2Table';
import { v2Colors } from '../theme';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

export default function V2FinanceTransactions() {
  const dispatch = useAppDispatch()
  const { enqueueSnackbar } = useSnackbar()

  const { transactions, capSummary, categories } = useAppSelector((state) => state.finance)
  const { vendors, suppliers } = useAppSelector((state) => state.admin)
  const { ordersList } = useAppSelector((state) => state.quotation)

  const [searchText, setSearchText] = React.useState("")
  const [withTaxFilter, setWithTaxFilter] = React.useState("")
  const [categoryId, setCategoryId] = React.useState("")
  const [fromDate, setFromDate] = React.useState<any>(null)
  const [toDate, setToDate] = React.useState<any>(null)
  const [pageNo, setPageNo] = React.useState(1)
  const alertedRef = useRef(false)

  // New Payment drawer
  const [showPaymentDrawer, setShowPaymentDrawer] = React.useState(false)
  const [paymentCategoryId, setPaymentCategoryId] = React.useState('')
  const [paymentAmount, setPaymentAmount] = React.useState('')
  const [paymentPayee, setPaymentPayee] = React.useState<any>(null)
  const [paymentOrder, setPaymentOrder] = React.useState<any>(null)
  const [paymentMode, setPaymentMode] = React.useState('Cash')
  const [paymentWithTax, setPaymentWithTax] = React.useState(true)
  const [paymentRemarks, setPaymentRemarks] = React.useState('')
  const [paymentFiles, setPaymentFiles] = React.useState<Array<any>>([])
  const [paymentFileNames, setPaymentFileNames] = React.useState<Array<string>>([])
  const [paymentErrors, setPaymentErrors] = React.useState<any>({})
  const [paymentSubmitting, setPaymentSubmitting] = React.useState(false)

  const paymentCategories = categories.list.filter((c: any) => !c.type || c.type === 'Payment' || c.type === 'Both')
  const selectedPaymentCategory = paymentCategories.find((c: any) => c.id === paymentCategoryId)
  const isPaymentOrdersCategory = isOrdersCategoryRow(selectedPaymentCategory)

  const payToOptions = [
    ...(vendors.list || []).map((v: any) => ({ type: 'vendor', id: v.id, name: v.vendor_name })),
    ...(suppliers.list || []).map((s: any) => ({ type: 'supplier', id: s.id, name: s.supplier_name }))
  ]

  const resetPaymentForm = () => {
    setPaymentCategoryId('')
    setPaymentAmount('')
    setPaymentPayee(null)
    setPaymentOrder(null)
    setPaymentMode('Cash')
    setPaymentWithTax(true)
    setPaymentRemarks('')
    setPaymentFiles([])
    setPaymentFileNames([])
    setPaymentErrors({})
  }

  const openPaymentDrawer = () => {
    resetPaymentForm()
    setShowPaymentDrawer(true)
  }

  const validatePayment = () => {
    const newErrors: any = {}
    if (!paymentCategoryId) newErrors.categoryId = 'Select a category'
    if (!paymentAmount || Number(paymentAmount) <= 0) newErrors.amount = 'Enter a valid amount'
    if (!paymentMode) newErrors.mode = 'Select a payment mode'
    if (isPaymentOrdersCategory && !paymentOrder) newErrors.order = 'Select an order'
    return newErrors
  }

  const uploadPaymentAttachments = (id: string) => {
    dispatch(createAttachment({ files: paymentFiles, type: 'finance_transaction', type_id: id })).unwrap()
      .then(() => { setShowPaymentDrawer(false); loadTransactions(pageNo); dispatch(fetchCapSummary()) })
      .catch(() => { setShowPaymentDrawer(false); loadTransactions(pageNo); dispatch(fetchCapSummary()) })
  }

  const handleSubmitPayment = () => {
    const newErrors = validatePayment()
    if (Object.keys(newErrors).length > 0) {
      setPaymentErrors(newErrors)
      return
    }
    setPaymentSubmitting(true)
    dispatch(createFinancePayment(isPaymentOrdersCategory ? {
      category_id: paymentCategoryId,
      amount: Number(paymentAmount),
      with_tax: paymentWithTax,
      order_id: paymentOrder?.id,
      customer_id: paymentOrder?.customer?.id,
      mode: paymentMode,
      remarks: paymentRemarks
    } : {
      category_id: paymentCategoryId,
      amount: Number(paymentAmount),
      with_tax: paymentWithTax,
      payee_type: paymentPayee?.type,
      payee_id: paymentPayee?.id,
      mode: paymentMode,
      remarks: paymentRemarks
    })).unwrap().then((res: any) => {
      setPaymentSubmitting(false)
      DisplaySnackbar(res?.message || 'Payment recorded successfully', 'success', enqueueSnackbar)
      if (paymentFiles.length > 0 && res?.id) {
        uploadPaymentAttachments(res.id)
      } else {
        setShowPaymentDrawer(false)
        loadTransactions(pageNo)
        dispatch(fetchCapSummary())
      }
    }).catch((err: any) => {
      setPaymentSubmitting(false)
      DisplaySnackbar(err.message || 'Unable to record payment', 'error', enqueueSnackbar)
    })
  }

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
    dispatch(fetchVendors({ limit: 1000, page: 1 }))
    dispatch(fetchSuppliers({ limit: 1000, page: 1 }))
    dispatch(fetchOrdersList({}))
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
    <V2PageShell currentPage="financeTransactions">
      <Grid2 container spacing={2}>

        <Grid2 size={12}>
          <Grid2 container spacing={2}>
            <Grid2 size={{ xs: 12, md: 7 }}>
              <Grid2 container spacing={2}>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Total Paid" value={capSummary?.totalPaid ?? '0'} sub={`${capSummary?.percentUsed ?? 0}% of cap`} color={capSummary?.isExceeded ? v2Colors.primary : v2Colors.secondary} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="With Tax Paid" value={capSummary?.withTaxPaid ?? '0'} color={v2Colors.primary} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Without Tax Paid" value={capSummary?.withoutTaxPaid ?? '0'} color={v2Colors.primary} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Total Cap" value={capSummary?.capAmount ?? '0'} color={v2Colors.primary} />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6 }}>
                  <StatTile compact label="Pending Limit" value={capSummary?.pendingLimit ?? '0'} color={capSummary?.isExceeded ? v2Colors.primary : v2Colors.secondary} />
                </Grid2>
                {capSummary?.isExceeded && (
                  <Grid2 size={12}>
                    <Alert severity="error">Budget cap exceeded!</Alert>
                  </Grid2>
                )}
              </Grid2>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 5 }}>
              <Card sx={{ p: 2, height: '100%', border: `1px solid ${v2Colors.line}`, boxShadow: 'none' }}>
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
          <Button variant="contained" size="small" onClick={openPaymentDrawer}>New Payment</Button>
        </Grid2>

        <Grid2 size={12}>
          <TableContainer component={Paper} sx={{ border: `1px solid ${v2Colors.line}`, boxShadow: 'none' }}>
            <Table>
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
                  <V2TableRowStyled key={row.id}>
                    <TableCell>{moment(row.created_at).format('DD-MM-YYYY')}</TableCell>
                    <TableCell><Chip size='small' label={row.with_tax ? 'With Tax' : 'Without Tax'} color={row.with_tax ? 'success' : 'default'} /></TableCell>
                    <TableCell>{row.category_name}</TableCell>
                    <TableCell>{row.amount}</TableCell>
                    <TableCell>{row.payee_name || row.customer_name || '-'}</TableCell>
                    <TableCell>{row.order_no || '-'}</TableCell>
                    <TableCell>{row.mode || '-'}</TableCell>
                    <TableCell>{row.remarks || '-'}</TableCell>
                    <TableCell><Chip size='small' variant='outlined' label={row.source} /></TableCell>
                  </V2TableRowStyled>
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

      {/* New Payment Drawer */}

      <V2Drawer
        width={560}
        open={showPaymentDrawer}
        onClose={() => setShowPaymentDrawer(false)}
        title="New Payment"
        actions={<>
          <Button variant='outlined' onClick={() => setShowPaymentDrawer(false)}>Cancel</Button>
          <Button variant='contained' color="secondary" onClick={handleSubmitPayment} disabled={paymentSubmitting}>Save Payment</Button>
        </>}
      >
        <Grid2 container spacing={2}>
          <Grid2 size={12}>
            <FormControl fullWidth size='small' required error={!!paymentErrors.categoryId}>
              <InputLabel>Category</InputLabel>
              <Select label="Category" value={paymentCategoryId} onChange={(e) => {
                setPaymentCategoryId(e.target.value); setPaymentPayee(null); setPaymentOrder(null)
                const chosen = paymentCategories.find((c: any) => c.id === e.target.value)
                setPaymentWithTax(chosen?.with_tax !== false)
              }}>
                {paymentCategories.map((c: any) => (
                  <MenuItem key={c.id} value={c.id}>{c.category_name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid2>

          <Grid2 size={12}>
            <TextField
              fullWidth
              size='small'
              required
              type="number"
              label="Amount"
              error={!!paymentErrors.amount}
              helperText={paymentErrors.amount}
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
            />
          </Grid2>

          {isPaymentOrdersCategory ? (
            <Grid2 size={12}>
              <OrderPicker
                options={ordersList}
                value={paymentOrder}
                onChange={setPaymentOrder}
                label="Order"
                error={!!paymentErrors.order}
                helperText={paymentErrors.order}
              />
            </Grid2>
          ) : (
            <Grid2 size={12}>
              <Autocomplete
                fullWidth
                size='small'
                options={payToOptions}
                value={paymentPayee}
                getOptionLabel={(option: any) => option?.name ? `${option.name} (${option.type})` : ''}
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                onChange={(e, value) => setPaymentPayee(value)}
                renderInput={(params) => <TextField {...params} label="Pay To (Vendor/Supplier) - optional" />}
              />
            </Grid2>
          )}

          <Grid2 size={12}>
            <FormControl fullWidth size='small' required error={!!paymentErrors.mode}>
              <InputLabel>Mode of Payment</InputLabel>
              <Select label="Mode of Payment" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="Cheque">Cheque</MenuItem>
              </Select>
            </FormControl>
          </Grid2>

          <Grid2 size={12}>
            <FormControl>
              <FormLabel>Tax</FormLabel>
              <RadioGroup
                row
                value={paymentWithTax ? 'with_tax' : 'without_tax'}
                onChange={(e) => setPaymentWithTax(e.target.value === 'with_tax')}>
                <FormControlLabel value="with_tax" control={<Radio />} label="With Tax" />
                <FormControlLabel value="without_tax" control={<Radio />} label="Without Tax" />
              </RadioGroup>
            </FormControl>
          </Grid2>

          <Grid2 size={12}>
            <TextField
              fullWidth
              size='small'
              multiline
              minRows={3}
              label="Remarks"
              value={paymentRemarks}
              onChange={(e) => setPaymentRemarks(e.target.value)}
            />
          </Grid2>

          <Grid2 size={12}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: paymentFileNames.length ? 1.5 : 0 }}>
              {paymentFileNames.map((name: string) => (
                <Box key={name} sx={{
                  display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: v2Colors.surface2,
                  border: `1px solid ${v2Colors.line}`, borderRadius: '20px', padding: '4px 6px 4px 12px',
                  fontSize: '13px', fontWeight: 600,
                }}>
                  {name}
                  <Box component="button" type="button" onClick={() => {
                    setPaymentFiles(paymentFiles.filter((f) => f.name != name))
                    setPaymentFileNames(paymentFileNames.filter((f) => f != name))
                  }} sx={{ border: 0, background: 'none', cursor: 'pointer', color: v2Colors.muted, display: 'flex', alignItems: 'center', p: 0, '&:hover': { color: v2Colors.primary } }}>
                    <IoMdCloseCircle size={16} />
                  </Box>
                </Box>
              ))}
            </Box>
            <Button
              size='small'
              component="label"
              role={undefined}
              variant="outlined"
              tabIndex={-1}
              startIcon={<Add />}
            >
              Upload files
              <VisuallyHiddenInput
                type="file"
                multiple
                onChange={(event: any) => {
                  event.preventDefault()
                  const chosenFiles = Array.prototype.slice.call(event.target.files)
                  setPaymentFiles([...paymentFiles, ...chosenFiles])
                  setPaymentFileNames([...paymentFileNames, ...chosenFiles.map((f: any) => f.name)])
                }}
              />
            </Button>
          </Grid2>
        </Grid2>

        {paymentSubmitting && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <CircularProgress color='secondary' size={28} />
          </Box>
        )}
      </V2Drawer>
    </V2PageShell>
  );
}
