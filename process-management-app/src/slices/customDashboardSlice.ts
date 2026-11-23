import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../api/axiosInstance";

type CustomDashboardStateApi = {
    customDashboards: {
        list: Array<any>,
        count: number
    },
    status: 'loading' | 'idle' | 'error',
    error: string | null,
    message: string | null
}

const initialState: CustomDashboardStateApi = {
    customDashboards: {
        list: [],
        count: 0
    },
    status: 'idle',
    error: null,
    message: null
}

export const fetchCustomDashboards = createAsyncThunk('customDashboards', async (data?: { searchText?: String, limit?: number, page?: number }) => {
    const response = await axiosInstance.get('admin/customDashboards',
        {
            params: {
                search: data?.searchText,
                limit: data?.limit,
                page: data?.page
            },
            headers: { 'Authorization': 'Bearer ' + JSON.parse(localStorage.getItem("userDetail") as string).accessToken }
        })
    const resData = response.data
    return resData
})

// Not wired into extraReducers on purpose — this is only ever "the one dashboard currently
// being edited/viewed", so callers dispatch + .unwrap() into local component state instead
// of polluting shared slice state (same precedent as assemblySlice's unwired thunks).
export const fetchCustomDashboardById = createAsyncThunk('customDashboardById', async (id: string) => {
    const response = await axiosInstance.get(`admin/customDashboards/${id}`, {
        headers: { 'Authorization': 'Bearer ' + JSON.parse(localStorage.getItem("userDetail") as string).accessToken }
    })
    const resData = response.data
    return resData
})

export const createCustomDashboard = createAsyncThunk('createCustomDashboard', async (data: { name: string, widgets: any[] }) => {
    const response = await axiosInstance.post('admin/createCustomDashboard', data, {
        headers: { 'Authorization': 'Bearer ' + JSON.parse(localStorage.getItem("userDetail") as string).accessToken }
    })
    const resData = response.data
    return resData
})

export const updateCustomDashboard = createAsyncThunk('updateCustomDashboard', async (data: { id: string, name: string, widgets: any[] }) => {
    const response = await axiosInstance.put('admin/updateCustomDashboard', data, {
        headers: { 'Authorization': 'Bearer ' + JSON.parse(localStorage.getItem("userDetail") as string).accessToken }
    })
    const resData = response.data
    return resData
})

export const deleteCustomDashboard = createAsyncThunk('deleteCustomDashboard', async (data: { id: string }) => {
    const response = await axiosInstance.post('admin/deleteCustomDashboard', data, {
        headers: { 'Authorization': 'Bearer ' + JSON.parse(localStorage.getItem("userDetail") as string).accessToken }
    })
    const resData = response.data.message
    return resData
})

const customDashboardSlice = createSlice({
    name: 'customDashboard',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCustomDashboards.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(fetchCustomDashboards.fulfilled, (state, action) => {
                state.status = 'idle';
                state.customDashboards = action.payload
            })
            .addCase(fetchCustomDashboards.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to load custom dashboards"
            })

            .addCase(createCustomDashboard.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(createCustomDashboard.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload?.message
            })
            .addCase(createCustomDashboard.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to create custom dashboard"
            })

            .addCase(updateCustomDashboard.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(updateCustomDashboard.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload?.message
            })
            .addCase(updateCustomDashboard.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to update custom dashboard"
            })

            .addCase(deleteCustomDashboard.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(deleteCustomDashboard.fulfilled, (state, action) => {
                state.status = 'idle';
                state.message = action.payload
            })
            .addCase(deleteCustomDashboard.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message || "Unable to delete custom dashboard"
            })
    }
})

export default customDashboardSlice.reducer;
