export type Role = 'ADMIN' | 'DISPATCHER' | 'FLEET_MANAGER' | 'DRIVER' | 'CUSTOMER';

export type LicenceClass = 'LIGHT' | 'MEDIUM' | 'HEAVY';
export type EmploymentStatus = 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED' | 'TERMINATED';
export type DutyState = 'ON_DUTY' | 'OFF_DUTY' | 'UNAVAILABLE';
export type VehicleType = 'VAN' | 'PICKUP' | 'TRUCK_SMALL' | 'TRUCK_MEDIUM' | 'TRUCK_HEAVY';
export type VehicleState = 'ACTIVE' | 'IN_MAINTENANCE' | 'RETIRED';
export type ServiceType = 'STANDARD' | 'EXPRESS';
export type PaymentMethod = 'ONLINE' | 'COD';

export type ShipmentStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED_ATTEMPT'
  | 'ON_HOLD'
  | 'CANCELLED'
  | 'RETURNED';

export type TripStatus =
  | 'DRAFT'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'UNPAID'
  | 'INITIATED'
  | 'PENDING_VERIFICATION'
  | 'PAID'
  | 'FAILED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'REFUND_FAILED'
  | 'COD_DUE'
  | 'COD_COLLECTED'
  | 'COD_SETTLED'
  | 'COD_CANCELLED';

export type MaintenanceState = 'REPORTED' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type MaintenanceType = 'ROUTINE' | 'REPAIR' | 'INSPECTION' | 'TYRE' | 'ENGINE' | 'ACCIDENT' | 'OTHER';
export type TrackingSource = 'GPS' | 'SIMULATED';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  isActive: boolean;
  mustChangePassword: boolean;
  driverProfileId: string | null;
  createdAt: string;
}

export interface LoadSummary {
  totalWeightG: number;
  totalVolumeMl: number;
  weightUtilizationPct: number;
  volumeUtilizationPct: number;
  overflowWeightG: number;
  overflowVolumeMl: number;
  fitsWeight: boolean;
  fitsVolume: boolean;
  fits: boolean;
}

export interface BlockReason {
  code: string;
  message: string;
}

export interface VehicleRecord {
  id: string;
  regNo: string;
  name: string;
  type: VehicleType;
  make: string;
  model: string;
  requiredLicence: LicenceClass;
  maxWeightG: number;
  maxVolumeMl: number;
  state: VehicleState;
  odometerKm: number;
  nextServiceOdoKm: number | null;
  nextServiceDate: string | null;
  registrationExpiry: string | null;
  insuranceExpiry: string | null;
  inspectionExpiry: string | null;
  activeTrip?: { id: string; code: string; status: TripStatus } | null;
  isAvailableForDispatch?: boolean;
  maintenanceDue?: boolean;
  createdAt: string;
}

export interface DriverRecord {
  id: string;
  userId: string;
  licenceNo: string;
  licenceClass: LicenceClass;
  licenceExpiry: string;
  employmentStatus: EmploymentStatus;
  dutyState: DutyState;
  emergencyContact: string | null;
  licenceExpired?: boolean;
  activeTrip?: { id: string; code: string; status: TripStatus } | null;
  user: { id: string; name: string; email: string; phone?: string | null; isActive: boolean };
}

export interface ShipmentRecord {
  id: string;
  trackingCode: string;
  customerId: string;
  serviceType: ServiceType;
  status: ShipmentStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  pickupAddress: string;
  pickupCity: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffCity: string;
  dropoffLat: number;
  dropoffLng: number;
  receiverName: string;
  receiverPhone: string;
  description: string;
  packageCount: number;
  weightG: number;
  volumeMl: number;
  pricePaisa: string;
  currency: string;
  estimatedDistM: number;
  billableWeightG: number;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: { id: string; name: string; email: string; phone?: string | null };
  statusEvents?: Array<{
    id: string;
    fromStatus: ShipmentStatus | null;
    toStatus: ShipmentStatus;
    reason: string | null;
    createdAt: string;
    actor?: { id: string; name: string; role: Role };
  }>;
  tripLinks?: Array<{
    trip: { id: string; code: string; status: TripStatus; vehicle?: { id: string; regNo: string; name: string } | null };
  }>;
  pod?: {
    id: string;
    receiverName: string | null;
    deliveredAt: string | null;
    otpVerifiedAt?: string | null;
    overrideReason: string | null;
  } | null;
}

export interface TripStopRecord {
  id: string;
  tripId: string;
  shipmentId: string;
  sequence: number;
  type: 'PICKUP' | 'DELIVERY';
  address: string;
  city: string;
  lat: number;
  lng: number;
  status: 'PENDING' | 'ARRIVED' | 'COMPLETED' | 'SKIPPED';
  arrivedAt: string | null;
  completedAt: string | null;
}

export interface TripRecord {
  id: string;
  code: string;
  dispatcherId: string;
  driverId: string | null;
  vehicleId: string | null;
  status: TripStatus;
  plannedStartAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  startOdoKm: number | null;
  endOdoKm: number | null;
  notes: string | null;
  createdAt: string;
  vehicle?: VehicleRecord | null;
  driver?: DriverRecord | null;
  shipments?: Array<{
    id: string;
    shipmentId: string;
    shipment: ShipmentRecord;
  }>;
  stops?: TripStopRecord[];
  loadSummary?: LoadSummary | null;
  _count?: { stops: number };
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: MaintenanceType;
  description: string;
  state: MaintenanceState;
  dueDate: string | null;
  dueOdometerKm: number | null;
  startedAt: string | null;
  completedAt: string | null;
  costPaisa: string;
  serviceProvider: string | null;
  notes: string | null;
  releasedAt: string | null;
  releaseNotes: string | null;
  createdAt: string;
  vehicle?: { id: string; regNo: string; name: string; state: VehicleState; odometerKm: number };
  reportedBy?: { id: string; name: string };
  releasedBy?: { id: string; name: string } | null;
}

export interface NotificationRecord {
  id: string;
  type: string;
  title: string;
  body: string;
  resourceType: string | null;
  resourceId: string | null;
  readAt: string | null;
  createdAt: string;
}

export function getRoleHomePath(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'DISPATCHER':
      return '/dispatch/dashboard';
    case 'FLEET_MANAGER':
      return '/fleet/dashboard';
    case 'DRIVER':
      return '/driver/dashboard';
    case 'CUSTOMER':
      return '/customer/dashboard';
  }
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  DISPATCHER: 'Dispatcher',
  FLEET_MANAGER: 'Fleet Manager',
  DRIVER: 'Driver',
  CUSTOMER: 'Customer',
};
