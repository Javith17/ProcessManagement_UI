import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../api/axiosInstance";

type FinanceStateApi = {
    categories: {
        list: Array<any>,
        count: number
    },
    transactions: {
        list: Array<any>,
        count: number
    },
    capSummary: {
        capAmount: string,
        totalPaid: string,
        withTaxPaid: string,
        withoutTaxPaid: string,
        pendingLimit: string,
        percentUsed: number,
        isExceeded: boolean,
        byCategory: Array<{ category_name: string, total: string }>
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

// ---------------- Manual entry screen ----------------

export const createFinancePayment = createAsyncThunk('createFinancePayment', async (data: any) => {
    const response = await axiosInstance.post('finance/createPayment', data, { headers: authHeader() })
    return response.data
})

// ---------------- Combined list + summary ----------------

export const fetchFinanceTransactions = createAsyncThunk('financeTransactions', async (data?: {
    transaction_type?: string, with_tax?: boolean, category_id?: string, from_date?: string, to_date?: string,
    searchText?: String, limit?: number, page?: number
}) => {
    const response = await axiosInstance.get('finance/transactionList', {
        params: {
            transaction_type: data?.transaction_type,
            with_tax: data?.with_tax,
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
