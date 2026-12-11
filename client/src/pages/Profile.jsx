import { useEffect, useState } from "react";
import { getUser, updateProfile } from "../api/users";
import { toKobo } from "../utils/money";
import {useAuth} from "../hooks/useAuth";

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
    <form
      onSubmit={handleSubmit}
      className="max-w-lg bg-white p-6 rounded-lg shadow space-y-4"
    >
      <h1 className="text-2xl font-semibold">Your profile</h1>
      <p className="text-sm text-gray-600">
        We use your skills and price range to decide which jobs to tell you
        about. Jobs outside your range won't reach you.
      </p>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}
      {saved && (
        <p className="text-sm text-green-800 bg-green-50 p-2 rounded">
          Profile saved.
        </p>
      )}

      <textarea
        name="bio"
        placeholder="A short bio: who you are and what you do best"
        value={form.bio}
        onChange={handleChange}
        rows={4}
        className="w-full border rounded px-3 py-2"
      />

      <div>
        <input
          name="skills"
          placeholder="Skills, separated by commas (React, Tailwind, Node.js)"
          value={form.skills}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm text-gray-600">
          Minimum job price (₦)
          <input
            name="min"
            type="number"
            min="1"
            step="0.01"
            value={form.min}
            onChange={handleChange}
            required
            className="w-full border rounded px-3 py-2 mt-1"
          />
        </label>
        <label className="text-sm text-gray-600">
          Maximum job price (₦)
          <input
            name="max"
            type="number"
            min="1"
            step="0.01"
            value={form.max}
            onChange={handleChange}
            required
            className="w-full border rounded px-3 py-2 mt-1"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-blue-600 text-white rounded py-2 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}