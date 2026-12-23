import { useState } from "react";
import { NavLink } from "react-router-dom";
import {useAuth} from "../hooks/useAuth";
import NotificationBell from "./NotificationBell";
import Wordmark from "./Wordmark";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/dashboard", label: "Home" },
    { to: "/jobs", label: "Jobs" },
    ...(user.role === "client" ? [{ to: "/jobs/new", label: "Post a job" }] : []),
    ...(user.role === "freelancer" ? [{ to: "/profile", label: "My profile" }] : []),
    ...(user.role === "admin" ? [{ to: "/admin/disputes", label: "Disputes" }] : []),
    ...(user.role === "freelancer" ? [{ to: "/wallet", label: "Wallet" }] : []),
  ];

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const desktopLink = ({ isActive }) =>
    `flex h-16 items-center border-b-2 px-1 text-sm font-medium transition-colors ${
      isActive
        ? "border-brand-600 text-zinc-900"
        : "border-transparent text-zinc-500 hover:text-zinc-900"
    }`;

  const mobileLink = ({ isActive }) =>
    `block rounded-lg px-3 py-2.5 text-sm font-medium ${
      isActive ? "bg-brand-50 text-brand-800" : "text-zinc-700 hover:bg-zinc-100"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-4 sm:px-6">
        <Wordmark />

        <nav className="ml-2 hidden gap-6 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={desktopLink}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <NotificationBell />

          <div className="hidden items-center gap-2.5 pl-2 md:flex">
            <span className="grid size-8 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
              {initials}
            </span>
            <div className="hidden leading-tight lg:block">
              <p className="text-sm font-medium text-zinc-900">{user.name}</p>
              <p className="text-xs capitalize text-zinc-500">{user.role}</p>
            </div>
            <button onClick={logout} className="btn-ghost">
              Log out
            </button>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 hover:bg-zinc-100 md:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            <svg className="size-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {open ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-zinc-200 px-4 py-3 md:hidden">
          <nav className="space-y-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={mobileLink} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-3">
            <div className="leading-tight">
              <p className="text-sm font-medium text-zinc-900">{user.name}</p>
              <p className="text-xs capitalize text-zinc-500">{user.role}</p>
            </div>
            <button onClick={logout} className="btn-secondary">
              Log out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
