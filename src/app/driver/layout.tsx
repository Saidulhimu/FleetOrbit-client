import { AppShell } from '@/components/layout/app-shell';
export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return <AppShell allowedRoles={['DRIVER', 'ADMIN']}>{children}</AppShell>;
}
