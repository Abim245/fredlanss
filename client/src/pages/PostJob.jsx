import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createJob } from "../api/jobs";
import { toKobo } from "../utils/money";

const CATEGORIES = ["Web Development", "Design", "Writing", "Marketing", "Other"];

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: CATEGORIES[0],
    skills: "",
    price: "",
    deadline: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (Number(form.price) <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await createJob({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        skillsRequired: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        price: toKobo(form.price),
        deadline: form.deadline,
      });
      navigate("/jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Could not post the job.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg bg-white p-6 rounded-lg shadow space-y-4"
    >
      <h1 className="text-2xl font-semibold">Post a job</h1>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}

      <input
        name="title"
        placeholder="Job title"
        value={form.title}
        onChange={handleChange}
        required
        className="w-full border rounded px-3 py-2"
      />

      <textarea
        name="description"
        placeholder="Describe the work"
        value={form.description}
        onChange={handleChange}
        required
        rows={5}
        className="w-full border rounded px-3 py-2"
      />

      <select
        name="category"
        value={form.category}
        onChange={handleChange}
        className="w-full border rounded px-3 py-2"
      >
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <input
        name="skills"
        placeholder="Skills needed, separated by commas (React, Tailwind)"
        value={form.skills}
        onChange={handleChange}
        className="w-full border rounded px-3 py-2"
      />

      <input
        name="price"
        type="number"
        min="1"
        step="0.01"
        placeholder="Fixed price (₦)"
        value={form.price}
        onChange={handleChange}
        required
        className="w-full border rounded px-3 py-2"
      />

      <label className="block text-sm text-gray-600">
        Deadline
        <input
          name="deadline"
          type="date"
          min={today}
          value={form.deadline}
          onChange={handleChange}
          required
          className="w-full border rounded px-3 py-2 mt-1"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 text-white rounded py-2 disabled:opacity-50"
      >
        {submitting ? "Posting..." : "Post job"}
      </button>
    </form>
  );
}