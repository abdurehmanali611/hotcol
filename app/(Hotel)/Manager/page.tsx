/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Toaster } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import GrantCredential from "@/components/GrantCredential";
import DeleteCredential from "@/components/DeleteCredential";
import { ChangeOwnPasswordButton } from "@/components/ChangeOwnPasswordButton";
import {
  createCredential,
  createCostControllerProfileApi,
  createItem,
  createWaiter,
  createTable,
  deleteCostControllerProfileApi,
  deleteCredential,
  deleteItem,
  fetchCostControllerProfiles,
  fetchCredentials,
  fetchItemRegistrations,
  fetchItemStatus,
  fetchFreshBazaarArchives,
  fetchItems,
  fetchKitchenBarBeginnings,
  fetchLiveCafeOrders,
  CAFE_LIVE_ORDERS_POLL_MS,
  fetchPurchaseRequests,
  fetchStockOutRequests,
  fetchWaiters,
  fetchTables,
  fetchCashout,
  generateReport,
  prepareReportExportData,
  exportToExcel,
  logoutAction,
  notifyApiFailure,
  uploadImage,
  type CostControllerProfileRow,
  type Item,
  type ItemRegistration,
  type ItemStatus,
  type FreshBazaarRow,
  type KitchenBarBeginningRow,
  type KitchenBarMonthlySnapshotRow,
  type PurchaseRequestRow,
  type StockOutRequestRow,
} from "@/lib/actions";
import {
  displayKitchenBarStation,
  matchesDailyCountStationFilter,
  normalizeKitchenBarStationKey,
  resolveDailyCountSalesQty,
  summarizeApprovedStockOutForDay,
  type HotelDailyCountStationFilter,
} from "@/lib/hotelDailyStation";
import { DailyCountStationFilterBar } from "@/components/hotel/DailyCountStationUi";
import {
  MANAGER_SIDEBAR_ITEMS,
  MANAGER_SERVICE_SIDEBAR_ITEMS,
  MANAGER_SERVICE_LEGACY_TAB_IDS,
  MANAGER_LODGING_NESTED_TAB_IDS,
  MANAGER_HR_TAB_IDS,
  isHrPayrollTab,
  isHrApprovalsTab,
  type HrPayrollTabId,
  type HrApprovalsTabId,
} from "@/constants";
import {
  filterManagerServiceTabId,
  filterManagerTabId,
  tenantHasModule,
  tenantHasServiceModuleGroup,
} from "@/lib/subscriptionModules";
import { useTenantModules } from "@/hooks/useTenantModules";
import { useCafeOrderMode } from "@/hooks/useCafeOrderMode";
import { isAnalogCafeOrderMode } from "@/lib/cafeOrderMode";
import {
  HrPayrollSidebarGroup,
  hrPayrollViewsForCaps,
} from "@/components/hr/HrPayrollSidebarGroup";
import { HrApprovalsSidebarGroup } from "@/components/hr/HrApprovalsSidebarGroup";
import { hrCapabilities } from "@/lib/hrCapabilities";
import { readTenantModulesFromStorage } from "@/lib/tenantModules";
import { HotcolNotificationCenter } from "@/components/notifications/HotcolNotificationCenter";
import {
  fetchLodgingDashboardStats,
  type LodgingDashboardStats,
} from "@/lib/api/lodgingRooms";
import { TenantFeedbackCenter } from "@/components/feedback/TenantFeedbackCenter";
import {
  SubscriptionAlertBanner,
  SubscriptionNotificationCenter,
} from "@/components/subscription/SubscriptionNotificationCenter";
import { TrialBillingButton } from "@/components/subscription/TrialBillingButton";
import { useTenantRouteGuard } from "@/hooks/useTenantRouteGuard";
import { useLoadCoordinator } from "@/hooks/useLoadCoordinator";
import { useVisibleInterval } from "@/hooks/useVisibleInterval";
import { RefreshIconButton } from "@/components/ui/refresh-icon-button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  LogOut,
  Key,
  Package,
  ArrowRightLeft,
  ShoppingCart,
  ClipboardList,
  UserCheck,
  Users,
  Loader2,
  PlusCircle,
  Edit,
  Receipt,
  Building2,
  FileText,
  Store,
  UserMinus,
  Phone,
  CalendarDays,
  CalendarCheck,
  CalendarRange,
  CheckSquare,
  Banknote,
  Percent,
  BadgePercent,
  Tags,
  AlertTriangle,
  Ban,
  UtensilsCrossed,
  Shield,
  Gift,
  KeyRound,
  Briefcase,
  ShieldOff,
  GitBranch,
  type LucideIcon,
  BedDouble,
} from "lucide-react";
import { DepartmentLeadersPanel } from "@/components/hotel/DepartmentLeadersPanel";
import { LodgingRoomsPanel } from "@/components/hotel/LodgingRoomsPanel";
import { LodgingDiscountApprovalsPanel } from "@/components/hotel/LodgingDiscountApprovalsPanel";
import { LodgingManagerVoidsPanel } from "@/components/hotel/LodgingManagerVoidsPanel";
import { LodgingGuestFeedbackPanel } from "@/components/hotel/LodgingGuestFeedbackPanel";
import { LodgingRatePlansPanel } from "@/components/hotel/LodgingRatePlansPanel";
import {
  LodgingNightAuditPanel,
} from "@/components/hotel/LodgingNightAuditPanelShifts";
import {
  LodgingTaxConfigPanel,
} from "@/components/hotel/LodgingTaxAndAuditPanels";
import { LodgingReportsPanel } from "@/components/hotel/LodgingReportsPanel";
import { LodgingPoliceReportPanel } from "@/components/hotel/LodgingPoliceReportPanel";
import { LodgingComplimentPanel } from "@/components/hotel/LodgingComplimentPanel";
import { LodgingHotelContactPanel } from "@/components/hotel/LodgingHotelContactPanel";
import {
  LodgingLaundryAddPanel,
  LodgingLaundryItemsPanel,
} from "@/components/hotel/LodgingLaundryPanels";
import {
  HotelLodgingServiceSidebarGroup,
  isLodgingServiceNestedTab,
} from "@/components/hotel/HotelLodgingServiceSidebarGroup";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PendingButton } from "@/components/ui/pending-button";
import { useTenantScopeAndDisplay } from "@/lib/useTenantScopeAndDisplay";
import { Input } from "@/components/ui/input";
import { normalizeRollupRangeYmd } from "@/lib/kitchenBarMonthlyRange";
import { HotelDayPicker } from "@/components/hotel/HotelDayPicker";
import { DataTable } from "@/app/StoreItems/data-table";
import { ManagerOverviewDashboard } from "@/components/hotel/ManagerOverviewDashboard";
import Inactive from "@/app/Inactive/page";
import {
  buildKitchenBarDailyColumns,
  buildKitchenBarRollupColumns,
} from "@/lib/dataTableColumns/kitchenBar";
import { filterInventoryListRegistrations } from "@/lib/hotelApproval";
import { rowHotelMatchesTenantScope } from "@/lib/tenantRowMatch";
import { ManagerCollapsibleSidebarGroup } from "@/components/hotel/ManagerCollapsibleSidebarGroup";
import StoreItems from "@/app/StoreItems/page";
import { HotelInventoryPaymentCategoryPanel } from "@/components/hotel/HotelInventoryPaymentCategoryPanel";
import { HotelInventoryPaymentSidebarGroup } from "@/components/hotel/HotelInventoryPaymentSidebarGroup";
import type { PaymentCategoryMode } from "@/components/hotel/HotelInventoryPaymentCategoryPanel";
import { filterItemStatusForInventoryChannel } from "@/lib/lodgingStoreContext";
import {
  HotelPurchaseManagerQueue,
  HotelRegistrationApprovalsBlock,
  HotelStockWorkflowQueue,
} from "@/components/hotel/HotelWorkflowApprovalQueues";
import {
  isPaymentCategorySection,
  paymentModeFromSection,
} from "@/constants/hotelInventoryNav";
import { PAYMENT_CATEGORY_NAV } from "@/constants/hotelInventoryNav";
import { HotelWorkflowGlossary, resolveManagerGlossaryTopic } from "@/components/hotel/HotelWorkflowGlossary";
import ItemCreationForm from "@/components/ItemCreation";
import UpdateDeleteIntro from "@/components/UpdateDeleteIntro";
import Reports from "@/components/reports";
import WaiterAndTable from "@/components/Waiter_And_Table";
import { CafeAdminDailyRevenueCards } from "@/components/cafe/CafeAdminDailyRevenueCards";
import { CafeAdminStationPrepQtyPanel } from "@/components/cafe/CafeAdminStationPrepQtyPanel";
import { RecipeUsageStatusPanel } from "@/components/inventory/RecipeUsageStatusPanel";
import { ManagerCashierCancelPermissionCard } from "@/components/cafe/ManagerCashierCancelPermissionCard";
import { ManagerReceptionCmPortalPermissionCard } from "@/components/hotel/ManagerReceptionCmPortalPermissionCard";
import { LodgingCmStaffRegistryPanel } from "@/components/hotel/LodgingCmStaffRegistryPanel";
import { CafeCashierOrderUpdatePanel } from "@/components/cafe/CafeCashierOrderUpdatePanel";
import { CafeAdminCorporateCredit } from "@/components/cafe/CafeAdminCorporateCredit";
import { HrDashboard, type HrSection } from "@/components/hr/HrDashboard";
import { HrEmployeeChatCenter } from "@/components/hr/HrEmployeeChatCenter";
import { HrChatControlPanel } from "@/components/hr/HrChatControlPanel";
import { HrAtsOtpPanel } from "@/components/hr/HrAtsOtpPanel";
import { subscribeCafeOrdersChanged } from "@/lib/cafeOrdersSync";
import { PurchaseRequestStatusPanel } from "@/components/hotel/PurchaseRequestStatusPanel";
import { HotelItemReceiptsSection } from "@/components/hotel/HotelItemReceiptsSection";

type PaymentTabId = (typeof PAYMENT_CATEGORY_NAV)[number]["id"];
type TabId =
  | Exclude<(typeof MANAGER_SIDEBAR_ITEMS)[number]["id"], "inventory-payment-vat">
  | (typeof MANAGER_SERVICE_SIDEBAR_ITEMS)[number]["id"]
  | (typeof MANAGER_SERVICE_LEGACY_TAB_IDS)[number]
  | (typeof MANAGER_LODGING_NESTED_TAB_IDS)[number]
  | PaymentTabId
  | HrPayrollTabId
  | HrApprovalsTabId
  | "hr-manager-pending";

const managerSidebarIconMap: Record<
  | (typeof MANAGER_SIDEBAR_ITEMS)[number]["icon"]
  | (typeof MANAGER_SERVICE_SIDEBAR_ITEMS)[number]["icon"],
  LucideIcon
> = {
  LayoutDashboard,
  PlusCircle,
  Edit,
  UserCheck,
  Users,
  Package,
  ArrowRightLeft,
  ShoppingCart,
  Building2,
  ClipboardList,
  Receipt,
  Key,
  UserMinus,
  FileText,
  Phone,
  CalendarDays,
  CalendarCheck,
  CalendarRange,
  CheckSquare,
  Banknote,
  Percent,
  BadgePercent,
  Tags,
  AlertTriangle,
  Ban,
  UtensilsCrossed,
  Shield,
  Gift,
  KeyRound,
  Briefcase,
  ShieldOff,
  GitBranch,
};

const LEGACY_SERVICE_TAB_REMAP: Partial<
  Record<(typeof MANAGER_SERVICE_LEGACY_TAB_IDS)[number], TabId>
> = {
  "cafe-reports": "reports",
  "menu-create-item": "create-item",
  "menu-update-item": "update-item",
  "cafe-item-receipts": "item-receipts",
};

const MANAGER_INVENTORY_TAB_IDS = new Set<TabId>([
  "cc-profiles",
  "department-leaders",
  "reports-inventory",
  "reports-movements",
  "recipe-usage",
  "reports-purchases",
  "authorize-item-registrations",
  "authorize-purchases",
  "authorize-stock",
  "item-receipts",
  "reports-beginnings",
]);

const MANAGER_ACCESS_TAB_IDS = new Set<TabId>([
  "grant-credential",
  "delete-credential",
]);

const MANAGER_HR_NAV_TAB_IDS = new Set<TabId>([...MANAGER_HR_TAB_IDS]);

const HR_TAB_TO_SECTION: Record<
  Exclude<(typeof MANAGER_HR_TAB_IDS)[number], "hr-chat-control" | "hr-ats-otp">,
  HrSection
> = {
  "hr-overview": "dashboard",
  "hr-approvals-terminate": "approvals-terminate",
  "hr-approvals-attendance": "approvals-attendance",
  "hr-approvals-payroll": "approvals-payroll",
  "hr-manager-pending": "manager-pending",
  "hr-otp-reset": "otp-reset",
  "hr-workflows": "workflows",
  "hr-leave": "leave",
  "hr-attendance": "attendance",
  "hr-payroll-generate": "payroll-generate",
  "hr-payroll-runs": "payroll-runs",
  "hr-payroll-settings": "payroll-settings",
  "hr-payroll-history": "payroll-history",
  "hr-incidents": "incidents",
  "hr-departments": "departments",
  "hr-library": "documents",
  "hr-shift-templates": "shift-templates",
  "hr-checklists": "checklists",
  "hr-compensation": "compensation",
  "hr-people-ops": "people-ops",
};

/** Map HR shell / notification section keys → Manager sidebar tab ids. */
const HR_SECTION_TO_MANAGER_TAB: Record<string, TabId> = {
  dashboard: "hr-overview",
  "manager-pending": "hr-approvals-terminate",
  "approvals-terminate": "hr-approvals-terminate",
  "approvals-attendance": "hr-approvals-attendance",
  "approvals-payroll": "hr-approvals-payroll",
  "otp-reset": "hr-otp-reset",
  workflows: "hr-workflows",
  leave: "hr-leave",
  attendance: "hr-attendance",
  "payroll-generate": "hr-payroll-generate",
  "payroll-runs": "hr-payroll-runs",
  "payroll-settings": "hr-payroll-settings",
  "payroll-history": "hr-payroll-history",
  incidents: "hr-incidents",
  departments: "hr-departments",
  documents: "hr-library",
  "shift-templates": "hr-shift-templates",
  checklists: "hr-checklists",
  compensation: "hr-compensation",
  "people-ops": "hr-people-ops",
};

const MANAGER_LODGING_TAB_IDS = new Set<TabId | string>([
  "lodging-rooms",
  "lodging-reports",
  "lodging-police-report",
  "lodging-compliment",
  "lodging-guest-call",
  "lodging-tax",
  "lodging-rate-plans",
  "lodging-discounts",
  "lodging-voids",
  "lodging-night-audit",
  ...MANAGER_LODGING_NESTED_TAB_IDS,
]);

const MANAGER_SERVICE_TAB_IDS = new Set<string>([
  ...MANAGER_SERVICE_SIDEBAR_ITEMS.map((item) => item.id),
  ...MANAGER_SERVICE_LEGACY_TAB_IDS,
]);

function isManagerServiceTab(tab: string): boolean {
  return MANAGER_SERVICE_TAB_IDS.has(tab);
}

function round2(n: number): number {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

/** Marks rows computed in the browser from daily counts (not server roll-up sync). */
const CLIENT_ROLLUP_SYNCED_AT = "__CLIENT_ROLLUP__";

function formatLocalYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function* eachYmdInclusive(fromYmd: string, toYmd: string): Generator<string> {
  const [fy, fm, fd] = fromYmd.split("-").map(Number);
  const [ty, tm, td] = toYmd.split("-").map(Number);
  const cur = new Date(fy, fm - 1, fd);
  const end = new Date(ty, tm - 1, td);
  while (cur <= end) {
    yield formatLocalYmd(cur);
    cur.setDate(cur.getDate() + 1);
  }
}

function* eachYmdDescendingInclusive(fromYmd: string, toYmd: string): Generator<string> {
  const [fy, fm, fd] = fromYmd.split("-").map(Number);
  const [ty, tm, td] = toYmd.split("-").map(Number);
  const cur = new Date(ty, tm - 1, td);
  const start = new Date(fy, fm - 1, fd);
  while (cur >= start) {
    yield formatLocalYmd(cur);
    cur.setDate(cur.getDate() - 1);
  }
}

function beginningRowCalendarYmd(b: KitchenBarBeginningRow): string {
  const d = String(b.calendarDate || "").trim().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const mp = String(b.monthPeriod || "").trim();
  if (/^\d{4}-\d{2}$/.test(mp)) return `${mp}-01`;
  return "";
}

function rollupStableIdFromKey(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 33 + key.charCodeAt(i)) | 0;
  const n = Math.abs(h) % 1_000_000_000;
  return n === 0 ? -910000001 : -(910000000 + n);
}

function normalizeItemNameForValueKey(name: string): string {
  return String(name || "").trim().toLowerCase();
}

function ManagerContent() {
  useTenantRouteGuard({ role: "Manager" });
  const searchParams = useSearchParams();
  const { tenantScope, displayName } = useTenantScopeAndDisplay(
    searchParams.get("hotel"),
  );
  const headerLabel = displayName || "Manager";
  const logoUrl = searchParams.get("logo") || "";

  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inventoryRefreshKey, setInventoryRefreshKey] = useState(0);
  const loadCoordinator = useLoadCoordinator();
  const [credentials, setCredentials] = useState<any[]>([]);
  const [items, setItems] = useState<ItemRegistration[]>([]);
  const [lodgingStats, setLodgingStats] =
    useState<LodgingDashboardStats | null>(null);
  const [statuses, setStatuses] = useState<any[]>([]);
  const [freshBazaarArchives, setFreshBazaarArchives] = useState<FreshBazaarRow[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [stockReqs, setStockReqs] = useState<any[]>([]);
  const [beginnings, setBeginnings] = useState<KitchenBarBeginningRow[]>([]);
  const [rollupFromYmd, setRollupFromYmd] = useState(() => {
    const to = new Date().toISOString().slice(0, 10);
    return `${to.slice(0, 7)}-01`;
  });
  const [rollupToYmd, setRollupToYmd] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const rollupRangeLabel = useMemo(() => {
    try {
      const { fromYmd, toYmd } = normalizeRollupRangeYmd(
        rollupFromYmd,
        rollupToYmd,
      );
      return `${fromYmd} → ${toYmd}`;
    } catch {
      return `${rollupFromYmd} → ${rollupToYmd}`;
    }
  }, [rollupFromYmd, rollupToYmd]);
  const [ccProfiles, setCcProfiles] = useState<CostControllerProfileRow[]>([]);
  const [propertyTin, setPropertyTin] = useState<string | null>(null);

  useEffect(() => {
    try {
      const t = localStorage.getItem("tin_number");
      setPropertyTin(t?.trim() || null);
    } catch {
      setPropertyTin(null);
    }
  }, []);
  const [newCcName, setNewCcName] = useState("");
  const [menuItems, setMenuItems] = useState<Item[]>([]);
  const [cafeOrders, setCafeOrders] = useState<any[]>([]);
  const [waiters, setWaiters] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [ccAddPending, setCcAddPending] = useState(false);
  const [ccRemoveId, setCcRemoveId] = useState<number | null>(null);
  const [managerDailyReportDate, setManagerDailyReportDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [managerDailyStationFilter, setManagerDailyStationFilter] =
    useState<HotelDailyCountStationFilter>("ALL");
  const [managerRollupStationFilter, setManagerRollupStationFilter] =
    useState<HotelDailyCountStationFilter>("ALL");

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (!tenantScope) return;
      await loadCoordinator.run(async (isStale) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
          const hasCafeModule = tenantHasModule(
            readTenantModulesFromStorage(),
            "Cafe and Restaurant",
          );
          const [
            creds,
            regs,
            stat,
            freshArchives,
            pr,
            so,
            kb,
            ccp,
            rawMenu,
            liveOrders,
            waiterRows,
            tableRows,
          ] = await Promise.all([
            fetchCredentials(),
            fetchItemRegistrations(),
            fetchItemStatus(),
            fetchFreshBazaarArchives(),
            fetchPurchaseRequests(),
            fetchStockOutRequests(),
            fetchKitchenBarBeginnings(),
            fetchCostControllerProfiles(),
            fetchItems(),
            hasCafeModule ? fetchLiveCafeOrders() : Promise.resolve([]),
            hasCafeModule ? fetchWaiters() : Promise.resolve([]),
            hasCafeModule ? fetchTables() : Promise.resolve([]),
          ]);
          if (isStale()) return;
          const hasRoomMgmt = tenantHasModule(
            readTenantModulesFromStorage(),
            "Room Management",
          );
          if (hasRoomMgmt) {
            try {
              setLodgingStats(await fetchLodgingDashboardStats());
            } catch {
              setLodgingStats(null);
            }
          } else {
            setLodgingStats(null);
          }
          setCredentials(creds);
          setItems(
            (regs as ItemRegistration[]).filter((r) =>
              rowHotelMatchesTenantScope(r.HotelName, tenantScope),
            ),
          );
          setStatuses(
            (stat as any[]).filter((r) =>
              rowHotelMatchesTenantScope(r.HotelName, tenantScope),
            ),
          );
          setFreshBazaarArchives(
            (freshArchives as FreshBazaarRow[]).filter((r) =>
              rowHotelMatchesTenantScope(r.HotelName, tenantScope),
            ),
          );
          setPurchases(pr);
          setStockReqs(
            (so as StockOutRequestRow[]).filter((s) =>
              rowHotelMatchesTenantScope(s.HotelName, tenantScope),
            ),
          );
          setBeginnings(kb);
          setCcProfiles(ccp);
          setMenuItems(
            Array.isArray(rawMenu)
              ? (rawMenu as Item[]).filter((i) =>
                  rowHotelMatchesTenantScope(i.HotelName, tenantScope),
                )
              : [],
          );
          setCafeOrders(
            Array.isArray(liveOrders)
              ? liveOrders.filter((o) =>
                  rowHotelMatchesTenantScope(o.HotelName, tenantScope),
                )
              : [],
          );
          setWaiters(
            Array.isArray(waiterRows)
              ? waiterRows.filter((w) =>
                  rowHotelMatchesTenantScope(w.HotelName, tenantScope),
                )
              : [],
          );
          setTables(
            Array.isArray(tableRows)
              ? tableRows.filter((t) =>
                  rowHotelMatchesTenantScope(t.HotelName, tenantScope),
                )
              : [],
          );
        } catch (e: unknown) {
          if (!isStale()) notifyApiFailure(e, "Could not load dashboard data");
        } finally {
          if (!isStale()) {
            setLoading(false);
            setRefreshing(false);
            if (isRefresh) {
              setInventoryRefreshKey((n) => n + 1);
              window.dispatchEvent(new Event("hotcol-hr-refresh"));
            }
          }
        }
      });
    },
    [tenantScope, loadCoordinator],
  );

  useEffect(() => {
    if (tenantScope) {
      void loadData();
    }
  }, [tenantScope, loadData]);

  useEffect(() => {
    if (activeTab === "hr-workforce" || activeTab === "hr-employees") {
      setActiveTab("hr-overview");
      return;
    }
    if ((activeTab as string) === "hr-payroll") {
      setActiveTab("hr-payroll-runs");
      return;
    }
    if ((activeTab as string) === "hr-manager-pending") {
      setActiveTab("hr-approvals-terminate");
      return;
    }
    if ((activeTab as string) === "lodging-guest-feedback") {
      setActiveTab("lodging-guest-complaints");
      return;
    }
    const remapped =
      LEGACY_SERVICE_TAB_REMAP[
        activeTab as (typeof MANAGER_SERVICE_LEGACY_TAB_IDS)[number]
      ];
    if (remapped) setActiveTab(remapped);
  }, [activeTab]);

  const tenantModules = useTenantModules();
  const analog = isAnalogCafeOrderMode(useCafeOrderMode());

  useEffect(() => {
    if (!MANAGER_HR_NAV_TAB_IDS.has(activeTab)) return;
    if (tenantHasModule(tenantModules, "HR Module")) return;
    setActiveTab("dashboard");
  }, [activeTab, tenantModules]);

  const sidebarItems = useMemo(
    () =>
      MANAGER_SIDEBAR_ITEMS.filter((item) =>
        filterManagerTabId(item.id, tenantModules),
      ).map((item) => {
        const Icon = managerSidebarIconMap[item.icon];
        return {
          id: item.id as TabId,
          label: item.label,
          icon: <Icon className="h-4 w-4" aria-hidden />,
        };
      }),
    [tenantModules],
  );

  const serviceSidebarItems = useMemo(
    () =>
      MANAGER_SERVICE_SIDEBAR_ITEMS.filter((item) =>
        filterManagerServiceTabId(item.id, tenantModules),
      )
        .filter((item) => !(analog && item.id === "station-prep-qty"))
        .filter((item) => analog || item.id !== "cancel-orders")
        .map((item) => {
        const Icon = managerSidebarIconMap[item.icon];
        return {
          id: item.id as TabId,
          label: item.label,
          icon: <Icon className="h-4 w-4" aria-hidden />,
        };
      }),
    [tenantModules, analog],
  );

  const allNavItems = useMemo(
    () => [...sidebarItems, ...serviceSidebarItems],
    [sidebarItems, serviceSidebarItems],
  );

  const dashboardNavItem = useMemo(
    () => sidebarItems.find((item) => item.id === "dashboard") ?? null,
    [sidebarItems],
  );

  const hrSidebarItems = useMemo(
    () =>
      sidebarItems.filter((item) => MANAGER_HR_NAV_TAB_IDS.has(item.id)),
    [sidebarItems],
  );

  const inventorySidebarItems = useMemo(
    () =>
      sidebarItems.filter((item) =>
        MANAGER_INVENTORY_TAB_IDS.has(item.id),
      ),
    [sidebarItems],
  );

  const lodgingSidebarItems = useMemo(() => {
    const order = [
      "lodging-reports",
      "lodging-police-report",
      "lodging-compliment",
      "lodging-rooms",
      "lodging-tax",
      "lodging-rate-plans",
      "lodging-discounts",
      "lodging-voids",
      "lodging-night-audit",
      "lodging-guest-call",
    ] as const;
    return order
      .map((id) => sidebarItems.find((item) => item.id === id))
      .filter((item): item is (typeof sidebarItems)[number] => Boolean(item));
  }, [sidebarItems]);

  const accessSidebarItems = useMemo(
    () =>
      sidebarItems.filter((item) =>
        MANAGER_ACCESS_TAB_IDS.has(item.id),
      ),
    [sidebarItems],
  );

  useEffect(() => {
    if (
      allNavItems.length > 0 &&
      !allNavItems.some((item) => item.id === activeTab) &&
      !isPaymentCategorySection(activeTab) &&
      !isLodgingServiceNestedTab(activeTab) &&
      !isHrPayrollTab(activeTab) &&
      !isHrApprovalsTab(activeTab) &&
      activeTab !== "lodging-reports"
    ) {
      setActiveTab(allNavItems[0]!.id);
    }
  }, [activeTab, allNavItems]);

  const refreshCafeOrdersLive = useCallback(async () => {
    if (!tenantScope || !tenantHasModule(tenantModules, "Cafe and Restaurant")) {
      return;
    }
    await loadCoordinator.run(async (isStale) => {
      try {
        const ordersData = await fetchLiveCafeOrders();
        if (isStale()) return;
        setCafeOrders(
          Array.isArray(ordersData)
            ? ordersData.filter((o) =>
                rowHotelMatchesTenantScope(o.HotelName, tenantScope),
              )
            : [],
        );
      } catch {
        /* silent background refresh */
      }
    });
  }, [tenantScope, tenantModules, loadCoordinator]);

  useEffect(() => {
    if (!tenantScope || !tenantHasModule(tenantModules, "Cafe and Restaurant")) {
      return;
    }
    const refresh = () => void refreshCafeOrdersLive();
    const unsubSync = subscribeCafeOrdersChanged(refresh);
    return () => {
      unsubSync();
    };
  }, [tenantScope, tenantModules, refreshCafeOrdersLive]);

  useVisibleInterval(
    () => {
      if (tenantScope && tenantHasModule(tenantModules, "Cafe and Restaurant")) {
        void refreshCafeOrdersLive();
      }
    },
    tenantScope && tenantHasModule(tenantModules, "Cafe and Restaurant")
      ? CAFE_LIVE_ORDERS_POLL_MS
      : null,
  );

  const inventoryGroupActive =
    MANAGER_INVENTORY_TAB_IDS.has(activeTab) || isPaymentCategorySection(activeTab);
  const serviceGroupActive =
    isManagerServiceTab(activeTab) ||
    serviceSidebarItems.some((item) => item.id === activeTab);
  const lodgingGroupActive =
    MANAGER_LODGING_TAB_IDS.has(activeTab) || isLodgingServiceNestedTab(activeTab);
  const accessGroupActive = MANAGER_ACCESS_TAB_IDS.has(activeTab);
  const hrGroupActive = MANAGER_HR_NAV_TAB_IDS.has(activeTab);

  const activeNavLabel = useMemo(() => {
    const nestedLabels: Record<string, string> = {
      "lodging-laundry-add": "Laundry · Add item",
      "lodging-laundry-items": "Laundry · Menu items",
      "lodging-guest-complaints": "Guest feedback · Complaints",
      "lodging-guest-ratings": "Guest feedback · Ratings",
      "hr-overview": "HR · Overview",
      "hr-approvals-terminate": "HR · Approvals · Terminations",
      "hr-approvals-attendance": "HR · Approvals · Attendance",
      "hr-approvals-payroll": "HR · Approvals · Payroll",
      "hr-manager-pending": "HR · Approvals",
      "hr-otp-reset": "HR · OTP resets",
      "hr-ats-otp": "HR · ATS OTP",
      "hr-chat-control": "HR · Chat control",
      "hr-workflows": "HR · Approval workflows",
      "hr-leave": "HR · Leave types",
      "hr-attendance": "HR · Attendance",
      "hr-payroll-generate": "HR · Payroll · Generate",
      "hr-payroll-runs": "HR · Payroll · Runs & pay",
      "hr-payroll-settings": "HR · Payroll · Settings",
      "hr-payroll-history": "HR · Payroll · History",
      "hr-incidents": "HR · Incident types",
      "hr-departments": "HR · Departments",
    };
    if (nestedLabels[activeTab]) return nestedLabels[activeTab];
    return (
      allNavItems.find((i) => i.id === activeTab)?.label ??
      PAYMENT_CATEGORY_NAV.find((n) => n.id === activeTab)?.label
    );
  }, [activeTab, allNavItems]);

  const activeNavDescription = useMemo(() => {
    const byTab: Record<string, string> = {
      dashboard:
        "Module scorecard and charts for rooms, inventory, café, and other subscribed areas.",
      "hr-overview":
        "Workforce snapshot: headcount, leave queue, and shift coverage.",
      "hr-approvals-terminate":
        "Approve or reject HR requests to terminate employees.",
      "hr-approvals-attendance":
        "Approve or reject HR attendance correction requests.",
      "hr-approvals-payroll":
        "Approve or cancel HR requests to generate a payroll run for a date range.",
      "hr-manager-pending":
        "Approve or reject HR requests to terminate employees, correct attendance, or generate payroll.",
      "hr-otp-reset":
        "Approve or reject portal OTP reset requests. Approved codes stay Manager-only until first login.",
      "hr-ats-otp":
        "Create or rotate ATS Admin unlock codes for HR and Manager. Staff use these codes in HostPilot ATS — actions are tracked by role.",
      "hr-chat-control":
        "Block employee chat paths and audit message history (read-only). Live messaging stays on the header chat icon.",
      "hr-workflows":
        "Configure approval chains for leave, overtime, documents, incidents, schedule changes, and timesheet corrections — tenant default or per department.",
      "hr-leave":
        "Configure leave types and approve or reject requests filed by HR.",
      "hr-attendance":
        "Attendance and shift reports. HR records clock in/out and schedules.",
      "hr-payroll-generate":
        "HR creates payslips for a From–To range. Managers use Runs & Settings instead.",
      "hr-payroll-runs":
        "Review payroll runs, download payslips, and approve payments marked by HR.",
      "hr-payroll-settings":
        "Configure wage pay windows and common deductions/increases for payroll generation.",
      "hr-payroll-history":
        "Read-only archive of approved payslips across payroll runs.",
      "hr-incidents":
        "Configure incident types and review the incident file HR records.",
      "hr-departments":
        "Register departments used when HR schedules shifts.",
      "lodging-reports":
        "Occupancy, ADR, RevPAR, complimentary company cost, stay history, past guests, and lodging action trail.",
      "lodging-police-report":
        "Generate a confidential guest identity report for police and security, then export a branded PDF.",
      "lodging-compliment":
        "Assign complimentary rooms to anyone (manager, staff, partners) — held not for sale and counted as company cost in reports.",
      "lodging-rooms":
        "Create and maintain room numbers, types, nightly rates, and notes for this property.",
      "lodging-tax":
        "Configure lodging tax percent by folio line kind (room, F&B, laundry, other).",
      "lodging-rate-plans":
        "Rack, corporate, seasonal, weekend, promo, and long-stay rates applied at check-in.",
      "lodging-discounts":
        "Approve or reject folio discount requests from Reception.",
      "lodging-voids":
        "Register cleaners and maintainers, allow Reception CM portal access, and void folio charges (Manager only).",
      "lodging-guest-complaints":
        "Review and resolve guest complaints submitted from HostPilot Room.",
      "lodging-guest-ratings":
        "Read guest ratings submitted from HostPilot Room.",
      "lodging-night-audit":
        "Close a from–to business day window and review the room report for that period.",
      "lodging-laundry-add":
        "Add laundry service lines guests can order to a room during their stay.",
      "lodging-laundry-items":
        "Edit prices, images, and active state for in-room laundry menu items.",
      "grant-credential":
        "Issue staff logins for roles allowed by this tenant’s subscribed modules.",
      "delete-credential":
        "Remove staff logins. To change a role, delete the account and grant a new credential.",
      "reports-inventory":
        "Browse active inventory lines registered for this hotel property.",
      "reports-movements":
        "Review stock movement history after cost-control decisions.",
      "recipe-usage":
        "Station on-hand and recipe ingredient deductions when kitchen or bar completes orders.",
      "reports-purchases":
        "Follow purchase requests through cost control and finance gates.",
      "authorize-item-registrations":
        "Approve or reject new inventory item registrations waiting on the manager.",
      "authorize-purchases":
        "Manager sign-off on purchase requests that require executive approval.",
      "authorize-stock":
        "Review stock movement requests that need manager authorization.",
      "item-receipts":
        "Confirm goods received into inventory after finance clears a purchase.",
      "reports-beginnings":
        "Station daily counts (Beginning, Store, Total, Sales, Management, Invitation, On Hand) and roll-up views.",
      "cc-profiles":
        "Named cost-controller identities used for approval audit trails.",
      "department-leaders":
        "Department leaders linked to inventory and operational accountability.",
      "inventory-payment-vat":
        "Classify and review inventory payments with or without VAT.",
      reports:
        "Café sales and operations reporting for the restaurant module.",
      "create-item":
        "Add dishes and drinks to the café menu for this property.",
      "update-item":
        "Edit existing café menu items, prices, and availability.",
      "waiter-table":
        "Manage waiters and floor tables used by café cashier orders.",
      "cancel-orders":
        "Analog only: cancel unpaid thermal tickets and manage whether analog cashiers may cancel. Digital cancellation stays in the normal cashier / chef / bar workflow and is tracked by manager/admin.",
      "station-prep-qty":
        "Station preparation quantities that feed kitchen and bar workflows.",
      "creditor-usage":
        "Corporate credit consumption report for company deals.",
    };
    if (byTab[activeTab]) return byTab[activeTab];
    if (isPaymentCategorySection(activeTab)) {
      return "Inventory payment category view for how purchases were settled or taxed.";
    }
    return "Manager tools for this property based on your subscribed modules.";
  }, [activeTab]);

  const glossaryTopic = useMemo(
    () => resolveManagerGlossaryTopic(activeTab),
    [activeTab],
  );

  const activeInventoryRows = useMemo(
    () => filterInventoryListRegistrations(items),
    [items],
  );

  const scopedPurchases = useMemo(
    () =>
      purchases.filter((p) =>
        rowHotelMatchesTenantScope(p.HotelName, tenantScope || ""),
      ),
    [purchases, tenantScope],
  );

  const scopedStockReqs = useMemo(
    () =>
      stockReqs.filter((s) =>
        rowHotelMatchesTenantScope(s.HotelName, tenantScope || ""),
      ),
    [stockReqs, tenantScope],
  );

  const recentPurchases = useMemo(
    () =>
      [...scopedPurchases]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 8),
    [scopedPurchases],
  );

  const recentStockMovements = useMemo(
    () =>
      [...(statuses as ItemStatus[])]
        .sort(
          (a, b) =>
            new Date(b.actionDate).getTime() - new Date(a.actionDate).getTime(),
        )
        .slice(0, 8),
    [statuses],
  );

  const pendingPurchases = scopedPurchases.filter((p) =>
    ["PENDING_CC", "PENDING_FINANCE", "PENDING_MANAGER"].includes(p.status),
  ).length;
  const pendingStock = scopedStockReqs.filter((s) => s.status === "PENDING").length;
  const beginningsScoped = useMemo(() => {
    const t = String(tenantScope ?? "").trim();
    if (!t) return [];
    return beginnings.filter((b) => rowHotelMatchesTenantScope(b.HotelName, t));
  }, [beginnings, tenantScope]);

  const beginningDerivedById = useMemo(() => {
    const daySales = new Map<number, number | null>();
    const groups = new Map<string, KitchenBarBeginningRow[]>();
    for (const b of beginningsScoped) {
      const k = `${normalizeKitchenBarStationKey(b.station)}\t${String(b.itemName || "")
        .trim()
        .toLowerCase()}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push(b);
    }
    for (const [, list] of groups) {
      list.sort((a, b) =>
        String(a.calendarDate || "").localeCompare(String(b.calendarDate || "")),
      );
      for (let i = 0; i < list.length; i++) {
        const prev = i > 0 ? list[i - 1] : null;
        daySales.set(list[i].id, resolveDailyCountSalesQty(list[i], prev));
      }
    }
    return { daySales };
  }, [beginningsScoped]);

  const visibleManagerDailyRows = useMemo(() => {
    const day = String(managerDailyReportDate || "").slice(0, 10);
    if (!day) return [];
    const dayRows = beginningsScoped.filter((b) => {
      const cd =
        String(b.calendarDate || "").slice(0, 10) ||
        (b.monthPeriod ? `${b.monthPeriod}-01` : "");
      if (cd !== day) return false;
      return matchesDailyCountStationFilter(b.station, managerDailyStationFilter);
    });
    const map = new Map<string, KitchenBarBeginningRow>();
    for (const b of dayRows) {
      const key = `${normalizeKitchenBarStationKey(b.station)}\t${String(b.itemName || "")
        .trim()
        .toLowerCase()}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, b);
        continue;
      }
      const prevT = new Date(existing.createdAt || 0).getTime();
      const curT = new Date(b.createdAt || 0).getTime();
      if (curT >= prevT) map.set(key, b);
    }
    return [...map.values()].sort((a, b) =>
      String(a.itemName || "").localeCompare(String(b.itemName || ""), undefined, {
        sensitivity: "base",
      }),
    );
  }, [beginningsScoped, managerDailyReportDate, managerDailyStationFilter]);

  const stockOutRowsForProperty = useMemo(
    () =>
      stockReqs.filter(
        (r) =>
          rowHotelMatchesTenantScope(r.HotelName, tenantScope || "") &&
          r.status === "APPROVED" &&
          r.movementType === "STOCK_OUT",
      ),
    [stockReqs, tenantScope],
  );

  const unitPriceByItemName = useMemo(() => {
    const byName = new Map<string, number>();
    for (const row of items) {
      const key = normalizeItemNameForValueKey(row.name);
      if (!key) continue;
      if (!byName.has(key)) byName.set(key, Number(row.unitPrice) || 0);
    }
    return byName;
  }, [items]);

  const managerDailySalesValueEtb = useMemo(() => {
    return visibleManagerDailyRows.reduce((sum, row) => {
      const sales = beginningDerivedById.daySales.get(row.id);
      if (sales == null) return sum;
      const key = normalizeItemNameForValueKey(row.itemName);
      const price = unitPriceByItemName.get(key) || 0;
      return sum + (Number(sales) || 0) * price;
    }, 0);
  }, [visibleManagerDailyRows, unitPriceByItemName, beginningDerivedById]);

  /** Range roll-up from loaded daily rows (no server sync). Updates when From/To or daily data change. */
  const managerRollupFromDailyRows = useMemo((): KitchenBarMonthlySnapshotRow[] => {
    try {
      const { fromYmd, toYmd } = normalizeRollupRangeYmd(
        rollupFromYmd,
        rollupToYmd,
      );
      const hotel = String(tenantScope ?? "").trim();
      if (!hotel) return [];

      const rowsByKey = new Map<string, KitchenBarBeginningRow[]>();
      for (const b of beginningsScoped) {
        const key = `${normalizeKitchenBarStationKey(b.station)}\t${normalizeItemNameForValueKey(b.itemName)}`;
        if (!rowsByKey.has(key)) rowsByKey.set(key, []);
        rowsByKey.get(key)!.push(b);
      }

      const pickForDay = (
        rows: KitchenBarBeginningRow[],
        dayYmd: string,
      ): KitchenBarBeginningRow | null => {
        const dayRows = rows.filter((r) => beginningRowCalendarYmd(r) === dayYmd);
        if (!dayRows.length) return null;
        return dayRows.reduce((a, c) =>
          new Date(c.createdAt || 0).getTime() >= new Date(a.createdAt || 0).getTime()
            ? c
            : a,
        );
      };

      const onHandFor = (row: KitchenBarBeginningRow, dayYmd: string): number => {
        const sk = normalizeKitchenBarStationKey(row.station);
        const store = round2(
          summarizeApprovedStockOutForDay(
            stockOutRowsForProperty,
            sk,
            row.itemName,
            dayYmd,
          ),
        );
        const total = round2(Number(row.amount || 0) + store);
        const sales = beginningDerivedById.daySales.get(row.id);
        const salesQty = sales == null ? 0 : Number(sales);
        const management = Number(row.managementTakenDay ?? 0);
        const invitation = Number(row.invitationTakenDay ?? 0);
        return round2(total - salesQty - management - invitation);
      };

      const out: KitchenBarMonthlySnapshotRow[] = [];

      for (const [key, rows] of rowsByKey) {
        if (
          !matchesDailyCountStationFilter(
            rows[0]?.station ?? key.split("\t")[0] ?? "",
            managerRollupStationFilter,
          )
        ) {
          continue;
        }
        let hasInRange = false;
        for (const d of eachYmdInclusive(fromYmd, toYmd)) {
          if (pickForDay(rows, d)) {
            hasInRange = true;
            break;
          }
        }
        if (!hasInRange) continue;

        let totalSales = 0;
        let totalShortage = 0;
        let totalOverage = 0;
        for (const d of eachYmdInclusive(fromYmd, toYmd)) {
          const row = pickForDay(rows, d);
          if (!row) continue;
          const sales = beginningDerivedById.daySales.get(row.id);
          if (sales != null) totalSales += Number(sales) || 0;
          const varianceKind = String(row.countVariance || "NEUTRAL")
            .trim()
            .toUpperCase();
          const varianceAmt = Math.max(0, Number(row.countVarianceAmount) || 0);
          if (varianceKind === "SHORTAGE") totalShortage += varianceAmt;
          else if (varianceKind === "OVERAGE") totalOverage += varianceAmt;
        }
        totalSales = round2(totalSales);
        totalShortage = round2(totalShortage);
        totalOverage = round2(totalOverage);

        let lastOnHand = 0;
        const lastRowOnTo = pickForDay(rows, toYmd);
        if (lastRowOnTo) {
          lastOnHand = onHandFor(lastRowOnTo, toYmd);
        } else {
          for (const d of eachYmdDescendingInclusive(fromYmd, toYmd)) {
            const r = pickForDay(rows, d);
            if (r) {
              lastOnHand = onHandFor(r, d);
              break;
            }
          }
        }

        const sample =
          pickForDay(rows, fromYmd) ||
          pickForDay(rows, toYmd) ||
          rows[0];
        out.push({
          id: rollupStableIdFromKey(key),
          HotelName: hotel,
          station: sample.station,
          itemName: sample.itemName,
          monthPeriod: fromYmd.slice(0, 7),
          periodFrom: fromYmd,
          periodTo: toYmd,
          totalImpliedSales: totalSales,
          lastDayClosingOnHand: lastOnHand,
          totalShortage,
          totalOverage,
          syncedAt: CLIENT_ROLLUP_SYNCED_AT,
        });
      }

      out.sort((a, b) => {
        const sa = displayKitchenBarStation(a.station).localeCompare(
          displayKitchenBarStation(b.station),
          undefined,
          { sensitivity: "base" },
        );
        if (sa !== 0) return sa;
        return String(a.itemName || "").localeCompare(String(b.itemName || ""), undefined, {
          sensitivity: "base",
        });
      });
      return out;
    } catch {
      return [];
    }
  }, [
    beginningsScoped,
    rollupFromYmd,
    rollupToYmd,
    tenantScope,
    beginningDerivedById,
    stockOutRowsForProperty,
    managerRollupStationFilter,
  ]);

  const managerRollupTotalEtb = useMemo(() => {
    return managerRollupFromDailyRows.reduce((sum, row) => {
      const key = normalizeItemNameForValueKey(row.itemName);
      const price = unitPriceByItemName.get(key) || 0;
      const salesSum = Number(row.totalImpliedSales) || 0;
      return sum + salesSum * price;
    }, 0);
  }, [managerRollupFromDailyRows, unitPriceByItemName]);

  const managerRollupColumns = useMemo(
    () =>
      buildKitchenBarRollupColumns({
        syncedHeader: "Source",
        formatSyncedAt: (s) =>
          s.syncedAt === CLIENT_ROLLUP_SYNCED_AT
            ? "Live (daily rows)"
            : new Date(s.syncedAt).toLocaleString(),
      }),
    [],
  );
  const managerDailyColumns = useMemo(
    () =>
      buildKitchenBarDailyColumns({
        mode: "manager",
        selectedDayYmd: managerDailyReportDate,
        derived: beginningDerivedById,
        stockOutRowsForProperty,
      }),
    [managerDailyReportDate, beginningDerivedById, stockOutRowsForProperty],
  );

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground text-sm">Loading reports…</p>
        </div>
      );
    }

    switch (activeTab) {
      case "dashboard":
        return (
          <ManagerOverviewDashboard
            modules={tenantModules}
            inventoryItemCount={activeInventoryRows.length}
            pendingPurchases={pendingPurchases}
            pendingStock={pendingStock}
            movementHistoryCount={statuses.length}
            cafeLiveOrderCount={cafeOrders.length}
            cafeTableCount={tables.length}
            cafeWaiterCount={waiters.length}
            cafeMenuItemCount={menuItems.length}
            credentialCount={credentials.length}
            recentPurchases={recentPurchases}
            recentStockMovements={recentStockMovements}
          />
        );

      case "cc-profiles":
        return (
          <div className="p-4 md:p-6 space-y-6 max-w-3xl">
            <Card className="border-border/80 shadow-sm bg-card/95 overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg md:text-xl">Cost controller identities</CardTitle>
                <CardDescription>
                  Shared login selects one of these names when approving (audit for the manager).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form
                  className="rounded-xl border border-border/70 bg-muted/20 p-3 sm:p-4"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newCcName.trim()) return;
                    setCcAddPending(true);
                    try {
                      await createCostControllerProfileApi(newCcName.trim());
                      setNewCcName("");
                      loadData(true);
                    } catch (err: unknown) {
                      notifyApiFailure(err, "Could not add cost controller identity");
                    } finally {
                      setCcAddPending(false);
                    }
                  }}
                >
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <Input
                      placeholder="Full name on duty"
                      value={newCcName}
                      onChange={(e) => setNewCcName(e.target.value)}
                      className="h-10 w-full border-border/70 bg-background"
                      disabled={ccAddPending}
                    />
                    <PendingButton
                      type="submit"
                      className="h-10 px-5 sm:min-w-28"
                      pending={ccAddPending}
                    >
                      Add identity
                    </PendingButton>
                  </div>
                </form>
                <ul className="divide-y rounded-xl border border-border/70 bg-background/70">
                  {ccProfiles.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-2 px-4 py-3 text-sm"
                    >
                      <span className="font-medium">{p.displayName}</span>
                      <PendingButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        pending={ccRemoveId === p.id}
                        onClick={async () => {
                          setCcRemoveId(p.id);
                          try {
                            await deleteCostControllerProfileApi(p.id);
                            loadData(true);
                          } catch (err: unknown) {
                            notifyApiFailure(err, "Could not remove identity");
                          } finally {
                            setCcRemoveId(null);
                          }
                        }}
                      >
                        Remove
                      </PendingButton>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        );

      case "reports":
      case "cafe-reports":
        return (
          <div className="flex flex-col gap-6 p-3 sm:gap-8 sm:p-5 md:p-6">
            <CafeAdminDailyRevenueCards
              orders={cafeOrders}
              hotelName={tenantScope || ""}
              loading={loading}
            />

            <div className="relative">
              <div
                className="absolute inset-x-0 -top-3 hidden h-px bg-linear-to-r from-transparent via-border to-transparent sm:block"
                aria-hidden
              />
              <p className="mb-3 hidden text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/70 sm:block">
                Detailed reports
              </p>
            </div>

            <Reports
              orders={cafeOrders}
              hotelName={tenantScope || ""}
              items={menuItems}
              onGenerateReport={async ({
                date,
                type,
              }) => {
                try {
                  const cashouts = await fetchCashout(tenantScope || "");
                  return await generateReport(cafeOrders, cashouts, {
                    date,
                    type,
                    HotelName: tenantScope || "",
                  }, menuItems);
                } catch (error: any) {
                  toast.error("Failed to generate report: " + error.message);
                  throw error;
                }
              }}
              onExportReport={async (
                reportData: any,
                reportType,
              ) => {
                try {
                  const exportData = prepareReportExportData(
                    reportData.orders,
                    reportType,
                    menuItems,
                  );
                  await exportToExcel(exportData);
                } catch (error: any) {
                  toast.error("Failed to export report: " + error.message);
                  throw error;
                }
              }}
            />
          </div>
        );

      case "create-item":
      case "menu-create-item":
        return (
          <div className="p-3 sm:p-5 md:p-6">
            <ItemCreationForm
              hotelName={tenantScope || ""}
              onSubmit={async (data) => {
                try {
                  await createItem({
                    name: data.name,
                    price: data.price,
                    category: data.category,
                    type: data.type,
                    imageUrl: data.imageUrl,
                  });
                  loadData(true);
                } catch (err: unknown) {
                  notifyApiFailure(err, "Could not create menu item");
                }
              }}
              onImageUpload={uploadImage}
            />
          </div>
        );

      case "update-item":
      case "menu-update-item":
        return (
          <div className="p-3 sm:p-5 md:p-6">
            <UpdateDeleteIntro
              items={menuItems}
              hotelName={tenantScope || ""}
              onUpdate={() => loadData(true)}
              onDelete={async (id: number) => {
                try {
                  await deleteItem(id);
                  loadData(true);
                } catch (err: unknown) {
                  notifyApiFailure(err, "Could not delete menu item");
                }
              }}
              onImageUpload={uploadImage}
            />
          </div>
        );

      case "station-prep-qty":
        return (
          <CafeAdminStationPrepQtyPanel
            items={menuItems}
            hotelName={tenantScope || ""}
            onRefresh={() => loadData(true)}
          />
        );

      case "recipe-usage":
        return (
          <div className="p-3 sm:p-5 md:p-6">
            <RecipeUsageStatusPanel
              hotelName={tenantScope || ""}
              refreshSignal={inventoryRefreshKey}
            />
          </div>
        );

      case "waiter-table":
        return (
          <div className="p-2 sm:p-4 md:p-5 min-w-0">
            <WaiterAndTable
              waiters={waiters}
              tables={tables}
              hotelName={tenantScope || ""}
              onAddWaiter={async (data: any) => {
                await createWaiter({ ...data, HotelName: tenantScope });
                loadData(true);
              }}
              onAddTable={async (data: any) => {
                await createTable({ ...data, HotelName: tenantScope });
                loadData(true);
              }}
            />
          </div>
        );

      case "cancel-orders":
        return analog ? (
          <div className="flex flex-col gap-6 p-3 sm:p-5 md:p-6">
            <ManagerCashierCancelPermissionCard />
            <CafeCashierOrderUpdatePanel
              orders={cafeOrders}
              items={menuItems}
              hotelName={tenantScope || ""}
              onRefresh={() => loadData(true)}
              analogAddOnly
              allowCancel
            />
          </div>
        ) : null;

      case "credit-registrations":
        return (
          <div className="min-w-0 overflow-x-hidden rounded-xl border border-border/40 bg-card/30 p-3 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:p-6">
            <CafeAdminCorporateCredit
              tenantScope={tenantScope || ""}
              propertyName={displayName || headerLabel}
              propertyLogo={logoUrl || null}
              propertyTin={propertyTin}
            />
          </div>
        );

      case "reports-inventory":
        return (
          <div className="p-4 md:p-6">
            <StoreItems
              items={activeInventoryRows}
              hotelStockApprovals
              tenantScope={tenantScope}
              embedded
              showPaymentSummary
              aggregateInventory
            />
          </div>
        );

      case "reports-movements":
        return (
          <div className="p-4 md:p-6">
            <Inactive
              items={statuses as ItemStatus[]}
              stockMovements={scopedStockReqs}
              hotelName={tenantScope || ""}
              embedded
            />
          </div>
        );

      case "reports-purchases":
        return (
          <div className="p-4 md:p-6">
            <PurchaseRequestStatusPanel
              rows={scopedPurchases}
              showStoreUser
              unitPriceRole="Manager"
              onRefresh={() => void loadData(true)}
              allowAuthorizedEditDelete
              title="Purchase pipeline"
              description={`${scopedPurchases.length} purchase requests for this property.`}
              propertyName={displayName || headerLabel}
              logoUrl={logoUrl}
            />
          </div>
        );

      case "authorize-purchases":
        return (
          <div className="p-4 md:p-6 space-y-6">
            <HotelPurchaseManagerQueue
              purchases={scopedPurchases}
              onPatch={(id, status) =>
                setPurchases((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, status } : p)),
                )
              }
              onRefresh={() => void loadData(true)}
            />
          </div>
        );

      case "authorize-stock":
        return (
          <div className="p-4 md:p-6">
            <HotelStockWorkflowQueue
              role="Manager"
              stocks={scopedStockReqs}
              inventoryItems={items}
              profiles={ccProfiles}
              onPatch={(id, status) =>
                setStockReqs((prev) =>
                  prev.map((s) => (s.id === id ? { ...s, status } : s)),
                )
              }
              onRefresh={() => void loadData(true)}
            />
          </div>
        );

      case "authorize-item-registrations":
        return (
          <div className="p-4 md:p-6">
            <HotelRegistrationApprovalsBlock
              role="Manager"
              items={items}
              propertyName={displayName || headerLabel}
              propertyTin={propertyTin}
              logoUrl={logoUrl}
              onRefresh={() => void loadData(true)}
            />
          </div>
        );

      case "item-receipts":
        return (
          <div className="p-4 md:p-6">
            <HotelItemReceiptsSection
              items={items}
              purchaseRequests={purchases}
              stockMovements={scopedStockReqs}
              itemStatusHistory={filterItemStatusForInventoryChannel(
                statuses as ItemStatus[],
                "lodging",
              )}
              freshBazaarArchives={freshBazaarArchives}
              propertyName={displayName || headerLabel}
              propertyTin={propertyTin}
              logoUrl={logoUrl}
            />
          </div>
        );

      case "reports-beginnings":
        return (
          <div className="p-4 md:p-6 space-y-6">
            <p className="text-sm text-muted-foreground mb-4">
              Read-only view of Cost Control daily rows for your property. Pick a calendar
              day in the grid: one row per station and item for that day. Store is summed from
              approved store stock-outs (same UTC day rule as Cost Control); Sales and On Hand
              use the same consecutive-day math as the cost controller terminal.
            </p>
            <Card>
              <CardHeader>
                <CardTitle>Date range roll-up from daily counts</CardTitle>
                <CardDescription>
                  Pick <strong>From</strong> and <strong>To</strong> (inclusive). The table
                  recomputes automatically from daily station counts already loaded for your
                  property (same Sales and On Hand rules as below). Use{" "}
                  <strong>Reload data</strong> if Cost Control entered new days after you
                  opened this page.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-end gap-3">
                  <HotelDayPicker
                    label="From"
                    id="manager-rollup-from"
                    value={rollupFromYmd}
                    onChange={setRollupFromYmd}
                    className="min-w-50"
                  />
                  <HotelDayPicker
                    label="To"
                    id="manager-rollup-to"
                    value={rollupToYmd}
                    onChange={setRollupToYmd}
                    className="min-w-50"
                  />
                  <Button
                    variant="secondary"
                    disabled={refreshing}
                    onClick={() => void loadData(true)}
                  >
                    {refreshing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Reloading…
                      </>
                    ) : (
                      "Reload data"
                    )}
                  </Button>
                </div>
                <DailyCountStationFilterBar
                  value={managerRollupStationFilter}
                  onChange={setManagerRollupStationFilter}
                />
                <p className="text-xs text-muted-foreground">
                  Showing computed roll-up for{" "}
                  <span className="font-medium text-foreground">{rollupRangeLabel}</span>
                  {managerRollupStationFilter !== "ALL"
                    ? ` · ${displayKitchenBarStation(managerRollupStationFilter)}`
                    : ""}{" "}
                  from daily rows (no server sync on this screen).
                </p>
                {managerRollupFromDailyRows.length > 0 ? (
                  <div className="rounded-xl border border-emerald-500/25 bg-linear-to-br from-emerald-500/10 via-emerald-500/5 to-transparent px-4 py-3.5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Total Sales value — {rollupRangeLabel}
                      {managerRollupStationFilter !== "ALL"
                        ? ` · ${displayKitchenBarStation(managerRollupStationFilter)}`
                        : ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Σ (unit price × Σ Sales) per row below
                    </p>
                    <p className="text-2xl font-semibold tabular-nums mt-1.5 tracking-tight">
                      {managerRollupTotalEtb.toLocaleString()}{" "}
                      <span className="text-sm font-medium text-muted-foreground">ETB</span>
                    </p>
                  </div>
                ) : null}
                <DataTable
                  columns={managerRollupColumns}
                  data={managerRollupFromDailyRows}
                  getRowId={(row) => String(row.id)}
                  searchColumnId="itemName"
                  emptyMessage={`No daily rows in range ${rollupRangeLabel} yet. Enter counts in Cost Control for those days, adjust the dates or station filter, or click Reload data.`}
                />
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-md bg-card/95 overflow-hidden ring-1 ring-black/3 dark:ring-white/6">
              <CardHeader>
                <CardTitle className="text-lg">Daily station counts (selected day)</CardTitle>
                <CardDescription>
                  Rows and numbers match <strong className="text-foreground">Cost Control</strong>{" "}
                  → <strong className="text-foreground">Daily chef &amp; bar counts</strong>. The first
                  column is always the calendar day you select; each other column is computed for that
                  day only (inventory unit prices value Sales in ETB below).
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="rounded-xl border border-border/80 bg-card/95 shadow-md overflow-hidden ring-1 ring-black/3 dark:ring-white/6 mb-4">
                  <div className="border-b border-border/60 bg-linear-to-br from-muted/40 via-muted/20 to-transparent px-4 py-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Total Sales value (selected day)
                      {managerDailyStationFilter !== "ALL"
                        ? ` · ${displayKitchenBarStation(managerDailyStationFilter)}`
                        : ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Σ (unit price × Sales) for rows on this day; first-in-series rows have no Sales yet
                    </p>
                    <p className="text-xl font-semibold tabular-nums mt-1.5 tracking-tight">
                      {managerDailySalesValueEtb.toLocaleString()}{" "}
                      <span className="text-sm font-medium text-muted-foreground">ETB</span>
                    </p>
                  </div>
                  <div className="px-4 py-3 border-b border-border/60 space-y-3">
                    <HotelDayPicker
                      label="Date"
                      id="manager-daily-report-day"
                      value={managerDailyReportDate}
                      onChange={setManagerDailyReportDate}
                      className="min-w-50"
                    />
                    <DailyCountStationFilterBar
                      value={managerDailyStationFilter}
                      onChange={setManagerDailyStationFilter}
                    />
                  </div>
                  <div className="p-4">
                    <DataTable
                      columns={managerDailyColumns}
                      data={visibleManagerDailyRows}
                      getRowId={(row) => String(row.id)}
                      searchColumnId="itemName"
                      emptyMessage={`No daily rows for ${managerDailyReportDate}${
                        managerDailyStationFilter !== "ALL"
                          ? ` (${displayKitchenBarStation(managerDailyStationFilter)})`
                          : ""
                      }. Enter counts in Cost Control for this day, or pick another date / station.`}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "department-leaders":
        return (
          <div className="p-4 md:p-6">
            <DepartmentLeadersPanel />
          </div>
        );

      case "lodging-rooms":
        return <LodgingRoomsPanel />;

      case "lodging-tax":
        return (
          <div className="space-y-6 p-4 md:p-6">
            <LodgingTaxConfigPanel />
          </div>
        );

      case "lodging-rate-plans":
        return (
          <div className="space-y-6 p-4 md:p-6">
            <LodgingRatePlansPanel />
          </div>
        );

      case "lodging-discounts":
        return (
          <div className="space-y-8 p-4 md:p-6">
            <LodgingDiscountApprovalsPanel refreshKey={inventoryRefreshKey} />
          </div>
        );

      case "lodging-voids":
        return (
          <div className="space-y-8 p-4 md:p-6">
            <LodgingCmStaffRegistryPanel refreshKey={inventoryRefreshKey} />
            <ManagerReceptionCmPortalPermissionCard />
            <LodgingManagerVoidsPanel refreshKey={inventoryRefreshKey} />
          </div>
        );

      case "lodging-guest-complaints":
        return (
          <div className="space-y-6 p-4 md:p-6">
            <LodgingGuestFeedbackPanel
              view="complaints"
              refreshKey={inventoryRefreshKey}
            />
          </div>
        );

      case "lodging-guest-ratings":
        return (
          <div className="space-y-6 p-4 md:p-6">
            <LodgingGuestFeedbackPanel
              view="ratings"
              refreshKey={inventoryRefreshKey}
            />
          </div>
        );

      case "lodging-night-audit":
        return (
          <div className="space-y-6 p-4 md:p-6">
            <LodgingNightAuditPanel refreshKey={inventoryRefreshKey} />
          </div>
        );

      case "lodging-guest-call":
        return (
          <div className="p-4 md:p-6">
            <LodgingHotelContactPanel />
          </div>
        );

      case "lodging-reports":
        return (
          <div className="p-4 md:p-6">
            <LodgingReportsPanel />
          </div>
        );

      case "lodging-police-report":
        return (
          <div className="space-y-8 p-4 md:p-6">
            <LodgingPoliceReportPanel refreshKey={inventoryRefreshKey} />
          </div>
        );

      case "lodging-compliment":
        return (
          <div className="space-y-8 p-4 md:p-6">
            <LodgingComplimentPanel refreshKey={inventoryRefreshKey} />
          </div>
        );

      case "lodging-laundry-add":
        return (
          <div className="p-4 md:p-6">
            <LodgingLaundryAddPanel />
          </div>
        );

      case "lodging-laundry-items":
        return (
          <div className="p-4 md:p-6">
            <LodgingLaundryItemsPanel />
          </div>
        );

      case "hr-chat-control":
        return <HrChatControlPanel />;

      case "hr-ats-otp":
        return (
          <div className="p-4 md:p-6">
            <HrAtsOtpPanel />
          </div>
        );

      case "hr-overview":
      case "hr-approvals-terminate":
      case "hr-approvals-attendance":
      case "hr-approvals-payroll":
      case "hr-manager-pending":
      case "hr-otp-reset":
      case "hr-workflows":
      case "hr-leave":
      case "hr-attendance":
      case "hr-payroll-generate":
      case "hr-payroll-runs":
      case "hr-payroll-settings":
      case "hr-payroll-history":
      case "hr-incidents":
      case "hr-departments":
      case "hr-library":
      case "hr-shift-templates":
      case "hr-checklists":
      case "hr-compensation":
      case "hr-people-ops":
        return (
          <HrDashboard
            embedded
            section={
              HR_TAB_TO_SECTION[
                activeTab as Exclude<
                  (typeof MANAGER_HR_TAB_IDS)[number],
                  "hr-chat-control" | "hr-ats-otp"
                >
              ]
            }
          />
        );

      case "grant-credential":
        return (
          <div className="p-4 md:p-6">
            <GrantCredential
              hotelName={tenantScope || ""}
              logoUrl={logoUrl}
              variant="hotel"
              onSubmit={async (data: any) => {
                await createCredential(data);
                loadData(true);
              }}
            />
            {analog ? (
              <div className="mt-6">
                <ManagerCashierCancelPermissionCard />
              </div>
            ) : null}
          </div>
        );

      case "delete-credential":
        return (
          <div className="p-4 md:p-6">
            <DeleteCredential
              credentials={credentials}
              variant="hotel"
              onDeleteCredential={async (userName: string) => {
                await deleteCredential(userName);
                loadData(true);
              }}
            />
          </div>
        );

      default:
        if (isPaymentCategorySection(activeTab)) {
          const mode = paymentModeFromSection(activeTab);
          if (!mode) return null;
          return (
            <div className="p-4 md:p-6">
              <HotelInventoryPaymentCategoryPanel
                mode={mode as PaymentCategoryMode}
                tenantLabel={displayName || headerLabel}
                inventoryItems={activeInventoryRows}
                freshBazaarArchives={freshBazaarArchives}
                stockOutMovements={scopedStockReqs}
              />
            </div>
          );
        }
        return null;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/40 text-foreground">
        <Sidebar collapsible="icon" className="border-r border-sidebar-border shadow-sm">
          <SidebarHeader className="h-16 shrink-0 border-b border-sidebar-border bg-sidebar-accent/25 px-4">
            <div className="flex h-full min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm ring-1 ring-sidebar-primary/20">
                <LayoutDashboard className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60">
                  Terminal
                </p>
                <span className="block truncate font-semibold leading-tight">
                  Manager
                </span>
              </div>
            </div>
          </SidebarHeader>
          <div className="shrink-0 px-3 pb-2 pt-3">
            <SidebarSeparator className="bg-sidebar-border/80" />
          </div>
          <SidebarContent className="flex-1 gap-0 px-0 pb-4 pt-2">
            <SidebarMenu className="gap-1 px-2">
              {dashboardNavItem ? (
                <SidebarMenuItem className="px-2">
                  <SidebarMenuButton
                    isActive={activeTab === "dashboard"}
                    onClick={() => setActiveTab("dashboard")}
                    tooltip={dashboardNavItem.label}
                    size="lg"
                    className="h-10 cursor-pointer text-[13px] data-[active=true]:shadow-sm"
                  >
                    {dashboardNavItem.icon}
                    <span>{dashboardNavItem.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ) : null}

              {tenantHasModule(tenantModules, "Inventory") ? (
                <ManagerCollapsibleSidebarGroup
                  label="Inventory"
                  icon={Store}
                  items={inventorySidebarItems}
                  activeSection={activeTab}
                  isGroupActive={inventoryGroupActive}
                  onSelect={(id) => setActiveTab(id as TabId)}
                  layout="flat"
                >
                  <HotelInventoryPaymentSidebarGroup
                    activeSection={activeTab}
                    onSelect={(id) => setActiveTab(id as TabId)}
                  />
                </ManagerCollapsibleSidebarGroup>
              ) : null}

              {serviceSidebarItems.length > 0 &&
              tenantHasServiceModuleGroup(tenantModules) ? (
                <ManagerCollapsibleSidebarGroup
                  label={
                    tenantHasModule(tenantModules, "Credit Management")
                      ? "Cafe and Restaurant/Credit"
                      : "Cafe and Restaurant"
                  }
                  icon={Building2}
                  items={serviceSidebarItems}
                  activeSection={activeTab}
                  isGroupActive={serviceGroupActive}
                  onSelect={(id) => setActiveTab(id as TabId)}
                />
              ) : null}

              {lodgingSidebarItems.length > 0 ||
              tenantHasModule(tenantModules, "Room Management") ? (
                <ManagerCollapsibleSidebarGroup
                  label="Rooms"
                  icon={Building2}
                  items={lodgingSidebarItems}
                  activeSection={activeTab}
                  isGroupActive={lodgingGroupActive}
                  onSelect={(id) => setActiveTab(id as TabId)}
                  layout="flat"
                >
                  <HotelLodgingServiceSidebarGroup
                    activeSection={activeTab}
                    onSelect={(id) => setActiveTab(id as TabId)}
                  />
                </ManagerCollapsibleSidebarGroup>
              ) : null}

              {tenantHasModule(tenantModules, "HR Module") ? (
                <ManagerCollapsibleSidebarGroup
                  label="HR"
                  icon={Users}
                  items={hrSidebarItems.filter((item) => item.id === "hr-overview")}
                  activeSection={activeTab}
                  isGroupActive={hrGroupActive}
                  onSelect={(id) => setActiveTab(id as TabId)}
                  layout="flat"
                >
                  <HrApprovalsSidebarGroup
                    activeSection={activeTab}
                    onSelect={(id) => setActiveTab(id as TabId)}
                  />
                  {hrSidebarItems
                    .filter((item) => item.id !== "hr-overview")
                    .map((item) => (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={activeTab === item.id}
                          onClick={() => setActiveTab(item.id)}
                          tooltip={item.label}
                          size="lg"
                          className="h-10 cursor-pointer text-[13px] data-[active=true]:shadow-sm"
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  <HrPayrollSidebarGroup
                    activeSection={activeTab}
                    onSelect={(id) => setActiveTab(id as TabId)}
                    visibleViews={hrPayrollViewsForCaps(
                      hrCapabilities("Manager"),
                    )}
                  />
                </ManagerCollapsibleSidebarGroup>
              ) : null}

              {accessSidebarItems.length > 0 ? (
                <ManagerCollapsibleSidebarGroup
                  label="Access"
                  icon={Key}
                  items={accessSidebarItems}
                  activeSection={activeTab}
                  isGroupActive={accessGroupActive}
                  onSelect={(id) => setActiveTab(id as TabId)}
                />
              ) : null}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4 pt-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
              onClick={() => logoutAction()}
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </Button>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex min-h-svh flex-1 flex-col overflow-hidden border-0 bg-linear-to-br from-background via-background to-muted/20 md:m-2 md:ml-0 md:max-h-[calc(100svh-1rem)] md:rounded-xl md:border md:border-border/80 md:bg-background md:shadow-lg md:ring-1 md:ring-black/5 dark:md:ring-white/10">
          <header className="app-chrome-header sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-3 md:h-16 md:px-6">
            <SidebarTrigger />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xs font-medium uppercase tracking-wider text-muted-foreground md:text-sm">
                {headerLabel}
              </h1>
            </div>
            <TrialBillingButton />
            <SubscriptionNotificationCenter />
            <TenantFeedbackCenter />
            <HrEmployeeChatCenter
              enabled={tenantHasModule(tenantModules, "HR Module")}
            />
            <HotcolNotificationCenter
              audience="hotel-manager"
              includeHr={tenantHasModule(tenantModules, "HR Module")}
              onNavigateHrSection={(section) => {
                const tab = HR_SECTION_TO_MANAGER_TAB[section];
                if (tab) setActiveTab(tab);
              }}
              items={items}
              purchaseRequests={purchases as PurchaseRequestRow[]}
              stockMovements={scopedStockReqs as StockOutRequestRow[]}
              hotelLodging
              lodging={{
                dirtyCount: lodgingStats?.vacantDirty,
                maintenanceCount: lodgingStats?.onMaintenance,
                inspectedCount: lodgingStats?.inspected,
                openCmCount: lodgingStats?.openCmAssignments,
                reservationsDueToday: lodgingStats?.openReservations,
                businessDayOpen: true,
              }}
            />
            <RefreshIconButton
              busy={refreshing}
              disabled={loading}
              onClick={() => void loadData(true)}
            />
            <ChangeOwnPasswordButton />
            <Link
              href="/TenantProfile"
              className="rounded-full outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring/50"
              aria-label="Open tenant profile"
            >
              <Avatar className="h-8 w-8 border shadow-sm">
                <AvatarImage src={logoUrl} alt={headerLabel} />
                <AvatarFallback>{headerLabel.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Link>
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto p-3 md:p-6">
            <div className="mx-auto max-w-6xl space-y-8 pb-10">
              <SubscriptionAlertBanner />
              <div
                className={cn(
                  "relative overflow-hidden rounded-2xl p-5 shadow-sm ring-1 ring-black/5 dark:ring-white/10 md:p-6 space-y-4",
                  lodgingGroupActive
                    ? "border border-primary/12 bg-linear-to-br from-primary/5 via-card to-sky-500/4"
                    : "border border-border/70 bg-linear-to-br from-card via-card to-primary/6",
                )}
              >
                <div
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute -right-16 -top-20 size-48 rounded-full blur-3xl",
                    lodgingGroupActive ? "bg-primary/12" : "bg-primary/6",
                  )}
                />
                {lodgingGroupActive ? (
                  <div className="relative h-1 bg-linear-to-r from-primary/45 via-sky-500/30 to-transparent" />
                ) : null}
                <div className="relative space-y-1.5">
                  {lodgingGroupActive ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/15 bg-primary/6 text-teal-800/90 dark:text-teal-300">
                        {allNavItems.find((i) => i.id === activeTab)?.icon ?? (
                          <BedDouble className="h-4.5 w-4.5" />
                        )}
                      </span>
                      <div className="min-w-0 space-y-1.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-700/55 dark:text-teal-300/65">
                          Rooming workspace
                        </p>
                        <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
                          {activeNavLabel}
                        </h2>
                      </div>
                    </div>
                  ) : (
                    <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
                      {activeNavLabel}
                    </h2>
                  )}
                  <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed text-pretty">
                    {activeNavDescription}
                  </p>
                </div>
                <HotelWorkflowGlossary
                  variant="manager"
                  topic={glossaryTopic}
                />
              </div>
              {renderContent()}
            </div>
          </main>
        </SidebarInset>
      </div>
      <Toaster position="top-right" richColors />
    </SidebarProvider>
  );
}

export default function ManagerPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      }
    >
      <ManagerContent />
    </Suspense>
  );
}
