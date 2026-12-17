import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createJob } from "../api/jobs";
import { toKobo } from "../utils/money";
import Field from "../components/Field";

const CATEGORIES = [
  "Web Development",
  "Design",
  "Writing",
  "Marketing",
  "Other",
];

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
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
        Post a job
      </h1>
      <p className="mt-2 text-zinc-600">
        Describe the work and set a fixed price. Freelancers whose price range
        includes your budget will be notified.
      </p>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-6 p-5 sm:p-8">
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <Field label="Job title">
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            placeholder="e.g. Landing page for a bakery"
            className="input"
          />
        </Field>

        <Field
          label="What needs to be done?"
          hint="Be specific about what you expect to receive."
        >
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows={6}
            className="input"
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Category">
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Skills needed" hint="Separate with commas.">
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="React, Tailwind"
              className="input"
            />
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            label="Fixed price (₦)"
            hint="You pay this into escrow once a freelancer is selected."
          >
            <input
              name="price"
              type="number"
              min="1"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
              className="input"
            />
          </Field>

          <Field label="Deadline">
            <input
              name="deadline"
              type="date"
              min={today}
              value={form.deadline}
              onChange={handleChange}
              required
              className="input"
            />
          </Field>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full sm:w-auto"
        >
          {submitting ? "Posting..." : "Post job"}
        </button>
      </form>
    </div>
  );
}
