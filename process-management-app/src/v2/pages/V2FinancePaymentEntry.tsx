import * as React from 'react';
import { useEffect } from 'react';
import { Button, Grid2, TextField, FormControl, InputLabel, Select, MenuItem, Card, CircularProgress, FormLabel, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import { ArrowBackIos, Add } from '@mui/icons-material';
import { IoMdCloseCircle } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import V2PageShell from '../components/V2PageShell';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { createFinancePayment, fetchFinanceCategories } from '../../slices/financeSlice';
import { fetchVendors, fetchSuppliers } from '../../slices/adminSlice';
import { fetchOrdersList } from '../../slices/quotationSlice';
import { createAttachment } from '../../slices/machineSlice';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { VisuallyHiddenInput } from '../../constants';
import { ensureOrdersCategory, isOrdersCategoryRow } from '../../utils/ordersCategory';
import OrderPicker from '../../components/OrderPicker';
import { v2Colors } from '../theme';
import Autocomplete from '@mui/material/Autocomplete';
import Dialog from '@mui/material/Dialog';

export default function V2FinancePaymentEntry() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { categories } = useAppSelector((state) => state.finance)
  const { vendors, suppliers } = useAppSelector((state) => state.admin)
  const { ordersList } = useAppSelector((state) => state.quotation)

  const [categoryId, setCategoryId] = React.useState('')
  const [amount, setAmount] = React.useState('')
  const [payee, setPayee] = React.useState<any>(null)
  const [order, setOrder] = React.useState<any>(null)
  const [mode, setMode] = React.useState('Cash')
  const [withTax, setWithTax] = React.useState(true)
  const [remarks, setRemarks] = React.useState('')
  const [files, setFiles] = React.useState<Array<any>>([])
  const [fileNames, setFileNames] = React.useState<Array<string>>([])
  const [errors, setErrors] = React.useState<any>({})
  const [submitting, setSubmitting] = React.useState(false)

  const selectedCategory = categories.list.find((c: any) => c.id === categoryId)
  const isOrdersCategory = isOrdersCategoryRow(selectedCategory)

  useEffect(() => {
    dispatch(fetchFinanceCategories({ type: 'Payment', limit: 100, page: 1 })).unwrap().then((res: any) => {
      ensureOrdersCategory(dispatch, res.list, () => dispatch(fetchFinanceCategories({ type: 'Payment', limit: 100, page: 1 })))
    })
    dispatch(fetchVendors({ limit: 1000, page: 1 }))
    dispatch(fetchSuppliers({ limit: 1000, page: 1 }))
    dispatch(fetchOrdersList({}))
  }, [dispatch])

  const payToOptions = [
    ...(vendors.list || []).map((v: any) => ({ type: 'vendor', id: v.id, name: v.vendor_name })),
    ...(suppliers.list || []).map((s: any) => ({ type: 'supplier', id: s.id, name: s.supplier_name }))
  ]

  const validate = () => {
    const newErrors: any = {}
    if (!categoryId) newErrors.categoryId = 'Select a category'
    if (!amount || Number(amount) <= 0) newErrors.amount = 'Enter a valid amount'
    if (!mode) newErrors.mode = 'Select a payment mode'
    if (isOrdersCategory && !order) newErrors.order = 'Select an order'
    return newErrors
  }

  const uploadAttachments = (id: string) => {
    dispatch(createAttachment({ files, type: 'finance_transaction', type_id: id })).unwrap()
      .then(() => navigate('/v2/finance/transactions'))
      .catch(() => navigate('/v2/finance/transactions'))
  }

  const handleSubmit = () => {
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    setSubmitting(true)
    dispatch(createFinancePayment(isOrdersCategory ? {
      category_id: categoryId,
      amount: Number(amount),
      with_tax: withTax,
      order_id: order?.id,
      customer_id: order?.customer?.id,
      mode,
      remarks
    } : {
      category_id: categoryId,
      amount: Number(amount),
      with_tax: withTax,
      payee_type: payee?.type,
      payee_id: payee?.id,
      mode,
      remarks
    })).unwrap().then((res: any) => {
      setSubmitting(false)
      DisplaySnackbar(res?.message || 'Payment recorded successfully', 'success', enqueueSnackbar)
      if (files.length > 0 && res?.id) {
        uploadAttachments(res.id)
      } else {
        navigate('/v2/finance/transactions')
      }
    }).catch((err: any) => {
      setSubmitting(false)
      DisplaySnackbar(err.message || 'Unable to record payment', 'error', enqueueSnackbar)
    })
  }

  return (
    <V2PageShell currentPage="financeTransactions">
      <Grid2 container spacing={2}>
        <Grid2 size={12}>
          <Button startIcon={<ArrowBackIos />} onClick={() => navigate(-1)}>Back</Button>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 3 }}>
            <Grid2 container spacing={2}>
              <Grid2 size={12}>
                <FormControl fullWidth size='small' required error={!!errors.categoryId}>
                  <InputLabel>Category</InputLabel>
                  <Select label="Category" value={categoryId} onChange={(e) => {
                    setCategoryId(e.target.value); setPayee(null); setOrder(null)
                    const chosen = categories.list.find((c: any) => c.id === e.target.value)
                    setWithTax(chosen?.with_tax !== false)
                  }}>
                    {categories.list.map((c: any) => (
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
                  error={!!errors.amount}
                  helperText={errors.amount}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Grid2>

              {isOrdersCategory ? (
                <Grid2 size={12}>
                  <OrderPicker
                    options={ordersList}
                    value={order}
                    onChange={setOrder}
                    label="Order"
                    error={!!errors.order}
                    helperText={errors.order}
                  />
                </Grid2>
              ) : (
                <Grid2 size={12}>
                  <Autocomplete
                    fullWidth
                    size='small'
                    options={payToOptions}
                    value={payee}
                    getOptionLabel={(option: any) => option?.name ? `${option.name} (${option.type})` : ''}
                    isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                    onChange={(e, value) => setPayee(value)}
                    renderInput={(params) => <TextField {...params} label="Pay To (Vendor/Supplier) - optional" />}
                  />
                </Grid2>
              )}

              <Grid2 size={12}>
                <FormControl fullWidth size='small' required error={!!errors.mode}>
                  <InputLabel>Mode of Payment</InputLabel>
                  <Select label="Mode of Payment" value={mode} onChange={(e) => setMode(e.target.value)}>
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
                    value={withTax ? 'with_tax' : 'without_tax'}
                    onChange={(e) => setWithTax(e.target.value === 'with_tax')}>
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
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </Grid2>
            </Grid2>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card sx={{ minHeight: '20vh', border: `1px solid ${v2Colors.line}` }}>
            <Card sx={{ textAlign: 'center', p: 1, fontWeight: 'bold', color: 'white', backgroundColor: v2Colors.info, borderRadius: 0 }}>Attachments</Card>
            {fileNames.map((name: string) => (
              <Card key={name} sx={{ p: 1, m: 1, display: 'flex', flexDirection: 'row' }}>
                {name}
                <IoMdCloseCircle style={{ width: '25px', height: '25px', color: 'gray', cursor: 'pointer', marginLeft: 'auto' }} onClick={() => {
                  setFiles(files.filter((f) => f.name != name))
                  setFileNames(fileNames.filter((f) => f != name))
                }} />
              </Card>
            ))}
            <Button
              size='small'
              component="label"
              role={undefined}
              variant="contained"
              sx={{ m: 1, backgroundColor: v2Colors.info }}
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
                  setFiles([...files, ...chosenFiles])
                  setFileNames([...fileNames, ...chosenFiles.map((f: any) => f.name)])
                }}
              />
            </Button>
          </Card>
        </Grid2>

        <Grid2 size={12}>
          <Button variant='outlined' sx={{ mr: 1 }} onClick={() => navigate(-1)}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit} disabled={submitting}>Save Payment</Button>
        </Grid2>
      </Grid2>

      <Dialog maxWidth={'md'} open={submitting}>
        <CircularProgress color='success' sx={{ m: 3 }} />
      </Dialog>
    </V2PageShell>
  );
}
