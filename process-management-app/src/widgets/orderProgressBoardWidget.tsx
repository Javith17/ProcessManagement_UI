import * as React from 'react';
import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import OrderProgressRow from '../components/OrderProgressRow';
import WidgetFrame from './WidgetFrame';
import { useAppDispatch } from '../hooks/redux-hooks';
import { fetchOrdersList } from '../slices/quotationSlice';
import { fetchDashboardDetail } from '../slices/dashboardSlice';
import { getMachineMainAssembly, getMachineSectionAssembly, getMachineSubAssembly } from '../slices/assemblySlice';

type StatusCount = { status: string, count: number | string };
type AssemblyItems = { subAssembly: any[], mainAssembly: any[], sectionAssembly: any[] };

function statusTotal(values?: StatusCount[]): number {
    return (values || []).reduce((s, v) => s + (Number(v.count) || 0), 0);
}

function statusCount(values: StatusCount[] | undefined, status: string): number {
    return Number(values?.find((v) => v.status === status)?.count) || 0;
}

// Mirrors OperationsDashboard.tsx's orderProgressPercent — share of all parts + boughtouts +
// sub/main/section-assembly items that have reached "Assembly Completed".
function orderProgressPercent(order: any, partValues?: StatusCount[], boValues?: StatusCount[], items?: AssemblyItems): number {
    const subItems = items?.subAssembly || [];
    const mainItems = items?.mainAssembly || [];
    const sectionItems = items?.sectionAssembly || [];
    const completedCount = (arr: any[]) => arr.filter((i) => i.status === 'Assembly Completed').length;

    const total = statusTotal(partValues) + statusTotal(boValues) + subItems.length + mainItems.length + sectionItems.length;
    const completed = statusCount(partValues, 'Assembly Completed') + statusCount(boValues, 'Assembly Completed')
        + completedCount(subItems) + completedCount(mainItems) + completedCount(sectionItems);

    if (total === 0) return ['Assembly Completed', 'Order Closed'].includes(order?.status) ? 100 : 0;
    return Math.round((completed / total) * 100);
}

export function OrderProgressBoardWidget() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<any[]>([]);
    const [dashboardDetail, setDashboardDetail] = useState<{ partArray?: any[], BOArray?: any[] }>({});
    const [assemblyItemsByOrderId, setAssemblyItemsByOrderId] = useState<Record<string, AssemblyItems>>({});

    useEffect(() => {
        dispatch(fetchOrdersList({ search_list: ['In-Progress', 'Assembly Completed'] })).unwrap().then((res: any) => {
            const list = res || [];
            setOrders(list);
            Promise.all(list.map((o: any) =>
                Promise.all([
                    dispatch(getMachineSubAssembly({ machineId: o.machine?.id, orderId: o.id })).unwrap().catch(() => []),
                    dispatch(getMachineMainAssembly({ machineId: o.machine?.id, orderId: o.id })).unwrap().catch(() => []),
                    dispatch(getMachineSectionAssembly({ machineId: o.machine?.id, orderId: o.id })).unwrap().catch(() => []),
                ]).then(([subAssembly, mainAssembly, sectionAssembly]): [string, AssemblyItems] => [
                    o.id, { subAssembly: subAssembly || [], mainAssembly: mainAssembly || [], sectionAssembly: sectionAssembly || [] }
                ])
            )).then((entries) => setAssemblyItemsByOrderId(Object.fromEntries(entries)));
        }).catch(() => setOrders([]));
        dispatch(fetchDashboardDetail()).unwrap().then((res: any) => setDashboardDetail(res || {})).catch(() => setDashboardDetail({}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <WidgetFrame title="Order progress board">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {orders.length > 0 ? orders.map((order: any) => {
                    const items = assemblyItemsByOrderId[order.id];
                    const partValues = dashboardDetail.partArray?.find((p) => p.order === order.id)?.values;
                    const boValues = dashboardDetail.BOArray?.find((b) => b.order === order.id)?.values;
                    return (
                        <OrderProgressRow
                            key={order.id}
                            orderId={order.quotation?.quotation_no || order.spares_quotation?.quotation_no || order.id}
                            machineName={order.machine_name}
                            customerName={order.customer?.customer_name}
                            status={order.status}
                            percent={orderProgressPercent(order, partValues, boValues, items)}
                            onView={() => navigate('/orderDetail', { state: { order_id: order.id, type: 'order' } })}
                        />
                    );
                }) : <Typography variant="body2" color="text.secondary">No orders in progress.</Typography>}
            </Box>
        </WidgetFrame>
    );
}
