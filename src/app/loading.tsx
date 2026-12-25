import { PageSkeleton } from '@/components/ui/states';

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <PageSkeleton />
    </div>
  );
}
