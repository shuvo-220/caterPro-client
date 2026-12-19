
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  UtensilsCrossed,
  ChevronRight,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // Role Based Dashboard Route
  const getDashboardPath = () => {
    const role = user?.role?.toLowerCase();

    if (role === "admin") {
      return "/dashboard/admin";
    }

    if (role === "manager") {
      return "/dashboard/manager";
    }

    return "/dashboard/customer";
  };

  const dashboardPath = getDashboardPath();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Packages", href: "/packages" },
    { name: "Categories", href: "/categories" },
    { name: "About Us", href: "/about" },
  ];

  const initials = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 transition group-hover:rotate-[-5deg]">
            <UtensilsCrossed size={23} strokeWidth={2.2} />
          </div>

          <div>
            <h1 className="text-[23px] font-black tracking-tight text-slate-900">
              Cater<span className="text-blue-600">Pro</span>
            </h1>
            <p className="-mt-1 text-[9px] font-semibold uppercase tracking-[2px] text-slate-400">
              Premium Catering
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-full bg-slate-50 p-1.5 md:flex">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`rounded-full px-5 py-2.5 text-[13px] font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-blue-600"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Desktop Account */}
        <div className="hidden items-center gap-3 md:flex">
          {!isPending &&
            (user ? (
              <Link
                href={dashboardPath}
                className="group flex items-center gap-3 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-4 transition hover:border-blue-200 hover:bg-blue-50/50"
              >
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-md shadow-blue-600/20">
                  {initials}
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                </div>

                <div className="max-w-[125px]">
                  <p className="truncate text-sm font-bold text-slate-800 transition group-hover:text-blue-600">
                    {user.name || user.email}
                  </p>
                  <p className="text-[11px] font-medium capitalize text-slate-400">
                    {user.role || "customer"} Dashboard
                  </p>
                </div>

                <ChevronRight
                  size={16}
                  className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:text-blue-600"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-blue-600/30"
                >
                  Get Started
                </Link>
              </>
            ))}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-50 md:hidden"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-slate-100 bg-white px-5 pb-6 pt-4 shadow-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={closeMenu}
                  className={`rounded-xl px-4 py-3 text-sm font-bold transition ${
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="mt-3 border-t border-slate-100 pt-4">
              {!isPending &&
                (user ? (
                  <Link
                    href={dashboardPath}
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                      {initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {user.name || user.email}
                      </p>
                      <p className="text-xs font-medium capitalize text-blue-600">
                        {user.role || "customer"} Dashboard
                      </p>
                    </div>

                    <ChevronRight size={18} className="text-blue-600" />
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="rounded-xl border border-slate-200 py-3 text-center text-sm font-bold text-slate-700"
                    >
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={closeMenu}
                      className="rounded-xl bg-blue-600 py-3 text-center text-sm font-bold text-white"
                    >
                      Get Started
                    </Link>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
