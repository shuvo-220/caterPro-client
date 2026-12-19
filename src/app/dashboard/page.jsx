
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  LayoutDashboard,
  Package,
  CalendarDays,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-blue-600" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Please Login First
        </h2>
        <button
          onClick={() => router.push("/login")}
          className="mt-5 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          Login
        </button>
      </div>
    );
  }

  const user = session.user;

  const menus = [
    { title: "Overview", icon: LayoutDashboard },
    { title: "Explore Catering Packages", icon: Package },
    { title: "My Bookings", icon: CalendarDays },
    { title: "Profile Management", icon: UserRound },
  ];

  const descriptions = {
    "Explore Catering Packages":
      "Explore available catering packages and submit your booking requests.",
    "My Bookings":
      "View your bookings, track event progress, and make payments after service completion.",
    "Profile Management":
      "View and update your personal profile information.",
  };

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  const handleMenuClick = (title) => {
    setActiveMenu(title);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-[80vh] bg-gray-100">
      {sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <h2 className="text-2xl font-extrabold">
            Cater<span className="text-blue-500">Pro</span>
          </h2>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close menu"
          >
            <X size={23} />
          </button>
        </div>

        <div className="border-b border-slate-800 px-6 py-5">
          <p className="font-bold">{user.name || "Customer"}</p>
          <p className="mt-1 text-xs text-blue-400">Customer</p>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          {menus.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={() => handleMenuClick(item.title)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeMenu === item.title
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.title}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                {activeMenu}
              </h1>
              <p className="hidden text-sm text-gray-500 sm:block">
                Customer Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2">
            <UserRound size={19} className="text-blue-600" />
            <span className="hidden text-sm font-semibold text-slate-700 sm:block">
              {user.name || "Customer"}
            </span>
          </div>
        </header>

        <section className="p-5 sm:p-8">
          {activeMenu === "Overview" ? (
            <>
              <div className="mb-8 rounded-2xl bg-slate-950 p-7 text-white sm:p-9">
                <p className="text-sm font-bold uppercase tracking-widest text-blue-400">
                  Customer Dashboard
                </p>

                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  Welcome, {user.name || "Customer"}!
                </h2>

                <p className="mt-3 text-gray-400">
                  Manage your catering bookings and account information from
                  here.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {menus
                  .filter((item) => item.title !== "Overview")
                  .map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.title}
                        onClick={() => handleMenuClick(item.title)}
                        className="rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                          <Icon size={25} />
                        </div>

                        <h3 className="font-bold text-slate-900">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                          {descriptions[item.title]}
                        </p>
                      </button>
                    );
                  })}
              </div>
            </>
          ) : (
            <div className="min-h-80 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-10">
              <h2 className="text-2xl font-extrabold text-slate-900">
                {activeMenu}
              </h2>

              <p className="mt-3 leading-7 text-gray-500">
                {descriptions[activeMenu]}
              </p>

              <div className="mt-8 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                This section will be connected with the backend API.
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
