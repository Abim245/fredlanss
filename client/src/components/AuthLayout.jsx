import Wordmark from "./Wordmark";

const STEPS = [
  "The client pays the full price into escrow. The money is held, not spent.",
  "20% is released to the freelancer so they can start work.",
  "The other 80% is released when the client approves the work.",
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[5fr_6fr]">
      <aside className="hidden flex-col justify-between bg-brand-900 p-12 text-white lg:flex xl:p-16">
        <Wordmark light />

        <div className="max-w-md space-y-8">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Money moves in two steps, and both sides can see it.
          </h2>
          <ol className="space-y-5">
            {STEPS.map((text, i) => (
              <li key={text} className="flex gap-4">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-semibold">
                  {i + 1}
                </span>
                <p className="text-brand-100">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-sm text-brand-200">
          If you and the other person disagree, an admin reviews the case and decides.
        </p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Wordmark />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{title}</h1>
          <p className="mt-2 text-zinc-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}