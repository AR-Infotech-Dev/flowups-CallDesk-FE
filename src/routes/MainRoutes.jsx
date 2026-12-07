import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { getAuthRoutes } from "./AuthRoutes";
import { useAuth } from "@auth/components/AuthProvider";
import { getCurrentSession, getStoredMenuList, getStoredPermissions, saveMenuList } from "@auth/utils/authStorage";
import { fetchMenuList, flattenMenus, getFirstAllowedPath, getMenuId, getMenuLink, normalizePath } from "@auth/utils/permissions";
import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";
import FlowupSLoader from "../components/ui/FlowupsLoader";

const AppLayout = lazy(() => import("@layouts/AppLayout"));
const Dashboard = lazy(() => import("@modules/dashboard/Dashboard"));
const Dashboard2 = lazy(() => import("@modules/dashboard-2/Dashboard2"));
const UsersModulePage = lazy(() => import("@modules/users/UsersModulePage"));
const SubscriptionModulePage = lazy(() => import("@/modules/subscription-plans/SubscriptionsModulePage"));
const TicketsModulePage = lazy(() => import("@modules/tickets/TicketsModulePage"));
const MenuMasterModulePage = lazy(() => import("@modules/menu-master/MenuMasterModulePage"));
const CustomerModulePage = lazy(() => import("@modules/customer/CustomerModulePage"));
const AmcRemindersModulePage = lazy(() => import("@modules/amc-reminders/AmcRemindersModulePage"));
const CategoryModulePage = lazy(() => import("@modules/category/CategoryModulePage"));
const ProductModulePage = lazy(() => import("@modules/products/ProductModulePage"));
const CompanyMasterModulePage = lazy(() => import("@modules/company-master/CompanyMasterModulePage"));
const AccessControlModulePage = lazy(() => import("@modules/access-control/AccessControlModulePage"));
const PerformanceReportPage = lazy(() => import("@modules/reports/performance-report/PerformanceReportPage"));
const UserPerformancePage = lazy(() => import("@modules/reports/performance-report/UserPerformancePage"));
const UserWisePerformanceReport = lazy(() => import("@modules/reports/user-wise-performance-report/UserWisePerformanceReport"));
const CompanyCustomerTicketReport = lazy(() => import("@modules/reports/customer-wise-report/CompanyCustomerTicketReport"));
const UserWiseAttendanceReport = lazy(() => import("@modules/reports/user-wise-attendance-report/UserWiseAttendanceReport"));
const UserAttendanceReport = lazy(() => import("@modules/reports/attendance-report/UserAttendanceReport"));
const WorkReportModulePage = lazy(() => import("@modules/reports/work-report/WorkReportModulePage"));
const CustomerReport = lazy(() => import("@modules/reports/customer-report/CustomerReport"));
const ProductExpiryReport = lazy(() => import("@modules/reports/product-expiry-report/ProductExpiryReport"));
const UserMarkers = lazy(() => import("@modules/dashboard/UserMarkers"));
const UserProfilePage = lazy(() => import("@modules/profile/UserProfilePage"));
const FeedbackModulePage = lazy(() => import("@modules/feedbacks/FeedbacksModulePage"));
const AmcticketsModulePage = lazy(() => import("@modules/amc-tickets/AmcticketsModulePage"));
const QuotationModulePage = lazy(() => import("@modules/quotation/QuotationsModulePage"));
const LeadsModulePage = lazy(() => import("@modules/leads/LeadsModulePage"));
const CompanySettingModulePage = lazy(() => import("@modules/company-setting/CompanySettingModulePage"));



const withPermission = (menuId, element) => (
  <PermissionRoute menuId={menuId}>{element}</PermissionRoute>
);

// Frontend needs to know which component should open for each menuLink.
// The route path and menu_id still come from the API menu list.
const menuRouteComponents = {
  "/dashboard": Dashboard,
  "/dashboard-2": Dashboard2,
  "/users": UsersModulePage,
  "/tickets": TicketsModulePage,
  "/menus": MenuMasterModulePage,
  "/customers": CustomerModulePage,
  "/amc-management": AmcRemindersModulePage,
  "/amc-reminder": AmcRemindersModulePage,
  "/products": ProductModulePage,
  "/product": ProductModulePage,
  "/categories": CategoryModulePage,
  "/category": CategoryModulePage,
  "/user-markers": UserMarkers,
  "/companies": CompanyMasterModulePage,
  "/companyMaster": CompanyMasterModulePage,
  "/company-master": CompanyMasterModulePage,
  "/work-report": WorkReportModulePage,
  "/reports/performance": PerformanceReportPage,
  "/reports/work-report": WorkReportModulePage,
  "/reports/product-expiry": ProductExpiryReport,
  "/reports/product-expiry-report": ProductExpiryReport,
  "/reports/attendance": UserWiseAttendanceReport,
  "/access-control": AccessControlModulePage,
  "/subscriptions": SubscriptionModulePage,
  "/reviews": FeedbackModulePage,
  "/amctickets": AmcticketsModulePage,
  "/reports/user-performance": UserPerformancePage,
  "/company-setting": CompanySettingModulePage,
  "/quotations": QuotationModulePage,
  "/leads": LeadsModulePage,
  "/lead": LeadsModulePage,
};

function DefaultMenuRedirect() {
  const { authSession } = useAuth();
  const fallbackPath = getFirstAllowedPath({ user: authSession?.user });

  if (fallbackPath) {
    return <Navigate to={fallbackPath} replace />;
  }

  if (!authSession) {
    return <Navigate to="/login" replace />;
  }

  return <NoMenuPermission />;
}

function RouteFallback({ loading }) {
  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading menu...</div>;
  }
  return <DefaultMenuRedirect />;
}

function PageLoader() {
  return <FlowupSLoader />;
}

function NoMenuPermission() {
  return (
    <div className="flex min-h-105 items-center justify-center p-6">
      <div className="max-w-sm rounded-md border border-slate-200 bg-white p-6 text-center">
        <h2 className="text-base font-semibold text-slate-900">No Menu Permission</h2>
        <p className="mt-2 text-sm text-slate-500">
          You are logged in, but no menu view permission is available for this user.
        </p>
      </div>
    </div>
  );
}

function MainRoutes() {
  const location = useLocation();
  const storedMenus = getStoredMenuList();
  const [menus, setMenus] = useState(() => storedMenus);
  const [loadingMenus, setLoadingMenus] = useState(!storedMenus.length);
  const { authSession } = useAuth();

  useEffect(() => {
    const syncMenus = (event) => {
      const nextMenus = event?.detail || getStoredMenuList();
      setMenus(nextMenus);
      setLoadingMenus(false);
    };

    window.addEventListener("crm:menus-updated", syncMenus);
    return () => window.removeEventListener("crm:menus-updated", syncMenus);
  }, []);

  useEffect(() => {
    const loadMenus = async () => {
      if (location.pathname === "/login" || location.pathname.startsWith("/feedback/") || location.pathname.startsWith("/mark_visit/")) {
        setLoadingMenus(false);
        return;
      }

      if (!getCurrentSession()) {
        setMenus([]);
        setLoadingMenus(false);
        return;
      }

      try {
        setLoadingMenus(true);
        const stored = getStoredMenuList();
        if (stored.length) {
          setMenus(stored);
          return;
        }
        const nextMenus = await fetchMenuList({
          fallbackPermissions: getStoredPermissions(),
        });
        saveMenuList(nextMenus);
        setMenus(nextMenus);
      } finally {
        setLoadingMenus(false);
      }
    };

    loadMenus();
  }, [authSession, location.pathname]);

  const dynamicRoutes = useMemo(
    () =>
      flattenMenus(menus)
        .map((menu) => {
          const path = normalizePath(getMenuLink(menu));
          const menuId = getMenuId(menu);
          const PageComponent = menuRouteComponents[path];

          if (!path || !menuId || !PageComponent) return null;

          return {
            path,
            menuId,
            element: withPermission(menuId, <PageComponent menu_id={menuId} />),
          };
        })
        .filter(Boolean),
    [menus]
  );

  const performanceReportMenuId = useMemo(() => {
    const reportMenu = flattenMenus(menus).find((menu) => normalizePath(getMenuLink(menu)) === "/reports/performance");
    return getMenuId(reportMenu);
  }, [menus]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<DefaultMenuRedirect />} />
        {getAuthRoutes()}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            {/* CUSTOM ROUTES */}
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/reports/performance/:userId" element={<UserPerformancePage menu_id={performanceReportMenuId} />} />
            <Route path="/reports/performance/:userId" element={ performanceReportMenuId ? withPermission(performanceReportMenuId, <UserPerformancePage menu_id={performanceReportMenuId} />) : <UserPerformancePage menu_id={performanceReportMenuId} /> } />
            <Route path="/reports/performance" element={<UserWisePerformanceReport />} />
            <Route path="/customer/report/:customerId" element={<CustomerReport />} />
            <Route path="/reports/customer-wise" element={<CompanyCustomerTicketReport />} />
            <Route path="/dashboard/product-expiry" element={<ProductExpiryReport />} />
           
            {/* ROUTES FROM MENU MASTER */}
            {dynamicRoutes.map((route) => (
              <Route key={`${route.path}-${route.menuId}`} path={route.path} element={route.element} />
            ))}
            <Route path="*" element={<RouteFallback loading={loadingMenus} />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}
export default MainRoutes;
