import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { ProtectedRoute } from "./ProtectedRoute";
import { LegacyRoutesGate } from "@/features/scheduling/components/LegacyRoutesGate";
import { PublicRoute } from "./PublicRoute";
import { ScrollToTop } from "@/shared/components/layout/ScrollToTop";
import { ErrorBoundary } from "@/shared/components/common/ErrorBoundary";

// ─── Loading fallback ────────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ─── Lazy pages (added progressively per feature phase) ─────────────────────
// Phase 3 — Auth ✅
const AuthPage = lazy(() => import("@/features/auth/pages/AuthPage"));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("@/features/auth/pages/VerifyEmailPage"));

// Phase 4 — Dashboard ✅
const DashboardPage = lazy(() => import("@/features/dashboard/pages/DashboardPage"));

// Phase 5 — CRM ✅ (now split into Leads / Clients / Tasks)
const ClientsPage = lazy(() => import("@/features/crm/clients/pages/ClientsPage").then((m) => ({ default: m.ClientsPage })));
const TasksPage   = lazy(() => import("@/features/tasks/pages/TasksPage").then((m) => ({ default: m.TasksPage })));
const ClientWalletPage = lazy(() => import("@/features/crm/clients/pages/ClientWalletPage").then((m) => ({ default: m.ClientWalletPage })));
const NotificationsPage = lazy(() => import("@/features/notifications/pages/NotificationsPage"));

// Jobs ✅
const JobsPage      = lazy(() => import("@/features/jobs/pages/JobsPage").then((m) => ({ default: m.JobsPage })));
const JobDetailPage = lazy(() => import("@/features/jobs/pages/JobDetailPage").then((m) => ({ default: m.JobDetailPage })));

// Phase 6 — Requests (renamed from Booking) ✅
const RequestsPage        = lazy(() => import("@/features/requests/pages/RequestsPage").then((m) => ({ default: m.RequestsPage })));
const AddRequestPage      = lazy(() => import("@/features/requests/pages/AddRequestPage").then((m) => ({ default: m.AddRequestPage })));
const EditRequestFormPage = lazy(() => import("@/features/requests/pages/EditRequestFormPage").then((m) => ({ default: m.EditRequestFormPage })));
const PublicBookingFormPage  = lazy(() => import("@/features/booking/pages/PublicBookingFormPage").then((m) => ({ default: m.PublicBookingFormPage })));

// Phase 7 — Estimates ✅
const EstimatesPage                = lazy(() => import("@/features/estimates/pages/EstimatesPage").then((m) => ({ default: m.EstimatesPage })));
const CreateResidentialEstimatePage = lazy(() => import("@/features/estimates/pages/CreateResidentialEstimatePage").then((m) => ({ default: m.CreateResidentialEstimatePage })));
const CreateCommercialEstimatePage  = lazy(() => import("@/features/estimates/pages/CreateCommercialEstimatePage").then((m) => ({ default: m.CreateCommercialEstimatePage })));
const PublicEstimateViewPage        = lazy(() => import("@/features/estimates/pages/PublicEstimateViewPage").then((m) => ({ default: m.PublicEstimateViewPage })));
const PublicQuickQuoteViewPage      = lazy(() => import("@/features/estimates/pages/PublicQuickQuoteViewPage").then((m) => ({ default: m.PublicQuickQuoteViewPage })));
const PublicQuickQuoteByIdPage      = lazy(() => import("@/features/estimates/pages/PublicQuickQuoteViewPage").then((m) => ({ default: m.PublicQuickQuoteByIdPage })));
const EstimateSheetPreviewPage      = lazy(() => import("@/features/estimates/pages/EstimateSheetPreviewPage").then((m) => ({ default: m.EstimateSheetPreviewPage })));

// Phase 8 — Invoices ✅
const InvoicesPage             = lazy(() => import("@/features/invoices/pages/InvoicesPage").then((m) => ({ default: m.InvoicesPage })));
const CreateInvoicePage        = lazy(() => import("@/features/invoices/pages/CreateInvoicePage").then((m) => ({ default: m.CreateInvoicePage })));
const InvoicePreviewPage       = lazy(() => import("@/features/invoices/pages/InvoicePreviewPage").then((m) => ({ default: m.InvoicePreviewPage })));
const PublicInvoicePaymentPage = lazy(() => import("@/features/invoices/pages/PublicInvoicePaymentPage").then((m) => ({ default: m.PublicInvoicePaymentPage })));
const StripeReturnPage         = lazy(() => import("@/features/invoices/pages/StripeReturnPage").then((m) => ({ default: m.StripeReturnPage })));

// Phase 9 — Scheduling ✅
const RoutesPage          = lazy(() => import("@/features/scheduling/pages/RoutesPage").then((m) => ({ default: m.RoutesPage })));
const SchedulePage        = lazy(() => import("@/features/scheduling/pages/SchedulePage").then((m) => ({ default: m.SchedulePage })));
const AddAppointmentPage  = lazy(() => import("@/features/scheduling/pages/AddAppointmentPage").then((m) => ({ default: m.AddAppointmentPage })));
const SmartMapPage        = lazy(() => import("@/features/scheduling/pages/SmartMapPage").then((m) => ({ default: m.SmartMapPage })));

// Phase 10 — Employees ✅
const EmployeesPage = lazy(() => import("@/features/employees/pages/EmployeesPage").then((m) => ({ default: m.EmployeesPage })));

// Phase 11 — Walkthroughs ✅
const WalkthroughsPage                = lazy(() => import("@/features/walkthroughs/pages/WalkthroughsPage").then((m) => ({ default: m.WalkthroughsPage })));
const AddWalkthroughPage              = lazy(() => import("@/features/walkthroughs/pages/AddWalkthroughPage").then((m) => ({ default: m.AddWalkthroughPage })));
const ResidentialWalkthroughFormPage  = lazy(() => import("@/features/walkthroughs/pages/ResidentialWalkthroughFormPage").then((m) => ({ default: m.ResidentialWalkthroughFormPage })));
const CommercialWalkthroughFormPage   = lazy(() => import("@/features/walkthroughs/pages/CommercialWalkthroughFormPage").then((m) => ({ default: m.CommercialWalkthroughFormPage })));

// Phase 19 — Time Clock ✅
const TimeClockPage = lazy(() =>
  import("@/features/time-clock/pages/TimeClockPage").then((m) => ({ default: m.TimeClockPage }))
);

// Phase 14 — Contracts ✅ (CON-1 skeleton)
const ContractsPage        = lazy(() => import("@/features/contracts/pages/ContractsPage").then((m) => ({ default: m.ContractsPage })));
const CreateContractPage   = lazy(() => import("@/features/contracts/pages/CreateContractStep1Page").then((m) => ({ default: m.CreateContractStep1Page })));
const PublicContractPage   = lazy(() => import("@/features/contracts/pages/PublicContractPage").then((m) => ({ default: m.PublicContractPage })));

// Phase 13 — Subscriptions ✅ (web billing pending RC Web Billing configuration)
const SubscriptionPlansPage = lazy(() =>
  import("@/features/subscriptions/pages/SubscriptionPlansPage").then((m) => ({ default: m.SubscriptionPlansPage }))
);

// Phase 12 — Settings ✅
const ProfilePage         = lazy(() => import("@/features/settings/pages/ProfilePage").then((m) => ({ default: m.ProfilePage })));
const EditProfilePage     = lazy(() => import("@/features/settings/pages/EditProfilePage").then((m) => ({ default: m.EditProfilePage })));
const EditCompanyInfoPage = lazy(() => import("@/features/settings/pages/EditCompanyInfoPage").then((m) => ({ default: m.EditCompanyInfoPage })));
const SecurityPage        = lazy(() => import("@/features/settings/pages/SecurityPage").then((m) => ({ default: m.SecurityPage })));
const ContactCardPage     = lazy(() => import("@/features/settings/pages/ContactCardPage").then((m) => ({ default: m.ContactCardPage })));
const PrivacyPage         = lazy(() => import("@/features/settings/pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage })));

/**
 * Central route definition for Thunder Dashboard.
 * All page components are lazy-loaded for code splitting.
 * Routes are uncommented progressively as each feature phase is completed.
 */
export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          {/* Root redirect → auth */}
          <Route path="/" element={<Navigate to="/auth" replace />} />

          {/* ── Public routes ─────────────────────────────────────────── */}
          {/* Phase 3 ✅ */}
          <Route path="/auth" element={<PublicRoute><AuthPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
          <Route path="/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
          <Route path="/verify-email" element={<PublicRoute><VerifyEmailPage /></PublicRoute>} />

          {/* ── Protected routes ──────────────────────────────────────── */}
          {/* Phase 4 ✅ */}
          <Route path="/home" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* Jobs ✅ */}
          <Route path="/jobs"     element={<ProtectedRoute requireFeature="jobs"><JobsPage /></ProtectedRoute>} />
          <Route path="/jobs/:id" element={<ProtectedRoute requireFeature="jobs"><JobDetailPage /></ProtectedRoute>} />

          {/* Phase 5 ✅ — CRM split into separate pages */}
          {/* CRM/Leads retired from the UI — both redirect to Clients (matches swift-slate). */}
          <Route path="/crm"     element={<Navigate to="/clients" replace />} />
          <Route path="/leads"   element={<Navigate to="/clients" replace />} />
          <Route path="/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
          <Route path="/tasks"   element={<ProtectedRoute requireFeature="crm"><TasksPage /></ProtectedRoute>} />
          <Route path="/client/wallet/:token" element={<ClientWalletPage />} />
          <Route path="/notifications" element={<ProtectedRoute requireSubscription={false}><NotificationsPage /></ProtectedRoute>} />

          {/* Phase 6 ✅ — Requests (renamed from Booking) */}
          <Route path="/requests"      element={<ProtectedRoute requireFeature="requests"><RequestsPage /></ProtectedRoute>} />
          <Route path="/requests/new"  element={<ProtectedRoute requireFeature="requests"><AddRequestPage /></ProtectedRoute>} />
          <Route path="/requests/edit" element={<ProtectedRoute requireFeature="requests"><EditRequestFormPage /></ProtectedRoute>} />
          {/* Legacy redirect for old /booking route */}
          <Route path="/booking"      element={<Navigate to="/requests" replace />} />
          <Route path="/booking/edit" element={<Navigate to="/requests/edit" replace />} />
          {/* Public — no auth, must be after protected routes to avoid conflict */}
          <Route path="/booking/:userId" element={<PublicBookingFormPage />} />

          {/* Phase 7 ✅ */}
          <Route path="/estimates" element={<ProtectedRoute requireFeature="estimates"><EstimatesPage /></ProtectedRoute>} />
          <Route path="/estimates/new/residential" element={<ProtectedRoute requireFeature="estimates"><CreateResidentialEstimatePage /></ProtectedRoute>} />
          <Route path="/estimates/new/commercial"  element={<ProtectedRoute requireFeature="estimates"><CreateCommercialEstimatePage /></ProtectedRoute>} />
          {/* Public — no auth required */}
          <Route path="/public/estimate/:token" element={<PublicEstimateViewPage />} />
          <Route path="/public/quick-quote/:token" element={<PublicQuickQuoteViewPage />} />
          {import.meta.env.DEV && (
            <Route path="/preview/estimate-sheet" element={<EstimateSheetPreviewPage />} />
          )}

          {/* Phase 8 ✅ */}
          <Route path="/invoices"              element={<ProtectedRoute requireFeature="invoices"><InvoicesPage /></ProtectedRoute>} />
          <Route path="/invoices/new"          element={<ProtectedRoute requireFeature="invoices"><CreateInvoicePage /></ProtectedRoute>} />
          <Route path="/invoices/:id/edit"     element={<ProtectedRoute requireFeature="invoices"><CreateInvoicePage /></ProtectedRoute>} />
          <Route path="/invoices/:id/preview"  element={<ProtectedRoute requireFeature="invoices"><InvoicePreviewPage /></ProtectedRoute>} />
          {/* Public — no auth required */}
          <Route path="/invoice/payment/:token" element={<PublicInvoicePaymentPage />} />
          <Route path="/stripe/return" element={<ProtectedRoute requireSubscription={false}><StripeReturnPage /></ProtectedRoute>} />

          {/* Phase 9 ✅ */}
          <Route path="/schedule"               element={<ProtectedRoute requireFeature="routes"><SchedulePage /></ProtectedRoute>} />
          <Route path="/create-route"           element={<ProtectedRoute requireFeature="routes"><LegacyRoutesGate><RoutesPage /></LegacyRoutesGate></ProtectedRoute>} />
          <Route path="/create-route/:id/edit"  element={<ProtectedRoute requireFeature="routes"><LegacyRoutesGate><AddAppointmentPage /></LegacyRoutesGate></ProtectedRoute>} />
          <Route path="/smart-map"              element={<ProtectedRoute requireFeature="smart_map"><SmartMapPage /></ProtectedRoute>} />

          {/* Phase 10 ✅ */}
          <Route path="/employees" element={<ProtectedRoute requireFeature="employee"><EmployeesPage /></ProtectedRoute>} />

          {/* Phase 11 ✅ */}
          <Route path="/walkthroughs"           element={<ProtectedRoute requireFeature="walkthrough"><WalkthroughsPage /></ProtectedRoute>} />
          <Route path="/walkthroughs/new"       element={<ProtectedRoute requireFeature="walkthrough"><AddWalkthroughPage /></ProtectedRoute>} />
          <Route path="/walkthroughs/:id/edit"  element={<ProtectedRoute requireFeature="walkthrough"><AddWalkthroughPage /></ProtectedRoute>} />
          {/* On-site assessment forms — authenticated */}
          <Route path="/walkthrough/residential/:id" element={<ProtectedRoute requireFeature="walkthrough"><ResidentialWalkthroughFormPage /></ProtectedRoute>} />
          <Route path="/walkthrough/commercial/:id"  element={<ProtectedRoute requireFeature="walkthrough"><CommercialWalkthroughFormPage /></ProtectedRoute>} />

          {/* Phase 19 ✅ */}
          <Route path="/time-clock" element={<ProtectedRoute requireFeature="time_clock"><TimeClockPage /></ProtectedRoute>} />

          {/* Phase 13 ✅ */}
          <Route path="/subscription-plans" element={<ProtectedRoute requireSubscription={false}><SubscriptionPlansPage /></ProtectedRoute>} />

          {/* Phase 14 ✅ — Contracts (basic trial + essential + professional) */}
          <Route path="/contracts"          element={<ProtectedRoute><ContractsPage /></ProtectedRoute>} />
          <Route path="/contracts/new"      element={<ProtectedRoute><CreateContractPage /></ProtectedRoute>} />
          <Route path="/contracts/:id/edit" element={<ProtectedRoute><CreateContractPage /></ProtectedRoute>} />
          {/* Legacy redirect */}
          <Route path="/contract"           element={<Navigate to="/contracts" replace />} />
          {/* Public — no auth required */}
          <Route path="/public/contract/:token" element={<PublicContractPage />} />

          {/* Phase 12 ✅ */}
          <Route path="/profile"            element={<ProtectedRoute requireSubscription={false}><ProfilePage /></ProtectedRoute>} />
          <Route path="/edit-profile"       element={<ProtectedRoute requireSubscription={false}><EditProfilePage /></ProtectedRoute>} />
          <Route path="/edit-company-info"  element={<ProtectedRoute requireSubscription={false}><EditCompanyInfoPage /></ProtectedRoute>} />
          <Route path="/edit-security"      element={<ProtectedRoute requireSubscription={false}><SecurityPage /></ProtectedRoute>} />
          {/* Public — no auth required */}
          <Route path="/privacy"             element={<PrivacyPage />} />
          <Route path="/contact-card/:userId" element={<ContactCardPage />} />
          {/* Staging View Quote links are https://staging.thunderpro.co/{quoteId} */}
          <Route path="/:token" element={<PublicQuickQuoteByIdPage />} />

          {/* ── 404 fallback ──────────────────────────────────────────── */}
          <Route
            path="*"
            element={
              <div className="flex flex-col items-center justify-center h-screen gap-4">
                <h1 className="text-4xl font-bold text-muted-foreground">404</h1>
                <p className="text-muted-foreground">Page not found</p>
              </div>
            }
          />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
