import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { MdOutlineEdit } from "react-icons/md";
import { Box, Button, Grid2, InputAdornment, Paper, TextField, CircularProgress, Pagination, Chip, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import SidebarNav from './SidebarNav';
import { useAppDispatch, useAppSelector } from '../hooks/redux-hooks';
import { useEffect } from 'react';
import { createFinanceCategory, deleteFinanceCategory, fetchFinanceCategories, updateFinanceCategory } from '../slices/financeSlice';
import { Add, Search } from '@mui/icons-material';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import DialogTitle from '@mui/material/DialogTitle';
import { nav_finance_categories, page_limit, TableRowStyled } from '../constants';
import { ensureOrdersCategory, isOrdersCategoryRow } from '../utils/ordersCategory';
import RefreshButton from '../components/RefreshButton';
import { useSnackbar } from 'notistack';
import DisplaySnackbar from '../utils/DisplaySnackbar';

export default function FinanceCategories() {
  const dispatch = useAppDispatch()
  const { enqueueSnackbar } = useSnackbar()

  const { categories, status } = useAppSelector(
    (state) => state.finance
  );

  const [searchText, setSearchText] = React.useState("")
  const [createDialog, setCreateDialog] = React.useState(false)
  const [categoryName, setCategoryName] = React.useState("")
  const [categoryType, setCategoryType] = React.useState("Both")
  const [withTax, setWithTax] = React.useState(true)
  const [selectedCategory, setSelectedCategory] = React.useState({ id: '', name: '' })
  const [loadingDialog, setLoadingDialog] = React.useState(false)
  const [deleteDialog, setDeleteDialog] = React.useState({ dialog: false, id: '', name: '' })
  const [pageNo, setPageNo] = React.useState(1)

  useEffect(() => {
    dispatch(fetchFinanceCategories({ limit: page_limit, page: pageNo })).unwrap().then((res: any) => {
      ensureOrdersCategory(dispatch, res.list, () => dispatch(fetchFinanceCategories({ limit: page_limit, page: pageNo })))
    })
  }, [dispatch])

  useEffect(() => {
    setLoadingDialog(status.includes('loading'))
  }, [status])

  const handleSearch = () => {
    dispatch(fetchFinanceCategories({ searchText })).unwrap()
  }

  const handleRefresh = () => {
    dispatch(fetchFinanceCategories({ limit: page_limit, page: pageNo, searchText })).unwrap()
  }

  const resetForm = () => {
    setCreateDialog(false)
    setSelectedCategory({ id: '', name: '' })
    setCategoryName("")
    setCategoryType("Both")
    setWithTax(true)
  }

  const handleNewCategory = () => {
    dispatch(createFinanceCategory({
      category_name: categoryName,
      type: categoryType,
      with_tax: withTax
    })).unwrap().then((res) => {
      DisplaySnackbar(res, res.includes('success') ? "success" : "error", enqueueSnackbar)
      if (res.includes('success')) {
        resetForm()
        dispatch(fetchFinanceCategories({ limit: page_limit, page: pageNo })).unwrap()
      }
    }).catch((err) => {
      DisplaySnackbar(err.message, "error", enqueueSnackbar)
    })
  }

  const handleUpdateCategory = () => {
    dispatch(updateFinanceCategory({
      id: selectedCategory.id,
      category_name: categoryName,
      type: categoryType,
      with_tax: withTax
    })).unwrap().then((res) => {
      DisplaySnackbar(res, res.includes('success') ? "success" : "error", enqueueSnackbar)
      if (res.includes('success')) {
        resetForm()
        dispatch(fetchFinanceCategories({ limit: page_limit, page: pageNo })).unwrap()
      }
    }).catch((err) => {
      DisplaySnackbar(err.message, "error", enqueueSnackbar)
    })
  }

  return (
    <Box sx={{ display: 'flex', direction: 'column' }}>
      <SidebarNav currentPage={nav_finance_categories} />

      <Grid2 container spacing={2} padding={2} sx={{ mt: 10, flexGrow: 1 }}>
        <Grid2 size={{ xs: 6, md: 8 }}>
          <TextField
            placeholder='Search category'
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
                  <TableCell>Category Name</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Tax</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.list.length > 0 ? categories.list.map((row: any) => (
                  <TableRowStyled key={row.id}>
                    <TableCell>{row.category_name}</TableCell>
                    <TableCell>
                      <Chip label={row.type} size='small' />
                      {isOrdersCategoryRow(row) && <Chip label="Built-in" size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />}
                    </TableCell>
                    <TableCell>{row.with_tax === false ? 'Without Tax' : 'With Tax'}</TableCell>
                    <TableCell>{!isOrdersCategoryRow(row) && <MdOutlineEdit onClick={() => {
                      setSelectedCategory({ id: row.id, name: row.category_name })
                      setCategoryName(row.category_name)
                      setCategoryType(row.type || 'Both')
                      setWithTax(row.with_tax !== false)
                      setCreateDialog(true)
                    }} />}</TableCell>
                  </TableRowStyled>
                )) : <TableRow key={0}>
                  <TableCell colSpan={4} align='center'>No Data</TableCell>
                </TableRow>}
              </TableBody>
            </Table>
          </TableContainer>

          <Pagination count={Math.ceil(categories.count / page_limit)} shape="rounded" sx={{
            '& > .MuiPagination-ul': { justifyContent: 'center' }, mt: 2
          }} onChange={(e: any, value: number) => {
            setPageNo(value)
            dispatch(fetchFinanceCategories({ limit: page_limit, page: value }))
          }} />
        </Grid2>
      </Grid2>

      <Dialog
        maxWidth={'md'}
        open={createDialog}
        onClose={(event, reason) => {
          if (reason == "backdropClick") { return }
          resetForm()
        }}>
        <DialogTitle>{selectedCategory?.id && selectedCategory?.id?.length > 0 ? 'Update Category' : 'Create New Category'}</DialogTitle>
        <DialogContent>
          <Grid2 container spacing={2}>
            <Grid2 size={12}>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Category Name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)} />
            </Grid2>
            <Grid2 size={12}>
              <Select
                fullWidth
                size='small'
                value={categoryType}
                onChange={(e) => setCategoryType(e.target.value)}>
                <MenuItem value="Both">Both (Payment &amp; Receipt)</MenuItem>
                <MenuItem value="Payment">Payment only</MenuItem>
                <MenuItem value="Receipt">Receipt only</MenuItem>
              </Select>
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
          </Grid2>
        </DialogContent>
        <DialogActions>
          {selectedCategory?.id && selectedCategory?.id?.length > 0 && <Button onClick={() => {
            setCreateDialog(false)
            setDeleteDialog({ dialog: true, id: selectedCategory.id, name: selectedCategory.name })
          }} sx={{ color: '#bb0037' }}>Delete</Button>}
          <Button onClick={resetForm} sx={{ color: '#bb0037' }}>Cancel</Button>
          <Button onClick={() => {
            if (selectedCategory?.id && selectedCategory?.id?.length) {
              handleUpdateCategory();
            } else {
              handleNewCategory();
            }
          }} variant="contained">{selectedCategory?.id && selectedCategory?.id?.length > 0 ? 'Update' : 'Save'}</Button>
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
            dispatch(deleteFinanceCategory({ id: deleteDialog.id })).unwrap().then((res: any) => {
              setDeleteDialog({ dialog: false, id: '', name: '' })
              resetForm()
              DisplaySnackbar(res, res.includes('success') ? 'success' : 'error', enqueueSnackbar)
              dispatch(fetchFinanceCategories({ limit: page_limit, page: pageNo }))
            }).catch((err: any) => {
              enqueueSnackbar('Unable to delete category', { variant: 'error' });
            })
          }}>Yes</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
