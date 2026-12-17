import { useEffect, useState } from "react";
import { getUser, updateProfile } from "../api/users";
import { toKobo } from "../utils/money";
import {useAuth} from "../hooks/useAuth";
import Field from "../components/Field";

export default function Profile() {
  const { user } = useAuth();
  const myId = user.id ?? user._id;

  const [form, setForm] = useState({ bio: "", skills: "", min: "", max: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getUser(myId)
      .then((data) => {
        if (cancelled) return;
        setForm({
          bio: data.bio ?? "",
          skills: (data.skills ?? []).join(", "),
          
          min: data.bidRange?.min != null ? String(data.bidRange.min / 100) : "",
          max: data.bidRange?.max != null ? String(data.bidRange.max / 100) : "",
        });
      })
      .catch((err) => {
        if (!cancelled)
          setError(err.response?.data?.message || "Could not load your profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [myId]);

  function handleChange(e) {
    setSaved(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaved(false);

    const skills = [
      ...new Set(
        form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      ),
    ];
    const min = Number(form.min);
    const max = Number(form.max);

    if (skills.length === 0) {
      return setError("Add at least one skill, or you won't be matched to jobs.");
    }
    if (min <= 0) return setError("Your minimum must be greater than zero.");
    if (max < min) {
      return setError("Your maximum can't be lower than your minimum.");
    }

    setSaving(true);
    try {
      await updateProfile({
        bio: form.bio.trim(),
        skills,
        bidRange: { min: toKobo(min), max: toKobo(max) },
      });
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading your profile...</p>;

  return (
  <div className="mx-auto w-full max-w-2xl">
    <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Your profile</h1>
    <p className="mt-2 text-zinc-600">
      We use your skills and price range to decide which jobs to tell you about. Jobs outside
      your range won't reach you.
    </p>

    <form onSubmit={handleSubmit} className="card mt-8 space-y-6 p-5 sm:p-8">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="rounded-lg bg-brand-50 p-3 text-sm text-brand-800">
          Profile saved.
        </p>
      )}

      <Field label="About you" hint="Who you are and what you do best.">
        <textarea name="bio" value={form.bio} onChange={handleChange} rows={4} className="input" />
      </Field>

      <Field label="Skills" hint="Separate with commas. We compare these with each job's skills.">
        <input
          name="skills"
          value={form.skills}
          onChange={handleChange}
          placeholder="React, Tailwind, Node.js"
          className="input"
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Lowest job price you'll take (₦)">
          <input
            name="min"
            type="number"
            min="1"
            step="0.01"
            value={form.min}
            onChange={handleChange}
            required
            className="input"
          />
        </Field>
        <Field label="Highest job price you'll take (₦)">
          <input
            name="max"
            type="number"
            min="1"
            step="0.01"
            value={form.max}
            onChange={handleChange}
            required
            className="input"
          />
        </Field>
      </div>

      <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
        {saving ? "Saving..." : "Save profile"}
      </button>
    </form>
  </div>
);
}