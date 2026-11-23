import * as React from 'react';
import { useEffect, useState } from 'react';
import moment from 'moment';
import StatTile from '../components/StatTile';
import { dashboardColors } from '../components/dashboardColors';
import { isLowStock } from '../components/LowStockTable';
import { useAppDispatch } from '../hooks/redux-hooks';
import { fetchEnquiries, fetchEmployeeAttendanceList, fetchLeaveRequestList } from '../slices/adminSlice';
import { fetchOrdersList } from '../slices/quotationSlice';
import {
    fetchPendingDeliveryParts, fetchPendingDeliveryBOs, fetchPartsInStores,
    fetchVendorsWithPendingPayment, fetchPendingPaymentBOs,
} from '../slices/dashboardSlice';

export function InProgressOrdersStatWidget() {
    const dispatch = useAppDispatch();
    const [count, setCount] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchOrdersList({ search_list: ['In-Progress', 'Assembly Completed'] })).unwrap()
            .then((res: any) => setCount((res || []).length)).catch(() => setCount(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="In-progress orders" value={count ?? '—'} color={dashboardColors.warn} />;
}

export function InProgressEnquiriesStatWidget() {
    const dispatch = useAppDispatch();
    const [count, setCount] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchEnquiries({ status: 'In Progress' })).unwrap()
            .then((res: any) => setCount((res?.list || []).length)).catch(() => setCount(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="In-progress enquiries" value={count ?? '—'} color={dashboardColors.info} />;
}

export function PendingPartsStatWidget() {
    const dispatch = useAppDispatch();
    const [count, setCount] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchPendingDeliveryParts({})).unwrap()
            .then((res: any) => setCount((res || []).length)).catch(() => setCount(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="Pending parts" value={count ?? '—'} color={dashboardColors.info} />;
}

export function PendingBoughtoutsStatWidget() {
    const dispatch = useAppDispatch();
    const [count, setCount] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchPendingDeliveryBOs({})).unwrap()
            .then((res: any) => setCount((res || []).length)).catch(() => setCount(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="Pending boughtouts" value={count ?? '—'} color={dashboardColors.warn} />;
}

export function LowStockPartsStatWidget() {
    const dispatch = useAppDispatch();
    const [count, setCount] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchPartsInStores({})).unwrap()
            .then((res: any) => setCount((res?.list || []).filter(isLowStock).length)).catch(() => setCount(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="Low-stock parts" value={count ?? '—'} color={dashboardColors.critical} />;
}

export function PendingLeaveRequestsStatWidget() {
    const dispatch = useAppDispatch();
    const [count, setCount] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchLeaveRequestList({ status: 'Pending' })).unwrap()
            .then((res: any) => setCount((res?.list || []).length)).catch(() => setCount(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="Pending leave requests" value={count ?? '—'} color={dashboardColors.warn} />;
}

export function PresentTodayStatWidget() {
    const dispatch = useAppDispatch();
    const [sub, setSub] = useState<{ present: number, leave: number, absent: number } | null>(null);
    useEffect(() => {
        dispatch(fetchEmployeeAttendanceList({ attendance_date: moment().format('YYYY-MM-DD') } as any)).unwrap()
            .then((res: any) => {
                const list = res?.list || [];
                setSub({
                    present: list.filter((a: any) => a.status === 'Present').length,
                    leave: list.filter((a: any) => a.status === 'Leave').length,
                    absent: list.filter((a: any) => a.status === 'Absent').length,
                });
            }).catch(() => setSub({ present: 0, leave: 0, absent: 0 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <StatTile
            label="Present today"
            value={sub?.present ?? '—'}
            sub={sub ? `${sub.leave} on leave · ${sub.absent} absent` : undefined}
            color={dashboardColors.good}
        />
    );
}

export function VendorDuesStatWidget() {
    const dispatch = useAppDispatch();
    const [total, setTotal] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchVendorsWithPendingPayment({})).unwrap()
            .then((res: any) => setTotal((res?.list || []).reduce((s: number, v: any) => s + (Number(v.pending_payment) || 0), 0)))
            .catch(() => setTotal(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="Pending amount — vendors" value={total != null ? `₹${total}` : '—'} color={dashboardColors.critical} />;
}

export function SupplierDuesStatWidget() {
    const dispatch = useAppDispatch();
    const [total, setTotal] = useState<number | null>(null);
    useEffect(() => {
        dispatch(fetchPendingPaymentBOs({})).unwrap()
            .then((res: any) => setTotal((res?.list || []).reduce((s: number, b: any) => s + Math.max(0, (Number(b.cost) || 0) - (Number(b.paid_amount) || 0)), 0)))
            .catch(() => setTotal(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <StatTile label="Pending amount — suppliers" value={total != null ? `₹${total}` : '—'} color={dashboardColors.critical} />;
}
