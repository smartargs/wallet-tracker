import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { TopBar } from '@/app/TopBar';
import { Toast } from '@/ui/atoms';
import { useToast } from '@/ui/useToast';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { RouteFallback } from '@/app/RouteFallback';
import { usePrefs } from '@/lib/prefs';

export type LayoutContext = { showToast: (text: string, ms?: number) => void };

export function AppLayout() {
  usePrefs();
  const [toast, showToast] = useToast();

  return (
    <div className="app" style={{ minHeight: '100vh' }}>
      <TopBar />
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Outlet context={{ showToast } satisfies LayoutContext} />
        </Suspense>
      </ErrorBoundary>
      <Toast message={toast} />
    </div>
  );
}
