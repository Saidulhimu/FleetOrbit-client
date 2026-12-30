import {
  AlertTriangle,
  BarChart3,
  Bell,
  CalendarClock,
  CreditCard,
  FileCheck2,
  FileText,
  Gauge,
  HelpCircle,
  History,
  Kanban,
  KeyRound,
  LayoutDashboard,
  MapPin,
  Package,
  Receipt,
  Route,
  Settings,
  Shield,
  Tag,
  Truck,
  User,
  UserPlus,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/types/domain';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  heading: string;
  items: NavItem[];
}

export const ROLE_NAVIGATION_GROUPS: Record<Role, NavGroup[]> = {
  ADMIN: [
    {
      heading: 'Overview',
      items: [{ label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard }],
    },
    {
      heading: 'Operations',
      items: [
        { label: 'Shipments', href: '/admin/shipments', icon: Package },
        { label: 'Trips', href: '/admin/trips', icon: Route },
        { label: 'Vehicles', href: '/admin/vehicles', icon: Truck },
        { label: 'Drivers', href: '/admin/drivers', icon: Users },
        { label: 'Maintenance', href: '/admin/maintenance', icon: Wrench },
      ],
    },
    {
      heading: 'Finance',
      items: [
        { label: 'Pricing', href: '/admin/pricing', icon: Tag },
        { label: 'Payments', href: '/admin/payments', icon: CreditCard },
        { label: 'Refunds', href: '/admin/refunds', icon: Receipt },
        { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
      ],
    },
    {
      heading: 'Team & Security',
      items: [
        { label: 'Users', href: '/admin/users', icon: Users },
        { label: 'Invitations', href: '/admin/staff-invitations', icon: UserPlus },
        { label: 'Roles & Permissions', href: '/admin/roles-permissions', icon: Shield },
        { label: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
      ],
    },
    {
      heading: 'Account',
      items: [
        { label: 'Settings', href: '/admin/settings', icon: Settings },
        { label: 'Profile', href: '/admin/profile', icon: User },
      ],
    },
  ],
  DISPATCHER: [
    {
      heading: 'Operations',
      items: [
        { label: 'Dashboard', href: '/dispatch/dashboard', icon: LayoutDashboard },
        { label: 'Dispatch Board', href: '/dispatch/dispatch-board', icon: Kanban },
        { label: 'Live Map', href: '/dispatch/live-map', icon: MapPin },
      ],
    },
    {
      heading: 'Records',
      items: [
        { label: 'Shipments', href: '/dispatch/shipments', icon: Package },
        { label: 'Trips', href: '/dispatch/trips', icon: Route },
        { label: 'Exceptions', href: '/dispatch/exceptions', icon: AlertTriangle },
      ],
    },
    {
      heading: 'Account',
      items: [{ label: 'Profile', href: '/dispatch/profile', icon: User }],
    },
  ],
  FLEET_MANAGER: [
    {
      heading: 'Overview',
      items: [{ label: 'Dashboard', href: '/fleet/dashboard', icon: LayoutDashboard }],
    },
    {
      heading: 'Assets & Compliance',
      items: [
        { label: 'Vehicles', href: '/fleet/vehicles', icon: Truck },
        { label: 'Driver Licences', href: '/fleet/drivers', icon: Users },
        { label: 'Maintenance', href: '/fleet/maintenance', icon: Wrench },
        { label: 'Documents', href: '/fleet/documents', icon: FileCheck2 },
      ],
    },
    {
      heading: 'Insights',
      items: [{ label: 'Reports', href: '/fleet/reports', icon: BarChart3 }],
    },
    {
      heading: 'Account',
      items: [{ label: 'Profile', href: '/fleet/profile', icon: User }],
    },
  ],
  DRIVER: [
    {
      heading: 'Workday',
      items: [
        { label: 'Dashboard', href: '/driver/dashboard', icon: LayoutDashboard },
        { label: 'Today', href: '/driver/today', icon: CalendarClock },
        { label: 'Active Trip', href: '/driver/active-trip', icon: Gauge },
      ],
    },
    {
      heading: 'Deliveries',
      items: [
        { label: 'Trips', href: '/driver/trips', icon: Route },
        { label: 'Delivery Proof', href: '/driver/delivery-proof', icon: KeyRound },
        { label: 'Report Issue', href: '/driver/report-issue', icon: AlertTriangle },
        { label: 'History', href: '/driver/history', icon: History },
      ],
    },
    {
      heading: 'Account',
      items: [
        { label: 'Notifications', href: '/driver/notifications', icon: Bell },
        { label: 'Profile', href: '/driver/profile', icon: User },
      ],
    },
  ],
  CUSTOMER: [
    {
      heading: 'Shipping',
      items: [
        { label: 'Dashboard', href: '/customer/dashboard', icon: LayoutDashboard },
        { label: 'Book Shipment', href: '/customer/book-shipment', icon: Package },
        { label: 'My Shipments', href: '/customer/shipments', icon: Route },
      ],
    },
    {
      heading: 'Billing',
      items: [
        { label: 'Payments', href: '/customer/payments', icon: CreditCard },
        { label: 'Invoices', href: '/customer/invoices', icon: Receipt },
      ],
    },
    {
      heading: 'Help',
      items: [
        { label: 'Support', href: '/customer/support', icon: HelpCircle },
        { label: 'Profile', href: '/customer/profile', icon: User },
      ],
    },
  ],
};

export const ROLE_NAVIGATION: Record<Role, NavItem[]> = {
  ADMIN: ROLE_NAVIGATION_GROUPS.ADMIN.flatMap((g) => g.items),
  DISPATCHER: ROLE_NAVIGATION_GROUPS.DISPATCHER.flatMap((g) => g.items),
  FLEET_MANAGER: ROLE_NAVIGATION_GROUPS.FLEET_MANAGER.flatMap((g) => g.items),
  DRIVER: ROLE_NAVIGATION_GROUPS.DRIVER.flatMap((g) => g.items),
  CUSTOMER: ROLE_NAVIGATION_GROUPS.CUSTOMER.flatMap((g) => g.items),
};
