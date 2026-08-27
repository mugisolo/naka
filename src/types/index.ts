export type UserRole = 'CUSTOMER' | 'OWNER' | 'FINANCE' | 'PRODUCTION' | 'DELIVERY' | 'DISTRIBUTOR';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  addresses?: Address[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  location: string;
  division: string;
  isDefault: boolean;
  gpsCoordinates?: string;
  instructions?: string;
}

export type ProductCategory = 'PREMIUM_BRIQUETTES' | 'BIO_ECONOMY' | 'FUTURE_PRODUCT';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  weightKg: number;
  price: number; // in UGX
  comparePrice?: number;
  stockQuantity: number;
  lowStockLevel: number;
  images: string[];
  benefits: string[];
  burningTime: string;
  smokeLevel: string;
  isActive: boolean;
  isFeatured: boolean;
  category: ProductCategory;
  avgUnitCost?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RawMaterial {
  id: string;
  name: string;
  unit: string; // 'kg' | 'liters' | 'bags'
  quantityInStock: number;
  minStockLevel: number;
  costPerUnit: number; // in UGX
  totalCost: number;
  supplierId?: string;
  storageLocation: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPhone: string;
  contactEmail?: string;
  location: string;
  materialsSupplied: string[];
  totalPaid: number;
  outstandingBalance: number;
  createdAt: string;
}

export interface BatchMaterial {
  materialId: string;
  materialName: string;
  quantityUsed: number;
  unit: string;
  costAtTime: number;
}

export interface ProductionBatch {
  id: string;
  batchNumber: string;
  productionDate: string;
  productId: string;
  productName: string;
  materialsUsed: BatchMaterial[];
  totalQuantity: number; // total kg produced
  bagsProduced: number; // e.g. 50kg bags
  wasteQuantity: number;
  productionCost: number;
  laborCost: number;
  overheadCost: number;
  teamMembers: string[];
  machineUsed: string;
  notes?: string;
  createdAt: string;
}

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT' | 'DAMAGE' | 'PRODUCTION' | 'RETURN';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: MovementType;
  quantity: number;
  reason: string;
  referenceId?: string;
  createdBy: string;
  createdAt: string;
}

export interface RawMaterialMovement {
  id: string;
  materialId: string;
  materialName: string;
  type: MovementType;
  quantity: number;
  reason: string;
  referenceId?: string;
  createdBy: string;
  createdAt: string;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'PARTIAL';
export type PaymentMethod = 'MOBILE_MONEY_MTN' | 'MOBILE_MONEY_AIRTEL' | 'BANK_TRANSFER' | 'CASH_ON_DELIVERY' | 'CARD';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  weightKg: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  deliveryAddress: {
    name: string;
    phone: string;
    location: string;
    division?: string;
    instructions?: string;
    gpsCoordinates?: string;
  };
  preferredDate?: string;
  specialInstructions?: string;
  paymentRef?: string;
  assignedDriver?: string;
  driverPhone?: string;
  proofPhoto?: string;
  signature?: string;
  deliveryNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryStatus = 'ASSIGNED' | 'DISPATCHED' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';

export interface Delivery {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryPerson?: string;
  driverPhone?: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  gpsCoordinates?: string;
  proofPhoto?: string;
  signature?: string;
  status: DeliveryStatus;
  codAmount?: number;
  codCollected?: boolean;
}

export interface Distributor {
  id: string;
  name: string;
  phone: string;
  email?: string;
  location: string;
  gpsLat: number;
  gpsLng: number;
  stock: { [productId: string]: number };
  isActive: boolean;
  registrationFee: number;
  totalOrders: number;
  outstandingBalance: number;
  openingHours: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'RAW_MATERIALS'
  | 'PACKAGING'
  | 'TRANSPORT'
  | 'FUEL'
  | 'MACHINE_MAINTENANCE'
  | 'SALARIES'
  | 'RENT'
  | 'ELECTRICITY'
  | 'WATER'
  | 'MARKETING'
  | 'DELIVERY'
  | 'TAXES'
  | 'OTHER';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  receiptUrl?: string;
  receiptNumber?: string;
  enteredBy: string;
  createdAt: string;
}

export type TaxStatus = 'PENDING' | 'PAID' | 'OVERDUE';

export interface TaxRecord {
  id: string;
  period: string; // e.g. "Q1-2026", "FEB-2026"
  prnNumber?: string; // Uganda Revenue Authority PRN
  amount: number;
  paymentDate?: string;
  receiptUrl?: string;
  status: TaxStatus;
  notes?: string;
  createdAt: string;
}

export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'BULK_PRICE';

export interface Promotion {
  id: string;
  code: string;
  name: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minQuantity?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageLimit?: number;
  usageCount: number;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  productId: string;
  rating: number;
  comment: string;
  photos: string[];
  isApproved: boolean;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'EXPORT' | 'PAYMENT_CONFIRMED' | 'STOCK_ADJUST';
  entityType: string;
  entityId?: string;
  description: string;
  oldData?: any;
  newData?: any;
  ipAddress?: string;
  createdAt: string;
}

export type NotificationType =
  | 'ORDER_PLACED'
  | 'ORDER_CONFIRMED'
  | 'PAYMENT_RECEIVED'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'LOW_STOCK'
  | 'PROMOTION'
  | 'SYSTEM';

export interface Notification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  data?: any;
  createdAt: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaData?: {
    metaTitle?: string;
    metaDescription?: string;
    heroImage?: string;
  };
  updatedAt: string;
}

export type SchoolStatus = 'PROSPECT' | 'REGISTERED' | 'ACTIVE' | 'INACTIVE';

export interface School {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email?: string;
  location: string;
  studentCount: number;
  currentFuel: string;
  estimatedMonthlyConsumptionKg: number;
  gpsLat?: number;
  gpsLng?: number;
  status: SchoolStatus;
  requirements?: string;
  contractStartDate?: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  workerName: string;
  workerId: string;
  role: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  hoursWorked?: number;
  status: 'PRESENT' | 'LATE' | 'ABSENT' | 'ON_LEAVE';
  notes?: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type SchoolProspect = School;
export type WorkerAttendance = Attendance;

export interface BusinessState {
  products: Product[];
  rawMaterials: RawMaterial[];
  suppliers: Supplier[];
  productionBatches: ProductionBatch[];
  stockMovements: StockMovement[];
  rawMaterialMovements: RawMaterialMovement[];
  orders: Order[];
  deliveries: Delivery[];
  distributors: Distributor[];
  expenses: Expense[];
  taxRecords: TaxRecord[];
  promotions: Promotion[];
  reviews: Review[];
  auditLogs: AuditLog[];
  notifications: Notification[];
  contentPages: ContentPage[];
  schools: School[];
  attendance: Attendance[];
}
