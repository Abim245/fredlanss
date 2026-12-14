import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {useAuth} from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";

const ROLES = [
  { value: "client", title: "I want to hire", hint: "Post jobs and pay through escrow" },
  { value: "freelancer", title: "I want to work", hint: "Bid on jobs and get paid securely" },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "client" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="It takes a minute. Choose how you'll use the platform.">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {ROLES.map((r) => {
            const selected = form.role === r.value;
            return (
              <button
                key={r.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setForm({ ...form, role: r.value })}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  selected
                    ? "border-brand-600 bg-brand-50 ring-2 ring-brand-600/20"
                    : "border-zinc-300 bg-white hover:border-zinc-400"
                }`}
              >
                <p className="text-sm font-semibold text-zinc-900">{r.title}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{r.hint}</p>
              </button>
            );
          })}
        </div>

        <Field label="Full name">
          <input name="name" value={form.name} onChange={handleChange} required autoComplete="name" className="input" />
        </Field>

        <Field label="Email">
          <input name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" className="input" />
        </Field>

        <Field label="Password" hint="At least 8 characters.">
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={8}
            autoComplete="new-password"
            className="input"
          />
        </Field>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-zinc-600">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-brand-700 underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}