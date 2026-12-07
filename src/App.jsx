import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { AuthLayout, Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Public pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Protected pages
import Overview from "./pages/Overview";
import APIKeys from "./pages/APIKeys";
import Bulk from "./pages/Bulk";
import Logs from "./pages/Logs";
import Billing from "./pages/Billing";
import Docs from "./pages/Docs";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Public routes */}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>

        {/* Protected routes */}
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AuthLayout>
                  <Overview />
                </AuthLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/api-keys"
            element={
              <ProtectedRoute>
                <AuthLayout>
                  <APIKeys />
                </AuthLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bulk"
            element={
              <ProtectedRoute>
                <AuthLayout>
                  <Bulk />
                </AuthLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/logs"
            element={
              <ProtectedRoute>
                <AuthLayout>
                  <Logs />
                </AuthLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing"
            element={
              <ProtectedRoute>
                <AuthLayout>
                  <Billing />
                </AuthLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/docs"
            element={
              <ProtectedRoute>
                <AuthLayout>
                  <Docs />
                </AuthLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
