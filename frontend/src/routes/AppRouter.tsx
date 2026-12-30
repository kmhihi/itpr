import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { isStaticDemoMode } from '../services/staticDemoAdapter';
import { AdminLayout } from '../layouts/AdminLayout';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { AboutPage } from '../pages/AboutPage';
import { AdminBookingsPage } from '../pages/AdminBookingsPage';
import { AdminCalendarPage } from '../pages/AdminCalendarPage';
import { AdminCustomersPage } from '../pages/AdminCustomersPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminPaymentsPage } from '../pages/AdminPaymentsPage';
import { AdminRoomsPage } from '../pages/AdminRoomsPage';
import { BookingCheckoutPage } from '../pages/BookingCheckoutPage';
import { BookingDetailPage } from '../pages/BookingDetailPage';
import { ContactPage } from '../pages/ContactPage';
import { CustomerDashboardPage } from '../pages/CustomerDashboardPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PaymentPage } from '../pages/PaymentPage';
import { PoliciesPage } from '../pages/PoliciesPage';
import { RegisterPage } from '../pages/RegisterPage';
import { RoomDetailPage } from '../pages/RoomDetailPage';
import { RoomsPage } from '../pages/RoomsPage';
import { VnpayReturnPage } from '../pages/VnpayReturnPage';
import { VnpaySandboxPage } from '../pages/VnpaySandboxPage';

export function AppRouter() {
  const Router = isStaticDemoMode ? HashRouter : BrowserRouter;

  return (
    <Router>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/:id" element={<RoomDetailPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/payment/vnpay-return" element={<VnpayReturnPage />} />
          <Route
            path="/payment/vnpay-sandbox"
            element={
              <ProtectedRoute>
                <VnpaySandboxPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payment/:code"
            element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/booking/checkout"
            element={
              <ProtectedRoute>
                <BookingCheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:code"
            element={
              <ProtectedRoute>
                <BookingDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/dashboard"
            element={
              <ProtectedRoute>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="calendar" element={<AdminCalendarPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="rooms" element={<AdminRoomsPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
