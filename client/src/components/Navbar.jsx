import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow">
      <div className="max-w-4xl mx-auto px-6 py-3 flex items-center gap-4">
        <Link to="/dashboard" className="font-semibold">
          Escrow Marketplace
        </Link>
        <Link to="/jobs" className="text-gray-600 hover:text-black">
          Jobs
        </Link>
        {user.role === "client" && (
          <Link to="/jobs/new" className="text-gray-600 hover:text-black">
            Post a Job
          </Link>
        )}
        {user.role === "freelancer" && (
          <Link to="/profile" className="text-gray-600 hover:text-black">
            My profile
          </Link>
        )}
        {user.role === "admin" && (
          <Link to="/admin/disputes" className="text-gray-600 hover:text-black">
            Disputes
          </Link>
        )}
        <div className="ml-auto flex items-center gap-3 text-sm">
          <NotificationBell />
          <span className="text-gray-600">
            {" "}
            {user.name} ({user.role})
          </span>
          <button
            onClick={logout}
            className="bg-gray-800 text-white rounded px-3 py-1"
          >
            {" "}
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}
