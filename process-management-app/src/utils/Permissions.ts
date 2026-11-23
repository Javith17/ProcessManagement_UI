
export const getPermission= () => {
    return localStorage.getItem('userDetail') ? JSON.parse(localStorage.getItem('userDetail')||"")?.user?.screens : ""
}

export const getPermissionScreens= () => {
    return localStorage.getItem('userDetail') ? JSON.parse(localStorage.getItem('userDetail')||"")?.user?.screens?.map((sc:any)=> sc.screen) : ""
}

export const getRole= () => {
    return  localStorage.getItem('userDetail') ? JSON.parse(localStorage.getItem('userDetail')||"")?.user?.roleId : ""
}

// Which Operations Dashboard layout to render — set per-role on the Roles screen
// (admin/updateRole `dashboard` field) and returned on login as user.dashboard.
export const getDashboardType = () => {
    return localStorage.getItem('userDetail') ? JSON.parse(localStorage.getItem('userDetail')||"")?.user?.dashboard : ""
}

export const SuperAdminRole = '9cf85834-0841-4c25-adf8-b4d2e077ec4b';
export const StoreRole = '5fed0eeb-8be6-442f-a56a-75adefde6b86';
export const EngineerRole = '6a20602b-ccea-4e5e-8173-3b473062d9d6';
export const AdminRole = 'fb83df27-6b1e-418d-920d-a3246eaa8b75';
export const FollowupRole = '36556546-aa70-472c-9ba9-19a0693a1176';

// Operations Dashboard section keys — must match the `dashboard` value stored on the role
// (see utils/Constants.ts `dashboardOptions`).
export const DashboardSuperAdmin = 'Super Admin';
export const DashboardAdmin = 'Admin';
export const DashboardFollowup = 'Followup';
export const DashboardStore = 'Store';
export const DashboardEngineer = 'Engineer';
export const DashboardNone = 'None';

// A role's `dashboard` value can also reference a custom dashboard built in the Dashboard
// Builder screen, stored as `custom:<customDashboardId>` instead of one of the fixed values above.
export const DashboardCustomPrefix = 'custom:';
export const isCustomDashboard = (dashboard?: string) => !!dashboard && dashboard.startsWith(DashboardCustomPrefix);
export const customDashboardId = (dashboard?: string) => dashboard?.slice(DashboardCustomPrefix.length);