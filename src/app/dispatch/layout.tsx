import { AppShell } from '@/components/layout/app-shell';
export default function DispatchLayout({ children }: { children: React.ReactNode }) {
  return <AppShell allowedRoles={['DISPATCHER', 'ADMIN']}>{children}</AppShell>;
}
