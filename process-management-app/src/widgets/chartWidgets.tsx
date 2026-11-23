import * as React from 'react';
import { useEffect, useState } from 'react';
import StatusBarChart from '../components/StatusBarChart';
import WidgetFrame from './WidgetFrame';
import { enquiryStatusColors, orderStatusColors } from '../components/dashboardColors';
import { useAppDispatch } from '../hooks/redux-hooks';
import { fetchEnquiries } from '../slices/adminSlice';
import { fetchOrdersList } from '../slices/quotationSlice';

const ENQUIRY_STATUSES = ['Open', 'In Progress', 'Approved', 'Rejected'];

function bucketByField(rows: any[], field: string): { label: string, value: number }[] {
    const map: Record<string, number> = {};
    rows.forEach((r) => {
        const key = r[field] || 'Unknown';
        map[key] = (map[key] || 0) + 1;
    });
    return Object.keys(map).map((k) => ({ label: k, value: map[k] })).sort((a, b) => b.value - a.value);
}

export function EnquiriesByStatusChartWidget() {
    const dispatch = useAppDispatch();
    const [data, setData] = useState<{ label: string, value: number, color?: string }[]>([]);
    useEffect(() => {
        Promise.all(ENQUIRY_STATUSES.map((s) =>
            dispatch(fetchEnquiries({ status: s })).unwrap().then((res: any) => (res?.list || []).length).catch(() => 0)
        )).then((counts) => setData(ENQUIRY_STATUSES.map((s, i) => ({ label: s, value: counts[i], color: enquiryStatusColors[s] }))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Enquiries by status">
            <StatusBarChart data={data} />
        </WidgetFrame>
    );
}

export function OrdersByStatusChartWidget() {
    const dispatch = useAppDispatch();
    const [data, setData] = useState<{ label: string, value: number, color?: string }[]>([]);
    useEffect(() => {
        dispatch(fetchOrdersList({})).unwrap()
            .then((res: any) => setData(bucketByField(res || [], 'status').map((b) => ({ ...b, color: orderStatusColors[b.label] }))))
            .catch(() => setData([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <WidgetFrame title="Orders by status">
            <StatusBarChart data={data} />
        </WidgetFrame>
    );
}
