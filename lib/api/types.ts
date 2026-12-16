/* eslint-disable @typescript-eslint/no-explicit-any */

import type { CafeReportAnalytics } from "../cafeRecipe";

export interface LoginCredentials {
  UserName: string;
  Password: string;
}

export interface cloudinarySuccessResult {
  event: "success";
  info: {
    secure_url: string;
  };
}

export interface User {
  id: number;
  UserName: string;
  Role:
    | "Admin"
    | "Manager"
    | "Cashier"
    | "HotelCashier"
    | "Barista"
    | "Kitchen"
    | "Store"
    | "CostControl"
    | "Finance"
    | "Reception"
    | "CMLeader"
    | "HR";
  /** Tenant id (matches `tinNumber` / Item.Order `HotelName` column). */
  HotelName: string;
  tinNumber?: string | null;
  LogoUrl?: string;
  businessType?: string | null;
}

export interface Order {
  id: number;
  title: string;
  imageUrl: string;
  orderAmount: number;
  category: string;
  type: string;
  HotelName: string;
  /** Selling unit price frozen at order time. */
  price: number;
  /** Ingredient cost per serving frozen at order time (null if no recipe / legacy). */
  unitCostAtSale?: number | null;
  tableNo: number;
  waiterName: string;
  waiterId?: number | null;
  status: string | null;
  payment: string;
  withBank?: boolean | null;
  telebirr?: boolean | null;
  telebirrAmount?: number | null;
  credit?: boolean | null;
  credittorName?: string | null;
  creditAmount?: number | null;
  bankTransferAmount?: number | null;
  bankTipCashDeduction?: number | null;
  serviceCaption?: string | null;
  cancelledBy?: string | null;
  orderRevisedAt?: string | null;
  orderRevisionCount?: number | null;
  paymentApprovalRequestId?: number | null;
  createdAt: Date;
}

export type MenuRecipeIngredient = {
  name: string;
  amount: number;
  measuredBy: string;
  unitPrice: number;
};

export type MenuRecipe = {
  ingredients: MenuRecipeIngredient[];
};

export interface Item {
  id: number;
  name: string;
  price: number;
  HotelName: string;
  category: string;
  type: string;
  imageUrl: string;
  /** When true, kitchen/bar prep summary aggregates quantity for this item. */
  showStationPrepQty?: boolean;
  /** When true, the item is temporarily suspended and cannot be ordered by the cashier. */
  isSuspended?: boolean;
  /** Optional recipe for ingredient cost / profit: { ingredients: [...] } */
  recipeJson?: MenuRecipe | null;
  createdAt: Date;
}

export interface Credential {
  id: number;
  UserName: string;
  Password: string;
  Role:
    | "Kitchen"
    | "Barista"
    | "Cashier"
    | "HotelCashier"
    | "Admin"
    | "Manager"
    | "Store"
    | "CostControl"
    | "Finance"
    | "Reception"
    | "CMLeader"
    | "HR";
  HotelName: string;
  LogoUrl?: string;
}

export interface Waiter {
  id: number;
  name: string;
  HotelName: string;
  age: number;
  sex: string;
  experience: number;
  phoneNumber: string;
  passkey?: string | null;
  isActive?: boolean;
  tablesServed: number[];
  price: number[];
  payment: string[];
  /** ISO timestamps aligned with payment/price/tablesServed indices */
  incomeAt?: string[];
  createdAt: Date;
}

export interface Table {
  id: number;
  tableNo: number;
  HotelName: string;
  capacity: number;
  orderCaption?: string | null;
  price: number[];
  payment: string[];
  incomeAt?: string[];
  createdAt: Date;
}

export interface CreateItemData {
  name: string;
  price: number;
  category: string;
  type: string;
  imageUrl: string;
  recipeJson?: MenuRecipe | null;
}

export interface UpdateItemData extends CreateItemData {
  id: number;
}

export interface CreateCredentialData {
  UserName: string;
  Password: string;
  Role: string;
  HotelName: string;
  LogoUrl?: string;
}

export interface CreateWaiterData {
  name: string;
  HotelName: string;
  sex: string;
  age: number;
  experience: number;
  phoneNumber: string;
  passkey?: string | null;
  isActive?: boolean;
}

export interface UpdateWaiterData extends CreateWaiterData {
  id: number;
}

export interface CreateTableData {
  tableNo: number;
  HotelName: string;
  capacity: number;
  orderCaption?: string | null;
}

export interface UpdateLiveOrderData {
  id: number;
  tableNo?: number;
  waiterName?: string;
  orderAmount?: number;
  title?: string;
}

export interface UpdateTableData extends CreateTableData {
  id: number;
}

export interface OrderCreationData {
  title: string;
  imageUrl: string;
  tableNo: number;
  waiterName: string;
  orderAmount: number;
  HotelName: string;
  category: string;
  type: string;
  price: number;
  status?: string | null;
  payment?: string;
  /** Optional client hint only — backend freezes cost from recipe on create; do not send on OrderInput. */
  unitCostAtSale?: number | null;
  serviceCaption?: string | null;
}

export type CafeReportType =
  | "Daily"
  | "Monthly"
  | "Quarterly"
  | "HalfYearly"
  | "Yearly";

export interface ReportFilter {
  HotelName: string;
  date: Date;
  type: CafeReportType;
}

export interface ExcelExportData {
  sheetName: string;
  data: any[];
  headers: string[];
}

export interface ReportData {
  orders: Order[];
  totalSales: number;
  netSales: number;
  totalCashouts: number;
  /** Frozen at Generate — single profit total. */
  totalProfit: number;
  analytics: CafeReportAnalytics;
  cashPayments: {
    count: number;
    amount: number;
    grossAmount: number;
    tipCashDeduction: number;
    percentage: number;
  };
  bankPayments: {
    count: number;
    amount: number;
    percentage: number;
  };
  telebirrPayments: {
    count: number;
    amount: number;
    percentage: number;
  };
  bankTipCashDeductions: {
    count: number;
    amount: number;
  };
  creditPayments: {
    count: number;
    amount: number;
    percentage: number;
  };
}

export interface Cashout {
  id: number;
  items: any;
  prices: any;
  measuredBy: any;
  requiredAmount: any;
  totalCalc: number;
  HotelName: string;
  createdAt: Date;
}

export interface creditLevel {
  id: number;
  level: string;
  requiredAmount: number;
  timeInterval: number;
  timeFrame: string;
  HotelName: string;
}

export interface CreateCreditLevel {
  level: string;
  requiredAmount: number;
  timeInterval: number;
  timeFrame: string;
  HotelName: string;
}

export interface UpdateCreditLevel extends CreateCreditLevel {
  id: number;
}

export interface pityCash {
  id: number;
  amount: number;
  startDate: Date;
  endDate: Date;
  HotelName: string;
}

export interface CreatePityCash {
  amount: number;
  startDate: Date;
  endDate: Date;
  HotelName: string;
}

export interface UpdatePityCash extends CreatePityCash {
  id: number;
}

export interface CreditRegistration {
  id: number;
  name: string;
  imageUrl: string;
  sex: string;
  creditLevel: string;
  phoneNumber: string;
  amount: number;
  timeInterval: number;
  timeFrame: string;
  paidAmount: number;
  registrationDate: Date;
  HotelName: string;
  registrantType?: string;
  approvalStatus?: string;
  companyTinNumber?: string;
  affiliatedCompany?: string;
  rejectionReason?: string | null;
  adminActorName?: string | null;
  adminAuthorizedAt?: string | null;
}

export interface CreateCreditRegistration {
  name: string;
  imageUrl: string;
  sex: string;
  creditLevel: string;
  phoneNumber: string;
  amount: number;
  timeInterval: number;
  timeFrame: string;
  paidAmount: number;
  registrationDate: Date;
  HotelName: string;
  registrantType?: "COMPANY" | "STAFF";
  companyTinNumber?: string;
  affiliatedCompany?: string;
}

export interface UpdateCreditRegistration extends CreateCreditRegistration {
  id: number;
}

export interface ItemRegistration {
  id: number;
  name: string;
  imageUrl: string;
  category: string;
  amount: number;
  measuredBy: string;
  unitPrice: number;
  registrationDate: Date;
  expireDate: Date;
  supplierName: string;
  supplierPhone: string;
  purchaseWithVat?: boolean;
  supplierTinNumber?: string;
  Address: string;
  paidAmount: number;
  registeredAmount?: number;
  registeredValue?: number;
  statusBy?: string;
  HotelName: string;
  voucherNumber?: number | null;
  voucherDisplay?: string | null;
  purchaseRequestId?: number | null;
  approvalStatus?: string;
  ccProfileId?: number | null;
  ccActorName?: string | null;
  ccCheckedAt?: string | null;
  financeActorName?: string | null;
  financeApprovedAt?: string | null;
  managerActorName?: string | null;
  managerAuthorizedAt?: string | null;
  rejectionReason?: string | null;
  pendingUnitPrice?: number | null;
  unitPriceChangeStatus?: string | null;
  receivedByDepartment?: string | null;
  receivedByLeaderName?: string | null;
  financeDeptLeaderName?: string | null;
  gmDeptLeaderName?: string | null;
}

export interface createItemRegistration {
  name: string;
  imageUrl?: string;
  category: string;
  amount: number;
  measuredBy: string;
  unitPrice: number;
  registrationDate: Date;
  expireDate: Date;
  supplierName: string;
  supplierPhone?: string;
  purchaseWithVat?: boolean;
  supplierTinNumber?: string;
  Address: string;
  paidAmount: number;
  HotelName: string;
  /** When set, reuses this voucher instead of allocating a new one. */
  voucherNumber?: number | null;
}

export interface UpdateItemRegistration extends createItemRegistration {
  id: number;
}

export interface ItemStatus {
  id: number;
  name: string;
  imageUrl: string;
  category: string;
  amount: number;
  measuredBy: string;
  unitPrice: number;
  actionDate: Date;
  supplierName: string;
  supplierPhone: string;
  Address: string;
  purchaseWithVat?: boolean;
  supplierTinNumber?: string;
  paidAmount: number;
  status: string;
  statusBy: string;
  HotelName: string;
  voucherNumber?: number | null;
  voucherDisplay?: string | null;
  stockOutRequestId?: number | null;
}

/** Live kitchen/bar ingredient on-hand after stock-outs and recipe decrements. */
export interface StationIngredientStock {
  id: number;
  HotelName: string;
  station: string;
  itemName: string;
  measuredBy: string;
  unitPrice: number;
  amount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/** One ingredient line deducted when kitchen/bar completed a menu order. */
export interface RecipeStockConsumption {
  id: number;
  HotelName: string;
  orderId: number;
  menuItemTitle: string;
  orderAmount: number;
  station: string;
  ingredientName: string;
  amount: number;
  measuredBy: string;
  unitPrice: number;
  shortfallAmount: number;
  completedBy: string;
  createdAt: Date | string;
}

/** Archived kitchen/bar-received inventory fully stocked out (fresh bazaar). */
export interface FreshBazaarRow {
  id: number;
  HotelName: string;
  itemRegistrationId: number;
  stockOutRequestId?: number | null;
  name: string;
  imageUrl: string;
  category: string;
  /** Originally registered quantity. */
  amount?: number;
  measuredBy: string;
  unitPrice: number;
  purchaseWithVat?: boolean;
  /** Supplier payment at archive time. */
  paidAmount?: number;
  supplierName: string;
  supplierPhone: string;
  Address: string;
  supplierTinNumber?: string;
  /** STORE | KITCHEN | BAR — KITCHEN or BAR is true fresh bazaar. */
  receivedByDepartment?: string | null;
  registrationDate?: Date | string | null;
  archivedAt: Date | string;
}

export interface CreatingItemStatus {
  name: string;
  imageUrl: string;
  category: string;
  amount: number;
  measuredBy: string;
  unitPrice: number;
  actionDate: Date;
  supplierName: string;
  supplierPhone: string;
  Address: string;
  purchaseWithVat?: boolean;
  supplierTinNumber?: string;
  paidAmount: number;
  status: string;
  statusBy: string;
  HotelName: string;
}

export type TenantFeedbackMessageRow = {
  id: number;
  threadId: number;
  senderSide: "tenant" | "apex";
  tenantUserId: number | null;
  tenantUserName: string | null;
  tenantRole: string | null;
  apexMemberId: number | null;
  apexDisplayName: string | null;
  body: string;
  imageUrl: string | null;
  readByTenant: boolean;
  readByApex: boolean;
  createdAt: string;
};

export type TenantFeedbackInbox = {
  threadId: number;
  unreadFromApex: number;
  messages: TenantFeedbackMessageRow[];
};

export interface CostControllerProfileRow {
  id: number;
  displayName: string;
  HotelName: string;
  createdAt: string;
}

export interface KitchenBarBeginningRow {
  id: number;
  HotelName: string;
  station: string;
  itemName: string;
  amount: number;
  measuredBy: string;
  monthPeriod: string;
  calendarDate: string;
  stockOutDay: number;
  managementTakenDay: number;
  /** Units taken from station stock for invitations (same ONHAND treatment as management). */
  invitationTakenDay?: number;
  /** Explicit sales for the day. Null/undefined = legacy derive from beginning − prior on hand. */
  salesDay?: number | null;
  /** NEUTRAL | SHORTAGE | OVERAGE — physical cross-check vs calculated on-hand. */
  countVariance?: string;
  countVarianceAmount?: number;
  /** When station is ROOM: KITCHEN or BAR source for reallocated sales. */
  roomSourceStation?: string;
  closingOnHand: number;
  notes: string;
  createdAt: string;
}

export interface KitchenBarMonthlySnapshotRow {
  id: number;
  HotelName: string;
  station: string;
  itemName: string;
  monthPeriod: string;
  periodFrom: string;
  periodTo: string;
  totalImpliedSales: number;
  lastDayClosingOnHand: number;
  /** Sum of info-only shortage variance amounts in the range. */
  totalShortage?: number;
  /** Sum of info-only overage variance amounts in the range. */
  totalOverage?: number;
  syncedAt: string;
}

export interface HotelCorporateCreditTierRow {
  id: number;
  HotelName: string;
  name: string;
  creditCeiling: number;
  timeInterval: number;
  timeFrame: string;
  sortOrder: number;
  createdAt: string;
}

export interface HotelCreditCompanyRow {
  id: number;
  HotelName: string;
  companyName: string;
  companyTinNumber?: string;
  contactName: string;
  phoneNumber: string;
  email: string;
  payTiming?: string;
  approvalStatus?: string;
  managerActorName?: string | null;
  managerAuthorizedAt?: string | null;
  rejectionReason?: string | null;
  creditLevel: string;
  creditLimit: number;
  timeInterval: number;
  timeFrame: string;
  hotelCorporateCreditTierId?: number | null;
  allowedMenuJson: string;
  dealNotes: string;
  imageUrl: string;
  paidAmount?: number;
  createdAt: string;
}

export interface HotelCreditPartyRow {
  id: number;
  HotelName: string;
  companyId: number;
  displayName: string;
  phoneNumber: string;
  sex: string;
  notes: string;
  createdAt: string;
}

export interface HotelCreditConsumptionRow {
  id: number;
  HotelName: string;
  companyId: number;
  partyId: number;
  linesJson: string;
  totalAmount: number;
  occurredAt: string;
  recordedBy: string;
}


export type HotelMutationToastOptions = {
  /** When true, skip success toasts (used by batch / sequential fallbacks). */
  suppressSuccessToast?: boolean;
  /** When the server omits `ccActorName`, stamp the selected cost controller display name (client). */
  fallbackCcDisplayName?: string;
  /** When the server omits `financeActorName`, stamp the rejecting finance user (client). */
  fallbackFinanceActorName?: string;
};
