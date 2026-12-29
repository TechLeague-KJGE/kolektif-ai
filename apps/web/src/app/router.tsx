import { createBrowserRouter, Link } from 'react-router-dom'
import { ShoppingDemoPage } from '@/features/shopping/pages/ShoppingDemoPage'
import { LandingPage } from '@/features/landing/pages/LandingPage'
import { HowItWorksPage } from '@/features/landing/pages/HowItWorksPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { PublicLayout } from '@/layouts/PublicLayout'
import { OwnerLayout } from '@/layouts/OwnerLayout'
// Pertahankan URL yang diuji oleh tests/browser.py milik tim.
export const router = createBrowserRouter([
  { path: '/', element: <ShoppingDemoPage /> },
  {
    element: <PublicLayout />,
    children: [
      { path: '/welcome', element: <LandingPage /> },
      { path: '/how-it-works', element: <HowItWorksPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/forgot-password',
    lazy: async () => ({
      Component: (await import('@/features/auth/pages/RecoveryPage')).RecoveryPage,
    }),
  },
  {
    path: '/demo',
    lazy: async () => ({ Component: (await import('@/features/landing/pages/DemoPage')).DemoPage }),
  },
  {
    path: '/onboarding',
    lazy: async () => ({
      Component: (await import('@/features/businesses/pages/OnboardingPage')).OnboardingPage,
    }),
  },
  {
    path: '/market-review',
    lazy: async () => ({
      Component: (await import('@/features/market-review/pages/MarketReviewPage')).MarketReviewPage,
    }),
  },
  {
    element: <OwnerLayout />,
    errorElement: (
      <main className="p-8">
        <h1 className="text-2xl">Halaman belum bisa dibuka</h1>
        <p className="my-4">
          Kembali ke galeri dan coba lagi. Jika sedang menyimpan, periksa catatan sebelumnya sebelum
          mengulang.
        </p>
        <Link to="/demo" className="font-bold text-link">
          Kembali ke galeri simulasi
        </Link>
      </main>
    ),
    children: [
      {
        path: '/dashboard',
        lazy: async () => ({
          Component: (await import('@/features/dashboard/pages/DashboardPage')).DashboardPage,
        }),
      },
      {
        path: '/businesses',
        lazy: async () => ({
          Component: (await import('@/features/businesses/pages/BusinessesPage')).BusinessesPage,
        }),
      },
      {
        path: '/prices',
        lazy: async () => ({
          Component: (await import('@/features/prices/pages/PricesPage')).PricesPage,
        }),
      },
      {
        path: '/kitchen',
        lazy: async () => ({
          Component: (await import('@/features/kitchen/inventory/pages/InventoryPage'))
            .InventoryPage,
        }),
      },
      {
        path: '/kitchen/recipes',
        lazy: async () => ({
          Component: (await import('@/features/kitchen/recipes/pages/RecipesPage')).RecipesPage,
        }),
      },
      {
        path: '/kitchen/usage',
        lazy: async () => ({
          Component: (await import('@/features/kitchen/inventory/pages/UsagePage')).UsagePage,
        }),
      },
      {
        path: '/kitchen/history',
        lazy: async () => ({
          Component: (await import('@/features/kitchen/inventory/pages/StockHistoryPage'))
            .StockHistoryPage,
        }),
      },
      {
        path: '/kitchen/orders',
        lazy: async () => ({
          Component: (await import('@/features/kitchen/orders/pages/OrdersPage')).OrdersPage,
        }),
      },
      {
        path: '/kitchen/suppliers',
        lazy: async () => ({
          Component: (await import('@/features/kitchen/suppliers/pages/SuppliersPage'))
            .SuppliersPage,
        }),
      },
      {
        path: '/ai-agent',
        lazy: async () => ({
          Component: (await import('@/features/ai-agent/pages/ChatPage')).ChatPage,
        }),
      },
      {
        path: '/ai-agent/recommendations',
        lazy: async () => ({
          Component: (await import('@/features/ai-agent/pages/RecommendationsPage'))
            .RecommendationsPage,
        }),
      },
      {
        path: '/ai-agent/activity',
        lazy: async () => ({
          Component: (await import('@/features/ai-agent/pages/AgentActivityPage'))
            .AgentActivityPage,
        }),
      },
      {
        path: '/ai-agent/runs/:runId',
        lazy: async () => ({
          Component: (await import('@/features/ai-agent/pages/AgentRunPage')).AgentRunPage,
        }),
      },
      {
        path: '/shopping',
        lazy: async () => ({
          Component: (await import('@/features/shopping/pages/PlansPage')).PlansPage,
        }),
      },
      {
        path: '/shopping/new',
        lazy: async () => ({
          Component: (await import('@/features/shopping/pages/ManualPlanPage')).ManualPlanPage,
        }),
      },
      {
        path: '/shopping/:planId',
        lazy: async () => ({
          Component: (await import('@/features/shopping/pages/PlanDetailPage')).PlanDetailPage,
        }),
      },
      {
        path: '/receiving',
        lazy: async () => ({
          Component: (await import('@/features/receiving/pages/ReceivingPage')).ReceivingPage,
        }),
      },
      {
        path: '/history',
        lazy: async () => ({
          Component: (await import('@/features/reports/pages/HistoryPage')).HistoryPage,
        }),
      },
      {
        path: '/reports',
        lazy: async () => ({
          Component: (await import('@/features/reports/pages/ReportsPage')).ReportsPage,
        }),
      },
      {
        path: '/settings',
        lazy: async () => ({
          Component: (await import('@/features/settings/pages/SettingsPage')).SettingsPage,
        }),
      },
      {
        path: '/notifications',
        lazy: async () => ({
          Component: (await import('@/features/notifications/pages/NotificationsPage'))
            .NotificationsPage,
        }),
      },
      {
        path: '/notifications/rules',
        lazy: async () => ({
          Component: (await import('@/features/notifications/pages/AlertRulesPage')).AlertRulesPage,
        }),
      },
      {
        path: '/preview-states',
        lazy: async () => ({
          Component: (await import('@/features/landing/pages/PreviewStatesPage')).PreviewStatesPage,
        }),
      },
    ],
  },
  {
    path: '*',
    element: (
      <main className="p-8">
        <h1>Halaman belum tersedia</h1>
        <Link className="underline" to="/">
          Kembali ke simulasi
        </Link>
      </main>
    ),
  },
])
