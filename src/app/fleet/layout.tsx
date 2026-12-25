import { AppShell } from '@/components/layout/app-shell';
export default function FleetLayout({ children }: { children: React.ReactNode }) {
  return <AppShell allowedRoles={['FLEET_MANAGER', 'ADMIN']}>{children}</AppShell>;
}
