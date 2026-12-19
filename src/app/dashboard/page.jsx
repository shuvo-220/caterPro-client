"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/axios";

import {
  LayoutDashboard,
  Package,
  CalendarDays,
  UserRound,
  LogOut,
  Menu,
  X,
  ClipboardList,
  Clock,
  CheckCircle2,
  PartyPopper,
  Wallet,
  ArrowUpRight,
} from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Confirmed: "bg-blue-50 text-blue-700",
    Preparation: "bg-purple-50 text-purple-700",
    "In Progress": "bg-indigo-50 text-indigo-700",
    Completed: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-red-50 text-red-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

export default function DashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");

  const user = session?.user;

  // Fetch Customer Bookings
  useEffect(() => {
    if (isPending || !session?.user) return;

    const fetchBookings = async () => {
      try {
        setBookingsLoading(true);
        setBookingError("");

        const response = await api.get("/bookings");

        setBookings(response.data.bookings || []);
      } catch (error) {
        console.error("Booking fetch error:", error);

        setBookingError(
          error.response?.data?.message ||
            "Unable to load your bookings. Please try again."
        );
      } finally {
        setBookingsLoading(false);
      }
    };

    fetchBookings();
  }, [isPending, session?.user?.id]);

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

  // Dashboard Statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending"
  ).length;

  const confirmedBookings = bookings.filter((booking) =>
    ["Confirmed", "Preparation", "In Progress"].includes(
      booking.bookingStatus
    )
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Completed"
  ).length;

  const totalPaid = bookings
    .filter((booking) => booking.paymentStatus === "Paid")
    .reduce((total, booking) => total + (booking.totalAmount || 0), 0);

  const recentBookings = [...bookings].slice(0, 5);

  const stats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
      description: "All your bookings",
    },
    {
      title: "Pending Requests",
      value: pendingBookings,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Waiting for approval",
    },
    {
      title: "Confirmed Bookings",
      value: confirmedBookings,
      icon: CheckCircle2,
      color: "bg-indigo-50 text-indigo-600",
      description: "Approved and ongoing",
    },
    {
      title: "Completed Events",
      value: completedBookings,
      icon: PartyPopper,
      color: "bg-emerald-50 text-emerald-600",
      description: "Successfully completed",
    },
  ];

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
    <div className="flex min-h-[80vh] bg-slate-50">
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
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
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
              {/* Welcome Banner */}
              <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 p-7 text-white sm:p-9">
                <div className="relative z-10">
                  <p className="text-sm font-bold uppercase tracking-widest text-blue-400">
                    Customer Dashboard
                  </p>

                  <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                    Welcome, {user.name || "Customer"}!
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-gray-300">
                    Manage your catering bookings, track your events and
                    explore premium catering packages.
                  </p>

                  <button
                    onClick={() =>
                      handleMenuClick("Explore Catering Packages")
                    }
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                  >
                    Explore Packages
                    <ArrowUpRight size={17} />
                  </button>
                </div>

                <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
                <div className="absolute -bottom-28 right-28 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl" />
              </div>

              {/* Statistics */}
              <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`rounded-xl p-3 ${stat.color}`}
                        >
                          <Icon size={22} />
                        </div>

                        <span className="text-xs font-medium text-slate-400">
                          Overview
                        </span>
                      </div>

                      <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                        {bookingsLoading ? "..." : stat.value}
                      </h3>

                      <p className="mt-1 text-sm font-bold text-slate-700">
                        {stat.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Total Amount Paid */}
              <div className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-6 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                    <Wallet size={19} />
                    Total Amount Paid
                  </div>

                  <h3 className="mt-3 text-3xl font-extrabold text-slate-900">
                    {bookingsLoading ? "Loading..." : formatCurrency(totalPaid)}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Total payment for your paid bookings
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                  <Wallet size={28} />
                </div>
              </div>

              {/* Recent Bookings */}
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Recent Bookings
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your latest catering booking requests
                    </p>
                  </div>

                  <button
                    onClick={() => handleMenuClick("My Bookings")}
                    className="text-sm font-bold text-blue-600 hover:text-blue-700"
                  >
                    View All
                  </button>
                </div>

                {bookingsLoading ? (
                  <div className="flex justify-center py-16">
                    <span className="loading loading-spinner loading-lg text-blue-600" />
                  </div>
                ) : bookingError ? (
                  <div className="p-8 text-center text-sm text-red-600">
                    {bookingError}
                  </div>
                ) : recentBookings.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <CalendarDays
                      size={42}
                      className="mx-auto text-slate-300"
                    />
                    <h4 className="mt-4 font-bold text-slate-800">
                      No Bookings Yet
                    </h4>
                    <p className="mt-2 text-sm text-slate-500">
                      You have not made any catering bookings yet.
                    </p>

                    <button
                      onClick={() =>
                        handleMenuClick("Explore Catering Packages")
                      }
                      className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      Explore Packages
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-6 py-4 font-bold">Package</th>
                          <th className="px-6 py-4 font-bold">Event Date</th>
                          <th className="px-6 py-4 font-bold">Guests</th>
                          <th className="px-6 py-4 font-bold">Amount</th>
                          <th className="px-6 py-4 font-bold">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {recentBookings.map((booking) => (
                          <tr
                            key={booking._id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-6 py-4">
                              <p className="font-bold text-slate-800">
                                {booking.packageName ||
                                  booking.packageId?.name ||
                                  "Catering Package"}
                              </p>
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {formatDate(booking.eventDate)}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {booking.guestCount}
                            </td>

                            <td className="px-6 py-4 text-sm font-bold text-slate-800">
                              {formatCurrency(booking.totalAmount)}
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                                  booking.bookingStatus
                                )}`}
                              >
                                {booking.bookingStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Quick Access */}
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
