import * as React from 'react';
import { useEffect } from 'react';
import { Button, Grid2, TextField, FormControl, InputLabel, Select, MenuItem, Card, CircularProgress } from '@mui/material';
import { ArrowBackIos, Add } from '@mui/icons-material';
import { IoMdCloseCircle } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import V2PageShell from '../components/V2PageShell';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { createFinanceReceipt, fetchFinanceCategories } from '../../slices/financeSlice';
import { fetchCustomers } from '../../slices/adminSlice';
import { fetchOrdersList } from '../../slices/quotationSlice';
import { createAttachment } from '../../slices/machineSlice';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { VisuallyHiddenInput } from '../../constants';
import { ensureOrdersCategory, isOrdersCategoryRow } from '../../utils/ordersCategory';
import OrderPicker from '../../components/OrderPicker';
import { v2Colors } from '../theme';
import Autocomplete from '@mui/material/Autocomplete';
import Dialog from '@mui/material/Dialog';

export default function V2FinanceReceiptEntry() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { categories } = useAppSelector((state) => state.finance)
  const { customers } = useAppSelector((state) => state.admin)
  const { ordersList } = useAppSelector((state) => state.quotation)

  const [categoryId, setCategoryId] = React.useState('')
  const [amount, setAmount] = React.useState('')
  const [order, setOrder] = React.useState<any>(null)
  const [customer, setCustomer] = React.useState<any>(null)
  const [mode, setMode] = React.useState('Cash')
  const [remarks, setRemarks] = React.useState('')
  const [files, setFiles] = React.useState<Array<any>>([])
  const [fileNames, setFileNames] = React.useState<Array<string>>([])
  const [errors, setErrors] = React.useState<any>({})
  const [submitting, setSubmitting] = React.useState(false)

  const selectedCategory = categories.list.find((c: any) => c.id === categoryId)
  const isOrdersCategory = isOrdersCategoryRow(selectedCategory)

  useEffect(() => {
    dispatch(fetchFinanceCategories({ type: 'Receipt', limit: 100, page: 1 })).unwrap().then((res: any) => {
      ensureOrdersCategory(dispatch, res.list, () => dispatch(fetchFinanceCategories({ type: 'Receipt', limit: 100, page: 1 })))
    })
    dispatch(fetchCustomers({ limit: 1000, page: 1 }))
    dispatch(fetchOrdersList({}))
  }, [dispatch])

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
    dispatch(createFinanceReceipt(isOrdersCategory ? {
      category_id: categoryId,
      amount: Number(amount),
      order_id: order?.id,
      customer_id: order?.customer?.id,
      mode,
      remarks
    } : {
      category_id: categoryId,
      amount: Number(amount),
      customer_id: customer?.id,
      mode,
      remarks
    })).unwrap().then((res: any) => {
      setSubmitting(false)
      DisplaySnackbar(res?.message || 'Receipt recorded successfully', 'success', enqueueSnackbar)
      if (files.length > 0 && res?.id) {
        uploadAttachments(res.id)
      } else {
        navigate('/v2/finance/transactions')
      }
    }).catch((err: any) => {
      setSubmitting(false)
      DisplaySnackbar(err.message || 'Unable to record receipt', 'error', enqueueSnackbar)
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
                  <Select label="Category" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setOrder(null); setCustomer(null) }}>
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
                    options={customers.list || []}
                    value={customer}
                    getOptionLabel={(option: any) => option?.customer_name || ''}
                    isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                    onChange={(e, value) => setCustomer(value)}
                    renderInput={(params) => <TextField {...params} label="Customer - optional" />}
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
          <Button variant='contained' onClick={handleSubmit} disabled={submitting}>Save Receipt</Button>
        </Grid2>
      </Grid2>

      <Dialog maxWidth={'md'} open={submitting}>
        <CircularProgress color='success' sx={{ m: 3 }} />
      </Dialog>
    </V2PageShell>
  );
}
