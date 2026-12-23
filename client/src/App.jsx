import { Routes, Route, Navigate } from "react-router-dom";
import  Login  from "./pages/Login";
import Register from "./pages/Register";
import  Dashboard  from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import PostJob from "./pages/PostJob";
import Layout from "./components/Layout";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import JobDetail from "./pages/JobDetail";
import PaymentCallback from "./pages/PaymentCallback";
import Profile from "./pages/Profile";
import AdminDisputes from "./pages/AdminDisputes";
import Wallet from "./pages/Wallet";
import UserProfile from "./components/UserProfile";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/users/:id" element={<UserProfile />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route
          path="/jobs/new"
          element={
            <ProtectedRoute roles={["client"]}>
              <PostJob />
            </ProtectedRoute>
          }
        />

        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/payment/callback" element={<PaymentCallback />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute roles={["freelancer"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/disputes"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDisputes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wallet"
          element={
            <ProtectedRoute roles={["freelancer"]}>
              <Wallet />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
