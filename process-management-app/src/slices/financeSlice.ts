import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../api/axiosInstance";

type FinanceStateApi = {
    categories: {
        list: Array<any>,
        count: number
    },
    budgetCaps: {
        list: Array<any>,
        count: number
    },
    activeBudgetCap: any,
    transactions: {
        list: Array<any>,
        count: number
    },
    capSummary: {
        activeCap: any,
        totalPaid: string,
        remaining: string,
        percentUsed: number,
        isExceeded: boolean
    } | null,
    status: 'loading' | 'idle' | 'error',
    error: string | null,
    message: string | null
}

const initialState: FinanceStateApi = {
    categories: {
        list: [],
        count: 0
    },
    budgetCaps: {
        list: [],
        count: 0
    },
    activeBudgetCap: null,
    transactions: {
        list: [],
        count: 0
    },
    capSummary: null,
    status: 'idle',
    error: null,
    message: null
}

const authHeader = () => ({
    'Authorization': 'Bearer ' + JSON.parse(localStorage.getItem("userDetail") as string).accessToken
})

// ---------------- Category master ----------------

export const fetchFinanceCategories = createAsyncThunk('financeCategories', async (data?: { searchText?: String, limit?: number, page?: number, type?: string }) => {
    const response = await axiosInstance.get('finance/categoryList', {
        params: {
            search: data?.searchText,
            limit: data?.limit,
            page: data?.page,
            type: data?.type
        },
        headers: authHeader()
    })
    return response.data
})

export const createFinanceCategory = createAsyncThunk('createFinanceCategory', async (data: any) => {
    const response = await axiosInstance.post('finance/createCategory', data, { headers: authHeader() })
    return response.data.message
})

export const updateFinanceCategory = createAsyncThunk('updateFinanceCategory', async (data: any) => {
    const response = await axiosInstance.post('finance/updateCategory', data, { headers: authHeader() })
    return response.data.message
})

export const deleteFinanceCategory = createAsyncThunk('deleteFinanceCategory', async (data: any) => {
    const response = await axiosInstance.post('finance/deleteCategory', data, { headers: authHeader() })
    return response.data.message
})

// ---------------- Budget cap master ----------------

export const fetchBudgetCaps = createAsyncThunk('budgetCaps', async (data?: { searchText?: String, limit?: number, page?: number }) => {
    const response = await axiosInstance.get('finance/budgetCapList', {
        params: {
            search: data?.searchText,
            limit: data?.limit,
            page: data?.page
        },
        headers: authHeader()
    })
    return response.data
})

export const fetchActiveBudgetCap = createAsyncThunk('activeBudgetCap', async () => {
    const response = await axiosInstance.get('finance/activeBudgetCap', { headers: authHeader() })
    return response.data
})

export const createBudgetCap = createAsyncThunk('createBudgetCap', async (data: any, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.post('finance/createBudgetCap', data, { headers: authHeader() })
        return response.data.message
    } catch (err: any) {
        return rejectWithValue(err?.response?.data?.error || err.message)
    }
})

export const updateBudgetCap = createAsyncThunk('updateBudgetCap', async (data: any, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.post('finance/updateBudgetCap', data, { headers: authHeader() })
        return response.data.message
    } catch (err: any) {
        return rejectWithValue(err?.response?.data?.error || err.message)
    }
})

export const deleteBudgetCap = createAsyncThunk('deleteBudgetCap', async (data: any) => {
    const response = await axiosInstance.post('finance/deleteBudgetCap', data, { headers: authHeader() })
    return response.data.message
})

// ---------------- Manual entry screens ----------------

export const createFinancePayment = createAsyncThunk('createFinancePayment', async (data: any) => {
    const response = await axiosInstance.post('finance/createPayment', data, { headers: authHeader() })
    return response.data
})

export const createFinanceReceipt = createAsyncThunk('createFinanceReceipt', async (data: any) => {
    const response = await axiosInstance.post('finance/createReceipt', data, { headers: authHeader() })
    return response.data
})

// ---------------- Combined list + summary ----------------

export const fetchFinanceTransactions = createAsyncThunk('financeTransactions', async (data?: {
    transaction_type?: string, category_id?: string, from_date?: string, to_date?: string,
    searchText?: String, limit?: number, page?: number
}) => {
    const response = await axiosInstance.get('finance/transactionList', {
        params: {
            transaction_type: data?.transaction_type,
            category_id: data?.category_id,
            from_date: data?.from_date,
            to_date: data?.to_date,
            search: data?.searchText,
            limit: data?.limit,
            page: data?.page
        },
        headers: authHeader()
    })
    return response.data
})

export const fetchCapSummary = createAsyncThunk('capSummary', async () => {
    const response = await axiosInstance.get('finance/capSummary', { headers: authHeader() })
    return response.data
})

const financeSlice = createSlice({
    name: 'finance',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFinanceCategories.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(fetchFinanceCategories.fulfilled, (state, action) => {
                state.status = 'idle';
                state.categories = action.payload
            })
            .addCase(fetchFinanceCategories.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to load categories"
            })

            .addCase(createFinanceCategory.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(createFinanceCategory.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })
            .addCase(createFinanceCategory.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to create category"
            })

            .addCase(updateFinanceCategory.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })

            .addCase(deleteFinanceCategory.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })

            .addCase(fetchBudgetCaps.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(fetchBudgetCaps.fulfilled, (state, action) => {
                state.status = 'idle';
                state.budgetCaps = action.payload
            })
            .addCase(fetchBudgetCaps.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to load budget caps"
            })

            .addCase(fetchActiveBudgetCap.fulfilled, (state, action) => {
                state.activeBudgetCap = action.payload
            })

            .addCase(createBudgetCap.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(createBudgetCap.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })
            .addCase(createBudgetCap.rejected, (state, action: any) => {
                state.status = 'error';
                state.error = action.payload || "Unable to create budget cap"
            })

            .addCase(updateBudgetCap.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(updateBudgetCap.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })
            .addCase(updateBudgetCap.rejected, (state, action: any) => {
                state.status = 'error';
                state.error = action.payload || "Unable to update budget cap"
            })

            .addCase(deleteBudgetCap.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })

            .addCase(createFinancePayment.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(createFinancePayment.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload?.message
            })
            .addCase(createFinancePayment.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to record payment"
            })

            .addCase(createFinanceReceipt.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(createFinanceReceipt.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload?.message
            })
            .addCase(createFinanceReceipt.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to record receipt"
            })

            .addCase(fetchFinanceTransactions.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(fetchFinanceTransactions.fulfilled, (state, action) => {
                state.status = 'idle';
                state.transactions = action.payload
            })
            .addCase(fetchFinanceTransactions.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to load transactions"
            })

            .addCase(fetchCapSummary.fulfilled, (state, action) => {
                state.capSummary = action.payload
            })
    }
})

export default financeSlice.reducer;
