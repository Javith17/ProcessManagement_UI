import { WidgetDef } from './types';
import {
    InProgressOrdersStatWidget, InProgressEnquiriesStatWidget, PendingPartsStatWidget, PendingBoughtoutsStatWidget,
    LowStockPartsStatWidget, PendingLeaveRequestsStatWidget, PresentTodayStatWidget, VendorDuesStatWidget, SupplierDuesStatWidget,
} from './statWidgets';
import { EnquiriesByStatusChartWidget, OrdersByStatusChartWidget } from './chartWidgets';
import { OrderProgressBoardWidget } from './orderProgressBoardWidget';
import {
    PendingPartsByVendorTableWidget, PendingBoughtoutsBySupplierTableWidget, VendorDuesDetailTableWidget,
    SupplierDuesDetailTableWidget, LowStockTableWidget, PartsStockTableWidget, InProgressEnquiriesTableWidget,
    PendingLeaveRequestsTableWidget, TodaysAttendanceTableWidget,
} from './tableWidgets';

export const widgetRegistry: WidgetDef[] = [
    { key: 'stat.inProgressOrders', label: 'In-progress orders', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: InProgressOrdersStatWidget },
    { key: 'stat.inProgressEnquiries', label: 'In-progress enquiries', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: InProgressEnquiriesStatWidget },
    { key: 'stat.pendingParts', label: 'Pending parts', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: PendingPartsStatWidget },
    { key: 'stat.pendingBoughtouts', label: 'Pending boughtouts', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: PendingBoughtoutsStatWidget },
    { key: 'stat.lowStockParts', label: 'Low-stock parts', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: LowStockPartsStatWidget },
    { key: 'stat.pendingLeaveRequests', label: 'Pending leave requests', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: PendingLeaveRequestsStatWidget },
    { key: 'stat.presentToday', label: 'Present today', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: PresentTodayStatWidget },
    { key: 'stat.vendorDues', label: 'Pending amount — vendors', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: VendorDuesStatWidget },
    { key: 'stat.supplierDues', label: 'Pending amount — suppliers', category: 'Stats', defaultSize: { w: 3, h: 2 }, minSize: { w: 2, h: 2 }, Component: SupplierDuesStatWidget },

    { key: 'chart.enquiriesByStatus', label: 'Enquiries by status', category: 'Charts', defaultSize: { w: 6, h: 4 }, minSize: { w: 4, h: 3 }, Component: EnquiriesByStatusChartWidget },
    { key: 'chart.ordersByStatus', label: 'Orders by status', category: 'Charts', defaultSize: { w: 6, h: 4 }, minSize: { w: 4, h: 3 }, Component: OrdersByStatusChartWidget },

    { key: 'progress.orderBoard', label: 'Order progress board', category: 'Progress', defaultSize: { w: 8, h: 5 }, minSize: { w: 5, h: 3 }, Component: OrderProgressBoardWidget },

    { key: 'table.pendingPartsByVendor', label: 'Pending parts by vendor', category: 'Tables', defaultSize: { w: 6, h: 4 }, minSize: { w: 4, h: 3 }, Component: PendingPartsByVendorTableWidget },
    { key: 'table.pendingBoughtoutsBySupplier', label: 'Pending boughtouts by supplier', category: 'Tables', defaultSize: { w: 6, h: 4 }, minSize: { w: 4, h: 3 }, Component: PendingBoughtoutsBySupplierTableWidget },
    { key: 'table.vendorDuesDetail', label: 'Pending amount — vendors (detail)', category: 'Tables', defaultSize: { w: 6, h: 4 }, minSize: { w: 4, h: 3 }, Component: VendorDuesDetailTableWidget },
    { key: 'table.supplierDuesDetail', label: 'Pending amount — suppliers (detail)', category: 'Tables', defaultSize: { w: 6, h: 4 }, minSize: { w: 4, h: 3 }, Component: SupplierDuesDetailTableWidget },
    { key: 'table.lowStock', label: 'Low-stock parts table', category: 'Tables', defaultSize: { w: 8, h: 4 }, minSize: { w: 5, h: 3 }, Component: LowStockTableWidget },
    { key: 'table.inProgressEnquiries', label: 'In-progress enquiries table', category: 'Tables', defaultSize: { w: 8, h: 4 }, minSize: { w: 5, h: 3 }, Component: InProgressEnquiriesTableWidget },
    { key: 'table.pendingLeaveRequests', label: 'Pending leave requests table', category: 'Tables', defaultSize: { w: 8, h: 4 }, minSize: { w: 5, h: 3 }, Component: PendingLeaveRequestsTableWidget },
    { key: 'table.todaysAttendance', label: "Today's attendance table", category: 'Tables', defaultSize: { w: 8, h: 4 }, minSize: { w: 5, h: 3 }, Component: TodaysAttendanceTableWidget },
    { key: 'table.partsStock', label: 'Parts stock', category: 'Tables', defaultSize: { w: 8, h: 4 }, minSize: { w: 5, h: 3 }, Component: PartsStockTableWidget },
];

export const getWidget = (key: string) => widgetRegistry.find((w) => w.key === key);

export const widgetCategories: WidgetDef['category'][] = ['Stats', 'Charts', 'Progress', 'Tables'];
