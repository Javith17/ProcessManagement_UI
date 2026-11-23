import * as React from 'react';
import { useEffect, useState } from 'react';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { MdOutlineRemoveRedEye } from 'react-icons/md';
import WidgetFrame from './WidgetFrame';
import BucketTable from '../components/BucketTable';
import LowStockTable from '../components/LowStockTable';
import { useAppDispatch } from '../hooks/redux-hooks';
import { fetchEnquiries, fetchEmployeeAttendanceList, fetchLeaveRequestList } from '../slices/adminSlice';
import {
    fetchPendingDeliveryParts, fetchPendingDeliveryBOs, fetchPartsInStores,
    fetchVendorsWithPendingPayment, fetchPendingPaymentBOs,
} from '../slices/dashboardSlice';

function bucketSumByField(rows: any[], groupField: string, sumField?: string): { label: string, value: number }[] {
    const map: Record<string, number> = {};
    rows.forEach((r) => {
        const key = r[groupField] || 'Unknown';
        map[key] = (map[key] || 0) + (sumField ? (Number(r[sumField]) || 0) : 1);
    });
    return Object.keys(map).map((k) => ({ label: k, value: map[k] })).sort((a, b) => b.value - a.value);
}

const tableHeadSx = { '& .MuiTableCell-head': { lineHeight: 0.8, backgroundColor: '#fadbda', fontWeight: 'bold' } };

export function PendingPartsByVendorTableWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [rows, setRows] = useState<any[]>([]);
    useEffect(() => {
        dispatch(fetchPendingDeliveryParts({})).unwrap().then((res: any) => {
            setRows((res || []).flatMap((p: any) => (p.processes || []).map((proc: any) => ({
                vendor_name: proc.vendor_name || 'Unassigned',
                part_name: p.pm_part_name,
                process_name: proc.process_name,
                quantity: proc.order_qty ?? p.pm_order_qty,
            }))));
        }).catch(() => setRows([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Pending parts by vendor">
            <Table size="small" sx={tableHeadSx}>
                <TableHead>
                    <TableRow>
                        <TableCell>Vendor Name</TableCell>
                        <TableCell>Part Name</TableCell>
                        <TableCell>Process Name</TableCell>
                        <TableCell align="right">Quantity</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.length > 0 ? rows.map((p, i) => (
                        <TableRow key={i}>
                            <TableCell>{p.vendor_name}</TableCell>
                            <TableCell>{p.part_name}</TableCell>
                            <TableCell>{p.process_name}</TableCell>
                            <TableCell align="right">{p.quantity}</TableCell>
                            <TableCell style={{ cursor: 'pointer' }}><MdOutlineRemoveRedEye onClick={() => navigate('/parts')} /></TableCell>
                        </TableRow>
                    )) : <TableRow><TableCell colSpan={5} align="center">No Data</TableCell></TableRow>}
                </TableBody>
            </Table>
        </WidgetFrame>
    );
}

export function PendingBoughtoutsBySupplierTableWidget() {
    const dispatch = useAppDispatch();
    const [data, setData] = useState<{ label: string, value: number }[]>([]);
    useEffect(() => {
        dispatch(fetchPendingDeliveryBOs({})).unwrap()
            .then((res: any) => setData(bucketSumByField(res || [], 'bo_supplier_name')))
            .catch(() => setData([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Pending boughtouts by supplier">
            <BucketTable data={data} labelHeader="Supplier" valueHeader="Pending Boughtouts" />
        </WidgetFrame>
    );
}

export function VendorDuesDetailTableWidget() {
    const dispatch = useAppDispatch();
    const [data, setData] = useState<{ label: string, value: number }[]>([]);
    useEffect(() => {
        dispatch(fetchVendorsWithPendingPayment({})).unwrap()
            .then((res: any) => setData((res?.list || []).map((v: any) => ({ label: v.name, value: Number(v.pending_payment) || 0 }))))
            .catch(() => setData([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Pending amount — vendors">
            <BucketTable data={data} labelHeader="Vendor" valueHeader="Pending Amount" valueFormatter={(v) => `₹${v}`} />
        </WidgetFrame>
    );
}

export function SupplierDuesDetailTableWidget() {
    const dispatch = useAppDispatch();
    const [data, setData] = useState<{ label: string, value: number }[]>([]);
    useEffect(() => {
        dispatch(fetchPendingPaymentBOs({})).unwrap()
            .then((res: any) => setData(bucketSumByField(
                (res?.list || []).map((s: any) => ({ ...s, pending_amount: Math.max(0, (Number(s.cost) || 0) - (Number(s.paid_amount) || 0)) })),
                'supplier_name', 'pending_amount'
            )))
            .catch(() => setData([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Pending amount — suppliers">
            <BucketTable data={data} labelHeader="Supplier" valueHeader="Pending Amount" valueFormatter={(v) => `₹${v}`} />
        </WidgetFrame>
    );
}

export function LowStockTableWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [parts, setParts] = useState<any[]>([]);
    useEffect(() => {
        dispatch(fetchPartsInStores({})).unwrap().then((res: any) => setParts(res?.list || [])).catch(() => setParts([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Low-stock parts">
            <LowStockTable parts={parts} lowStockOnly onView={() => navigate('/parts')} />
        </WidgetFrame>
    );
}

export function PartsStockTableWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [parts, setParts] = useState<any[]>([]);
    useEffect(() => {
        dispatch(fetchPartsInStores({})).unwrap().then((res: any) => setParts(res?.list || [])).catch(() => setParts([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Parts stock">
            <LowStockTable parts={parts} onView={() => navigate('/parts')} />
        </WidgetFrame>
    );
}

export function InProgressEnquiriesTableWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [rows, setRows] = useState<any[]>([]);
    useEffect(() => {
        dispatch(fetchEnquiries({ status: 'In Progress' })).unwrap().then((res: any) => setRows(res?.list || [])).catch(() => setRows([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="In-progress enquiries">
            <Table size="small" sx={tableHeadSx}>
                <TableHead>
                    <TableRow>
                        <TableCell>Customer Name</TableCell>
                        <TableCell>Machine Name</TableCell>
                        <TableCell>Follow-up User</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.length > 0 ? rows.map((row: any) => (
                        <TableRow key={row.id}>
                            <TableCell>{row.customer_name}</TableCell>
                            <TableCell>{row.machine_name}</TableCell>
                            <TableCell>{row.level2_user?.emp_name || '—'}</TableCell>
                            <TableCell style={{ cursor: 'pointer' }}><MdOutlineRemoveRedEye onClick={() => navigate('/enquiries')} /></TableCell>
                        </TableRow>
                    )) : <TableRow><TableCell colSpan={4} align="center">No Data</TableCell></TableRow>}
                </TableBody>
            </Table>
        </WidgetFrame>
    );
}

export function PendingLeaveRequestsTableWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [rows, setRows] = useState<any[]>([]);
    useEffect(() => {
        dispatch(fetchLeaveRequestList({ status: 'Pending' })).unwrap().then((res: any) => setRows(res?.list || [])).catch(() => setRows([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Pending leave requests">
            <Table size="small" sx={tableHeadSx}>
                <TableHead>
                    <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Leave Date</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.length > 0 ? rows.map((row: any) => (
                        <TableRow key={row.id}>
                            <TableCell>{row.user?.emp_name}</TableCell>
                            <TableCell>{row.leave_date ? moment(row.leave_date).format('DD-MM-YYYY') : '—'}</TableCell>
                            <TableCell>{row.description || '—'}</TableCell>
                            <TableCell style={{ cursor: 'pointer' }}><MdOutlineRemoveRedEye onClick={() => navigate('/leave-request')} /></TableCell>
                        </TableRow>
                    )) : <TableRow><TableCell colSpan={4} align="center">No Data</TableCell></TableRow>}
                </TableBody>
            </Table>
        </WidgetFrame>
    );
}

export function TodaysAttendanceTableWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [rows, setRows] = useState<any[]>([]);
    useEffect(() => {
        dispatch(fetchEmployeeAttendanceList({ attendance_date: moment().format('YYYY-MM-DD') } as any)).unwrap()
            .then((res: any) => setRows(res?.list || [])).catch(() => setRows([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Today's attendance">
            <Table size="small" sx={tableHeadSx}>
                <TableHead>
                    <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Check In</TableCell>
                        <TableCell>Check Out</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.length > 0 ? rows.map((row: any, idx: number) => (
                        <TableRow key={row.id || idx}>
                            <TableCell>{row.emp_name}</TableCell>
                            <TableCell>{row.check_in_time ? new Date(Number(row.check_in_time)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '—'}</TableCell>
                            <TableCell>{row.check_out_time ? new Date(Number(row.check_out_time)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '—'}</TableCell>
                            <TableCell>{row.status || '—'}</TableCell>
                            <TableCell style={{ cursor: 'pointer' }}><MdOutlineRemoveRedEye onClick={() => navigate('/attendance')} /></TableCell>
                        </TableRow>
                    )) : <TableRow><TableCell colSpan={5} align="center">No Data</TableCell></TableRow>}
                </TableBody>
            </Table>
        </WidgetFrame>
    );
}
