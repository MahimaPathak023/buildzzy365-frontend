import { Routes, Route, Navigate } from "react-router";
import { HomePage } from "./features/home/HomePage";
import { ProductCatalogPage } from "./features/catalog/ProductCatalogPage";
import { ProductDetailPage } from "./features/catalog/ProductDetailPage";
import { CartPage } from "./features/cart/CartPage";
import { CheckoutPage } from "./features/checkout/CheckoutPage";
import { OrderTrackingPage } from "./features/checkout/OrderConfirmationPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { VerifyEmailPage } from "./features/auth/VerifyEmailPage";
import { CustomerDashboardPage } from "./features/auth/CustomerDashboardPage";
import { AccountUnavailablePage } from "./features/auth/AccountUnavailablePage";
import { SignedOutPage } from "./features/auth/SignedOutPage";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public Catalog & Shopping Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductCatalogPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/catalog" element={<Navigate to="/products" replace />} />

      {/* Public Customer Authentication Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/account-unavailable" element={<AccountUnavailablePage />} />
      <Route path="/signed-out" element={<SignedOutPage />} />

      {/* Protected Customer Routes */}
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <CustomerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Navigate to="/orders/latest" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders/:orderId"
        element={
          <ProtectedRoute>
            <OrderTrackingPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
