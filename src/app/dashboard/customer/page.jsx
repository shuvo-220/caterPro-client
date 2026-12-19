"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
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
  Search,
  Users,
  Tag,
  ArrowRight,
  PackageOpen,
  Eye,
  ChevronDown,
  ChevronUp,
  MapPin,
  CreditCard,
  XCircle,
  RefreshCw,
  ReceiptText,
  Save,
  Camera,
  Mail,
} from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatRole = (role) => {
  if (!role) return "Customer";
  return role.charAt(0).toUpperCase() + role.slice(1);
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

const getPaymentStyle = (status) => {
  if (status === "Paid") return "bg-emerald-50 text-emerald-700";
  if (status === "Pending") return "bg-amber-50 text-amber-700";

  return "bg-gray-100 text-gray-700";
};

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userRole = user?.role;

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");

  const [packages, setPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [packageError, setPackageError] = useState("");
  const [packageSearch, setPackageSearch] = useState("");

  const [expandedBooking, setExpandedBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  const [paymentHistory, setPaymentHistory] = useState([]);
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
  const [paymentHistoryError, setPaymentHistoryError] = useState("");

  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("All");

  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  // Role-based dashboard protection
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!userRole) return;

    if (userRole === "manager") {
      router.replace("/dashboard/manager");
      return;
    }

    if (userRole === "admin") {
      router.replace("/dashboard/admin");
      return;
    }
  }, [isPending, user?.id, userRole, router]);

  // Load profile information
  useEffect(() => {
    if (user && userRole === "customer") {
      setProfileName(user.name || "");
      setProfileImage(user.image || "");
    }
  }, [user?.id, user?.name, user?.image, userRole]);

  // Fetch customer bookings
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

  useEffect(() => {
    if (isPending || !user || userRole !== "customer") return;

    fetchBookings();
  }, [isPending, user?.id, userRole]);

  // Fetch customer payment history
  const fetchPaymentHistory = async () => {
    try {
      setPaymentHistoryLoading(true);
      setPaymentHistoryError("");

      const response = await api.get("/payments/history");
      setPaymentHistory(response.data.transactions || []);
    } catch (error) {
      console.error("Payment history fetch error:", error);
      setPaymentHistoryError(
        error.response?.data?.message ||
          "Unable to load payment history. Please try again."
      );
    } finally {
      setPaymentHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (isPending || !user || userRole !== "customer") return;
    if (activeMenu !== "Payment History") return;

    fetchPaymentHistory();
  }, [activeMenu, isPending, user?.id, userRole]);

  // Fetch available packages
  useEffect(() => {
    if (
      activeMenu !== "Explore Catering Packages" ||
      !user ||
      userRole !== "customer"
    ) {
      return;
    }

    const fetchPackages = async () => {
      try {
        setPackagesLoading(true);
        setPackageError("");

        const response = await api.get("/packages");

        const availablePackages = (response.data.packages || []).filter(
          (item) => item.isAvailable
        );

        setPackages(availablePackages);
      } catch (error) {
        console.error("Package loading error:", error);

        setPackageError(
          error.response?.data?.message || "Unable to load packages."
        );
      } finally {
        setPackagesLoading(false);
      }
    };

    fetchPackages();
  }, [activeMenu, user?.id, userRole]);

  // Cancel pending booking
  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);

      await api.patch(`/bookings/${bookingId}/cancel`);

      toast.success("Booking cancelled successfully.");

      setExpandedBooking(null);
      await fetchBookings();
    } catch (error) {
      console.error("Booking cancellation error:", error);

      toast.error(
        error.response?.data?.message || "Unable to cancel this booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Customer Stripe Payment
  const handlePayment = async (bookingId) => {
    try {
      setPayingId(bookingId);

      const response = await api.post(
        "/payments/create-checkout-session",
        { bookingId }
      );

      const checkoutUrl = response.data.checkoutUrl;

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        toast.error("Unable to start payment. Please try again.");
      }
    } catch (error) {
      console.error("Payment Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to start payment. Please try again."
      );
    } finally {
      setPayingId(null);
    }
  };

  // Update customer profile
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    if (!profileName.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    try {
      setProfileSaving(true);

      const response = await api.patch("/users/profile", {
        name: profileName.trim(),
        image: profileImage.trim(),
      });

      if (response.data.success) {
        toast.success("Profile updated successfully.");

        await authClient.updateUser({
          name: profileName.trim(),
          image: profileImage.trim() || null,
        });
      }
    } catch (error) {
      console.error("Profile update error:", error);

      toast.error(
        error.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setProfileSaving(false);
    }
  };

  // Wait for session and role verification
  if (isPending || (user && !userRole)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-blue-600" />
      </div>
    );
  }

  if (!user) {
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

  // Do not render customer dashboard for other roles
  if (userRole !== "customer") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-blue-600" />
      </div>
    );
  }

  const roleLabel = formatRole(userRole);

  const menus = [
    { title: "Overview", icon: LayoutDashboard },
    { title: "Explore Catering Packages", icon: Package },
    { title: "My Bookings", icon: CalendarDays },
    { title: "Payment History", icon: ReceiptText },
    { title: "Profile Management", icon: UserRound },
  ];

  const descriptions = {
    "Explore Catering Packages":
      "Explore available catering packages and submit your booking requests.",
    "My Bookings":
      "View your bookings, track event progress, and manage your booking requests.",
    "Payment History":
      "View your completed payments, transaction details, and payment dates.",
    "Profile Management":
      "View and update your personal profile information.",
  };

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
    .reduce(
      (total, booking) => total + Number(booking.totalAmount || 0),
      0
    );

  const recentBookings = [...bookings].slice(0, 5);

  const filteredPackages = packages.filter((item) =>
    item.name?.toLowerCase().includes(packageSearch.toLowerCase())
  );

  const filteredBookings = bookings.filter((booking) => {
    const packageName =
      booking.packageName || booking.packageId?.name || "Catering Package";

    const matchesSearch = packageName
      .toLowerCase()
      .includes(bookingSearch.toLowerCase());

    const matchesFilter =
      bookingFilter === "All" || booking.bookingStatus === bookingFilter;

    return matchesSearch && matchesFilter;
  });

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
    router.replace("/login");
    router.refresh();
  };

  const handleMenuClick = (title) => {
    setActiveMenu(title);
    setSidebarOpen(false);
  };

  const toggleBookingDetails = (bookingId) => {
    setExpandedBooking((current) =>
      current === bookingId ? null : bookingId
    );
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
            aria-label="Close sidebar"
          >
            <X size={23} />
          </button>
        </div>

        <div className="border-b border-slate-800 px-6 py-5">
          <p className="font-bold">{user.name || "Customer"}</p>
          <p className="mt-1 text-xs text-blue-400">{roleLabel}</p>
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
                {roleLabel} Dashboard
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
          {/* OVERVIEW */}
          {activeMenu === "Overview" && (
            <>
              <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 p-7 text-white sm:p-9">
                <div className="relative z-10">
                  <p className="text-sm font-bold uppercase tracking-widest text-blue-400">
                    {roleLabel} Dashboard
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
                        <div className={`rounded-xl p-3 ${stat.color}`}>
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
                    {bookingsLoading
                      ? "Loading..."
                      : formatCurrency(totalPaid)}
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
          )}

          {/* EXPLORE PACKAGES */}
          {activeMenu === "Explore Catering Packages" && (
            <div>
              <div className="mb-8">
                <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                  Discover Our Menu
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Explore Catering Packages
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Find the perfect catering package for your special event.
                </p>
              </div>

              <div className="mb-8">
                <div className="relative max-w-md">
                  <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={packageSearch}
                    onChange={(e) => setPackageSearch(e.target.value)}
                    placeholder="Search catering packages..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              {packagesLoading ? (
                <div className="flex min-h-64 items-center justify-center">
                  <span className="loading loading-spinner loading-lg text-blue-600" />
                </div>
              ) : packageError ? (
                <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                  <p className="font-semibold text-red-600">{packageError}</p>

                  <button
                    onClick={() => setActiveMenu("Overview")}
                    className="mt-4 text-sm font-bold text-blue-600"
                  >
                    Back to Overview
                  </button>
                </div>
              ) : filteredPackages.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
                  <PackageOpen
                    size={45}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-4 text-lg font-bold text-slate-800">
                    {packageSearch
                      ? "No Matching Packages"
                      : "No Packages Available"}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {packageSearch
                      ? "Try searching with a different package name."
                      : "There are currently no available catering packages."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredPackages.map((item) => (
                    <div
                      key={item._id}
                      className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div className="relative h-56 overflow-hidden bg-slate-100">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-300">
                            <PackageOpen size={48} />
                          </div>
                        )}

                        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm">
                          Available
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="text-xl font-bold text-slate-900">
                          {item.name}
                        </h3>

                        <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-slate-500">
                          {item.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-2">
                            <Users size={17} className="text-blue-600" />
                            {item.minGuests} - {item.maxGuests} Guests
                          </span>

                          <span className="flex items-center gap-2">
                            <Tag size={17} className="text-blue-600" />
                            Per Person
                          </span>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                          <div>
                            <p className="text-xs text-slate-400">
                              Starting from
                            </p>

                            <p className="text-xl font-extrabold text-blue-600">
                              {formatCurrency(item.pricePerPerson)}
                            </p>
                          </div>

                          <Link
                            href={`/packages/${item._id}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                          >
                            Details
                            <ArrowRight size={16} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MY BOOKINGS */}
          {activeMenu === "My Bookings" && (
            <div>
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                    Booking Management
                  </p>

                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    My Bookings
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    View your booking history and track your event progress.
                  </p>
                </div>

                <button
                  onClick={fetchBookings}
                  disabled={bookingsLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={bookingsLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Total Bookings</p>
                  <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                    {bookings.length}
                  </h3>
                </div>

                <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Pending</p>
                  <h3 className="mt-2 text-2xl font-extrabold text-amber-600">
                    {pendingBookings}
                  </h3>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Ongoing</p>
                  <h3 className="mt-2 text-2xl font-extrabold text-blue-600">
                    {confirmedBookings}
                  </h3>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                  <p className="text-sm text-slate-500">Completed</p>
                  <h3 className="mt-2 text-2xl font-extrabold text-emerald-600">
                    {completedBookings}
                  </h3>
                </div>
              </div>

              <div className="mb-6 flex flex-col gap-4 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search by package name..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <select
                  value={bookingFilter}
                  onChange={(e) => setBookingFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="All">All Bookings</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Preparation">Preparation</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {bookingsLoading ? (
                <div className="flex min-h-64 items-center justify-center rounded-2xl bg-white">
                  <span className="loading loading-spinner loading-lg text-blue-600" />
                </div>
              ) : bookingError ? (
                <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                  <XCircle size={40} className="mx-auto text-red-500" />
                  <p className="mt-3 font-semibold text-red-600">
                    {bookingError}
                  </p>
                  <button
                    onClick={fetchBookings}
                    className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
                  <CalendarDays
                    size={48}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-4 text-lg font-bold text-slate-800">
                    {bookings.length === 0
                      ? "No Bookings Yet"
                      : "No Matching Bookings"}
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    {bookings.length === 0
                      ? "You have not made any catering bookings yet. Explore our packages and make your first booking."
                      : "No bookings match your current search or filter."}
                  </p>

                  {bookings.length === 0 && (
                    <button
                      onClick={() =>
                        handleMenuClick("Explore Catering Packages")
                      }
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      Explore Packages
                      <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredBookings.map((booking) => {
                    const isExpanded = expandedBooking === booking._id;
                    const canCancel = booking.bookingStatus === "Pending";

                    const canPay =
                      booking.bookingStatus === "Completed" &&
                      booking.paymentStatus !== "Paid";

                    const packageName =
                      booking.packageName ||
                      booking.packageId?.name ||
                      "Catering Package";

                    return (
                      <div
                        key={booking._id}
                        className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                      >
                        <div className="p-5 sm:p-6">
                          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                            <div className="flex items-start gap-4">
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Package size={26} />
                              </div>

                              <div>
                                <h3 className="text-lg font-extrabold text-slate-900">
                                  {packageName}
                                </h3>

                                <p className="mt-1 text-xs text-slate-400">
                                  Booking ID: {booking._id}
                                </p>

                                <div className="mt-3 flex flex-wrap gap-2">
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                                      booking.bookingStatus
                                    )}`}
                                  >
                                    {booking.bookingStatus || "Unknown"}
                                  </span>

                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold ${getPaymentStyle(
                                      booking.paymentStatus
                                    )}`}
                                  >
                                    Payment: {booking.paymentStatus || "Unpaid"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:min-w-[390px]">
                              <div>
                                <p className="text-xs text-slate-400">
                                  Event Date
                                </p>
                                <p className="mt-1 text-sm font-bold text-slate-800">
                                  {formatDate(booking.eventDate)}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-slate-400">
                                  Guest Count
                                </p>
                                <p className="mt-1 text-sm font-bold text-slate-800">
                                  {booking.guestCount} Guests
                                </p>
                              </div>

                              <div>
                                <p className="text-xs text-slate-400">
                                  Total Amount
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-blue-600">
                                  {formatCurrency(booking.totalAmount)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                            <button
                              onClick={() =>
                                toggleBookingDetails(booking._id)
                              }
                              className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
                            >
                              <Eye size={17} />
                              {isExpanded ? "Hide Details" : "View Details"}
                              {isExpanded ? (
                                <ChevronUp size={17} />
                              ) : (
                                <ChevronDown size={17} />
                              )}
                            </button>

                            <div className="flex flex-wrap items-center gap-3">
                              {canPay && (
                                <button
                                  onClick={() => handlePayment(booking._id)}
                                  disabled={payingId === booking._id}
                                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {payingId === booking._id ? (
                                    <>
                                      <span className="loading loading-spinner loading-xs" />
                                      Redirecting...
                                    </>
                                  ) : (
                                    <>
                                      <CreditCard size={17} />
                                      Pay Now
                                    </>
                                  )}
                                </button>
                              )}

                              {canCancel && (
                                <button
                                  onClick={() =>
                                    handleCancelBooking(booking._id)
                                  }
                                  disabled={cancellingId === booking._id}
                                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {cancellingId === booking._id ? (
                                    <>
                                      <span className="loading loading-spinner loading-xs" />
                                      Cancelling...
                                    </>
                                  ) : (
                                    <>
                                      <XCircle size={17} />
                                      Cancel Booking
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-slate-100 bg-slate-50 p-5 sm:p-6">
                            <h4 className="mb-5 font-extrabold text-slate-900">
                              Booking Details
                            </h4>

                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                              <div className="rounded-xl bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                  <CalendarDays size={16} />
                                  Event Date
                                </div>
                                <p className="mt-2 font-bold text-slate-800">
                                  {formatDate(booking.eventDate)}
                                </p>
                              </div>

                              <div className="rounded-xl bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                  <Users size={16} />
                                  Guest Count
                                </div>
                                <p className="mt-2 font-bold text-slate-800">
                                  {booking.guestCount || 0} Guests
                                </p>
                              </div>

                              <div className="rounded-xl bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                  <Wallet size={16} />
                                  Total Amount
                                </div>
                                <p className="mt-2 font-bold text-blue-600">
                                  {formatCurrency(booking.totalAmount)}
                                </p>
                              </div>

                              <div className="rounded-xl bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                  <MapPin size={16} />
                                  Event Location
                                </div>
                                <p className="mt-2 font-bold text-slate-800">
                                  {booking.eventLocation ||
                                    booking.location ||
                                    "Not specified"}
                                </p>
                              </div>

                              <div className="rounded-xl bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                  <CreditCard size={16} />
                                  Payment Status
                                </div>
                                <p className="mt-2 font-bold text-slate-800">
                                  {booking.paymentStatus || "Unpaid"}
                                </p>
                              </div>

                              <div className="rounded-xl bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                  <ClipboardList size={16} />
                                  Booking Status
                                </div>
                                <p className="mt-2 font-bold text-slate-800">
                                  {booking.bookingStatus || "Unknown"}
                                </p>
                              </div>
                            </div>

                            {(booking.specialRequirements ||
                              booking.specialInstructions) && (
                              <div className="mt-5 rounded-xl bg-white p-4">
                                <p className="text-xs font-semibold text-slate-400">
                                  Special Requirements
                                </p>
                                <p className="mt-2 text-sm leading-6 text-slate-700">
                                  {booking.specialRequirements ||
                                    booking.specialInstructions}
                                </p>
                              </div>
                            )}

                            {canPay && (
                              <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                                <p className="text-sm font-semibold text-emerald-800">
                                  Your event has been completed. Please complete your payment.
                                </p>

                                <button
                                  onClick={() => handlePayment(booking._id)}
                                  disabled={payingId === booking._id}
                                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {payingId === booking._id ? (
                                    <>
                                      <span className="loading loading-spinner loading-xs" />
                                      Redirecting to Stripe...
                                    </>
                                  ) : (
                                    <>
                                      <CreditCard size={18} />
                                      Pay {formatCurrency(booking.totalAmount)}
                                    </>
                                  )}
                                </button>
                              </div>
                            )}

                            {booking.paymentStatus === "Paid" && (
                              <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                                <div className="flex items-center gap-2 font-bold text-emerald-700">
                                  <CheckCircle2 size={19} />
                                  Payment Completed
                                </div>
                                <p className="mt-1 text-sm text-emerald-700">
                                  Your payment has been successfully recorded.
                                </p>
                              </div>
                            )}

                            {canCancel && (
                              <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4">
                                <p className="text-sm text-amber-800">
                                  This booking is waiting for approval. You can
                                  cancel it while its status is Pending.
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PAYMENT HISTORY */}
          {activeMenu === "Payment History" && (
            <div>
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                    Transactions
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    Payment History
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Review payments made for your completed catering events.
                  </p>
                </div>

                <button
                  onClick={fetchPaymentHistory}
                  disabled={paymentHistoryLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={paymentHistoryLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {paymentHistoryLoading ? (
                <div className="flex min-h-64 items-center justify-center rounded-2xl bg-white">
                  <span className="loading loading-spinner loading-lg text-blue-600" />
                </div>
              ) : paymentHistoryError ? (
                <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                  <XCircle size={40} className="mx-auto text-red-500" />
                  <p className="mt-3 font-semibold text-red-600">
                    {paymentHistoryError}
                  </p>
                  <button
                    onClick={fetchPaymentHistory}
                    className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Try Again
                  </button>
                </div>
              ) : paymentHistory.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
                  <ReceiptText size={48} className="mx-auto text-slate-300" />
                  <h3 className="mt-4 text-lg font-bold text-slate-800">
                    No Payments Yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Your completed payment transactions will appear here after
                    you pay for a completed booking.
                  </p>
                  <button
                    onClick={() => handleMenuClick("My Bookings")}
                    className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    View My Bookings
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                      <p className="text-sm text-slate-500">
                        Total Transactions
                      </p>
                      <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                        {paymentHistory.length}
                      </h3>
                    </div>

                    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                      <p className="text-sm text-slate-500">
                        Total Amount Paid
                      </p>
                      <h3 className="mt-2 text-2xl font-extrabold text-emerald-600">
                        {formatCurrency(
                          paymentHistory
                            .filter((item) => item.paymentStatus === "Paid")
                            .reduce(
                              (total, item) =>
                                total + Number(item.amount || 0),
                              0
                            )
                        )}
                      </h3>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                      <h3 className="text-lg font-extrabold text-slate-900">
                        Transaction Records
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Your payment records are listed below.
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-4 font-bold">Package</th>
                            <th className="px-5 py-4 font-bold">Event Date</th>
                            <th className="px-5 py-4 font-bold">Amount</th>
                            <th className="px-5 py-4 font-bold">
                              Transaction ID
                            </th>
                            <th className="px-5 py-4 font-bold">Status</th>
                            <th className="px-5 py-4 font-bold">Paid Date</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {paymentHistory.map((transaction) => {
                            const booking = transaction.bookingId || {};
                            const transactionKey =
                              transaction._id || transaction.stripeSessionId;

                            return (
                              <tr
                                key={transactionKey}
                                className="hover:bg-slate-50"
                              >
                                <td className="px-5 py-4">
                                  <p className="font-bold text-slate-800">
                                    {booking.packageName ||
                                      booking.packageId?.name ||
                                      "Catering Package"}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-400">
                                    {booking.guestCount
                                      ? `${booking.guestCount} guests`
                                      : "Booking payment"}
                                  </p>
                                </td>

                                <td className="px-5 py-4 text-sm text-slate-600">
                                  {formatDate(booking.eventDate)}
                                </td>

                                <td className="px-5 py-4 text-sm font-extrabold text-slate-800">
                                  {formatCurrency(transaction.amount)}
                                </td>

                                <td className="px-5 py-4 text-xs font-medium text-slate-600">
                                  <span
                                    className="block max-w-48 truncate"
                                    title={
                                      transaction.transactionId || "Pending"
                                    }
                                  >
                                    {transaction.transactionId ||
                                      "Not available"}
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getPaymentStyle(
                                      transaction.paymentStatus
                                    )}`}
                                  >
                                    {transaction.paymentStatus || "Pending"}
                                  </span>
                                </td>

                                <td className="px-5 py-4 text-sm text-slate-600">
                                  {formatDate(transaction.paidAt)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* PROFILE MANAGEMENT */}
          {activeMenu === "Profile Management" && (
            <div>
              <div className="mb-8">
                <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                  Account Settings
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Profile Management
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Manage your personal information and profile picture.
                </p>
              </div>

              <div className="grid gap-7 lg:grid-cols-3">
                {/* Profile Preview */}
                <div className="rounded-2xl border border-slate-100 bg-white p-7 text-center shadow-sm">
                  <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-blue-50 bg-blue-100 text-blue-600">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="Profile"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <UserRound size={48} />
                    )}
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                    {profileName || "Customer"}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {user.email}
                  </p>

                  <span className="mt-4 inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-bold text-blue-700">
                    {roleLabel} Account
                  </span>
                </div>

                {/* Edit Profile Form */}
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
                  <div className="mb-7">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Personal Information
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Update your account details below.
                    </p>
                  </div>

                  <form
                    onSubmit={handleProfileUpdate}
                    className="space-y-6"
                  >
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Full Name
                      </label>

                      <div className="relative">
                        <UserRound
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder="Enter your full name"
                          required
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Email Address
                      </label>

                      <div className="relative">
                        <Mail
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="email"
                          value={user.email || ""}
                          readOnly
                          className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3.5 pl-11 pr-4 text-sm text-slate-500 outline-none"
                        />
                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        Email address cannot be changed here.
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Profile Image URL
                      </label>

                      <div className="relative">
                        <Camera
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="url"
                          value={profileImage}
                          onChange={(e) => setProfileImage(e.target.value)}
                          placeholder="https://example.com/profile.jpg"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />
                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        Paste a publicly accessible image URL.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileName(user.name || "");
                          setProfileImage(user.image || "");
                        }}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                      >
                        Reset Changes
                      </button>

                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {profileSaving ? (
                          <>
                            <span className="loading loading-spinner loading-sm" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save size={17} />
                            Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}