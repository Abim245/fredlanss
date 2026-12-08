import {useAuth} from "../hooks/useAuth";

export const Dashboard = ( ) => {
    const {user, logout } = useAuth();

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold">
                Welcome, {user.name}
            </h1>
            <p className="text-gray-600">
                Role: {user.role}
            </p>
            <button
            onClick={logout}
            className="mt-4 bg-gray-800 text-white rounded px-4 py-2">
                Log out
            </button>
        </div>
    );
}