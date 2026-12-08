import { useState } from "react";
import {Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try{
            await login(email, password);
            navigate("/dashboard");
        } catch(err) {
            setError(
                err.response?.data?.message || 
                "Could not login. Check your details and try again."
            );
        } finally {
            setSubmitting(false);
        }
    }
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-6 rounded-lg shadow space-y-4">
                <h1 className="text-2xl font-semibold"> Log in </h1>
                {error && (
                    <p className="text-sm text-red-600 bg-red-50 p-2 rounded ">{error}</p>
                )}

                <input 
                type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full border rounded px-3 py-2"/>
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full border rounded px-3 py-2"/>
              
              <button type="submit" disabled={submitting} className="w-full bg-blue-600 text-white rounded py-2 disabled:opacity-50">
                {submitting ? "Logging in ...." : "Log in" }
              </button>
              <p className="text-sm text-gray-600">
                No account?{" "}
                <Link to="/register" className="text-blue-600 underline">
                  Register
                </Link>
              </p>
            </form>
        </div>
    );
}