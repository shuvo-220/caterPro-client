
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserRound,
  CalendarDays,
  CreditCard,
  LogOut,
  Menu,
  X,
  Search,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserX,
  Clock,
  CheckCircle,
  Loader2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import api from "@/lib/axios";
import { toast } from "sonner";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "U";

  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const statusColor = (status) => {
  const value = String(status || "").toLowerCase();

  if (
    ["completed", "paid", "confirmed", "active"].includes(value)
  ) {
    return "bg-green-100 text-green-700";
  }

  if (
    ["pending", "unpaid", "preparation", "in progress"].includes(value)
  ) {
    return "bg-yellow-100 text-yellow-700";
  }

  if (
    ["rejected", "cancelled", "failed", "inactive", "refunded"].includes(value)
  ) {
    return "bg-red-100 text-red-700";
  }

  return "bg-gray-100 text-gray-700";
};

export default function AdminDashboard() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const [activeMenu, setActiveMenu] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Authentication and role check
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "admin") {
      if (user.role === "manager") {
        router.replace("/dashboard/manager");
      } else {
        router.replace("/dashboard/customer");
      }
    }
  }, [user, isPending, router]);

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [usersResponse, bookingsResponse, paymentsResponse] =
        await Promise.all([
          api.get("/users"),
          api.get("/bookings"),
          api.get("/payments/history"),
        ]);

      setUsers(usersResponse.data?.users || []);
      setBookings(bookingsResponse.data?.bookings || []);
      setTransactions(paymentsResponse.data?.transactions || []);
    } catch (error) {
      console.error("Admin Dashboard Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchDashboardData();
    }
  }, [user?.role]);

  // User statistics
  const totalUsers = users.length;

  const totalCustomers = users.filter(
    (item) => item.role === "customer"
  ).length;

  const totalManagers = users.filter(
    (item) => item.role === "manager"
  ).length;

  const activeManagers = users.filter(
    (item) => item.role === "manager" && item.isActive !== false
  ).length;

  const inactiveManagers = users.filter(
    (item) => item.role === "manager" && item.isActive === false
  ).length;

  // Booking statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (item) =>
      String(item.bookingStatus).toLowerCase() === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (item) =>
      String(item.bookingStatus).toLowerCase() === "confirmed"
  ).length;

  const completedBookings = bookings.filter(
    (item) =>
      String(item.bookingStatus).toLowerCase() === "completed"
  ).length;

  // Revenue from paid transactions
  const paidTransactions = transactions.filter(
    (item) =>
      String(item.paymentStatus).toLowerCase() === "paid"
  );

  const totalRevenue = paidTransactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  // User filtering
  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      const search = userSearch.toLowerCase();

      const matchesSearch =
        (item.name || "").toLowerCase().includes(search) ||
        (item.email || "").toLowerCase().includes(search);

      const matchesRole =
        roleFilter === "all" || item.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, userSearch, roleFilter]);

  // Update user role
  const handleRoleChange = async (userId, newRole) => {
    if (!userId || !newRole) return;

    if (userId === user?.id) {
      toast.error("You cannot change your own role");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to ${newRole}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(userId);

      const response = await api.patch(`/users/${userId}/role`, {
        role: newRole,
      });

      if (response.data?.success) {
        toast.success(response.data.message || "User role updated");

        setUsers((previous) =>
          previous.map((item) =>
            (item._id || item.id) === userId
              ? { ...item, role: newRole }
              : item
          )
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update user role"
      );
    } finally {
      setActionLoading("");
    }
  };

  // Activate / deactivate manager
  const handleManagerStatus = async (manager) => {
    const userId = manager._id || manager.id;
    const newStatus = manager.isActive === false;

    const action = newStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${manager.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(userId);

      const response = await api.patch(`/users/${userId}/status`, {
        isActive: newStatus,
      });

      if (response.data?.success) {
        toast.success(
          response.data.message || "Manager status updated"
        );

        setUsers((previous) =>
          previous.map((item) =>
            (item._id || item.id) === userId
              ? { ...item, isActive: newStatus }
              : item
          )
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update manager status"
      );
    } finally {
      setActionLoading("");
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await authClient.signOut();
      toast.success("Logged out successfully");
      router.replace("/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  const menuItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "users",
      label: "User Management",
      icon: Users,
    },
    {
      id: "managers",
      label: "Manager Management",
      icon: UserRound,
    },
    {
      id: "bookings",
      label: "Booking Management",
      icon: CalendarDays,
    },
    {
      id: "payments",
      label: "Payment History",
      icon: CreditCard,
    },
  ];

  const changeMenu = (menu) => {
    setActiveMenu(menu);
    setSidebarOpen(false);
  };

  if (isPending || (user && user.role !== "admin")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-[#101828] px-5 py-4 text-white lg:hidden">
        <div className="flex items-center gap-2">
          <ShieldCheck size={24} />
          <span className="text-lg font-bold">CaterPro Admin</span>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg p-2 hover:bg-white/10"
        >
          {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      <div className="flex min-h-screen">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#101828] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Logo */}
          <div className="flex h-20 items-center gap-3 border-b border-white/10 px-7">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold">CaterPro</h2>
              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>

          {/* Admin Profile */}
          <div className="mx-5 mt-6 flex items-center gap-3 rounded-xl bg-white/5 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-sm font-bold">
              {getInitials(user.name)}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.name || "Admin"}
              </p>
              <p className="text-xs capitalize text-blue-300">
                {user.role || "Admin"}
              </p>
            </div>
          </div>

          {/* Menu */}
          <div className="mt-8 flex-1 px-5">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Main Menu
            </p>

            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = activeMenu === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => changeMenu(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      active
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Logout */}
          <div className="border-t border-white/10 p-5">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="hidden items-center justify-between border-b border-gray-200 bg-white px-8 py-5 lg:flex">
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {menuItems.find((item) => item.id === activeMenu)?.label}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Welcome back, {user.name || "Admin"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchDashboardData}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {getInitials(user.name)}
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-8">
            {/* Mobile Page Heading */}
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  {menuItems.find((item) => item.id === activeMenu)?.label}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Welcome, {user.name || "Admin"}
                </p>
              </div>

              <button
                onClick={fetchDashboardData}
                disabled={loading}
                className="rounded-lg border bg-white p-2.5 text-gray-600"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            {loading ? (
              <div className="flex min-h-[400px] items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-9 w-9 animate-spin text-blue-600" />
                  <p className="mt-3 text-sm text-gray-500">
                    Loading dashboard...
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* OVERVIEW */}
                {activeMenu === "overview" && (
                  <div className="space-y-7">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Dashboard Overview
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Monitor your CaterPro platform from one place.
                      </p>
                    </div>

                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        {
                          title: "Total Users",
                          value: totalUsers,
                          icon: Users,
                          color: "bg-blue-100 text-blue-600",
                        },
                        {
                          title: "Total Customers",
                          value: totalCustomers,
                          icon: UserCheck,
                          color: "bg-purple-100 text-purple-600",
                        },
                        {
                          title: "Total Managers",
                          value: totalManagers,
                          icon: UserRound,
                          color: "bg-orange-100 text-orange-600",
                        },
                        {
                          title: "Total Bookings",
                          value: totalBookings,
                          icon: CalendarDays,
                          color: "bg-green-100 text-green-600",
                        },
                      ].map((stat) => {
                        const Icon = stat.icon;

                        return (
                          <div
                            key={stat.title}
                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm text-gray-500">
                                  {stat.title}
                                </p>
                                <h3 className="mt-2 text-3xl font-bold text-gray-800">
                                  {stat.value}
                                </h3>
                              </div>

                              <div className={`rounded-xl p-3 ${stat.color}`}>
                                <Icon size={24} />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* More Statistics */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500">
                              Total Revenue
                            </p>
                            <h3 className="mt-2 text-3xl font-bold text-gray-800">
                              {formatCurrency(totalRevenue)}
                            </h3>
                          </div>

                          <div className="rounded-xl bg-green-100 p-3 text-green-600">
                            <TrendingUp size={25} />
                          </div>
                        </div>

                        <p className="mt-3 text-xs text-gray-400">
                          Calculated from paid transactions.
                        </p>
                      </div>

                      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <h3 className="font-bold text-gray-800">
                          Manager Status
                        </h3>

                        <div className="mt-5 grid grid-cols-2 gap-4">
                          <div className="rounded-xl bg-green-50 p-4">
                            <p className="text-sm text-green-700">
                              Active Managers
                            </p>
                            <h3 className="mt-1 text-2xl font-bold text-green-700">
                              {activeManagers}
                            </h3>
                          </div>

                          <div className="rounded-xl bg-red-50 p-4">
                            <p className="text-sm text-red-700">
                              Inactive Managers
                            </p>
                            <h3 className="mt-1 text-2xl font-bold text-red-700">
                              {inactiveManagers}
                            </h3>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Booking Summary */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-gray-800">
                        Booking Summary
                      </h3>

                      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
                        {[
                          {
                            label: "Pending",
                            value: pendingBookings,
                            color: "text-yellow-600",
                            icon: Clock,
                          },
                          {
                            label: "Confirmed",
                            value: confirmedBookings,
                            color: "text-blue-600",
                            icon: CheckCircle,
                          },
                          {
                            label: "Completed",
                            value: completedBookings,
                            color: "text-green-600",
                            icon: CheckCircle,
                          },
                          {
                            label: "Transactions",
                            value: transactions.length,
                            color: "text-purple-600",
                            icon: CreditCard,
                          },
                        ].map((item) => {
                          const Icon = item.icon;

                          return (
                            <div
                              key={item.label}
                              className="rounded-xl border border-gray-100 p-4"
                            >
                              <Icon className={item.color} size={22} />
                              <h4 className="mt-3 text-2xl font-bold text-gray-800">
                                {item.value}
                              </h4>
                              <p className="mt-1 text-sm text-gray-500">
                                {item.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recent Bookings */}
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                        <h3 className="font-bold text-gray-800">
                          Recent Bookings
                        </h3>

                        <button
                          onClick={() => changeMenu("bookings")}
                          className="text-sm font-semibold text-blue-600 hover:underline"
                        >
                          View All
                        </button>
                      </div>

                      {bookings.length === 0 ? (
                        <p className="p-8 text-center text-sm text-gray-500">
                          No bookings available yet.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500">
                              <tr>
                                <th className="px-6 py-4 font-medium">
                                  Package
                                </th>
                                <th className="px-6 py-4 font-medium">
                                  Customer
                                </th>
                                <th className="px-6 py-4 font-medium">
                                  Event Date
                                </th>
                                <th className="px-6 py-4 font-medium">
                                  Status
                                </th>
                                <th className="px-6 py-4 font-medium">
                                  Amount
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                              {bookings.slice(0, 5).map((booking) => (
                                <tr
                                  key={booking._id || booking.id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-6 py-4 font-medium text-gray-800">
                                    {booking.packageName || "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-gray-600">
                                    {booking.customerName || "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-gray-600">
                                    {formatDate(booking.eventDate)}
                                  </td>
                                  <td className="px-6 py-4">
                                    <span
                                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
                                        booking.bookingStatus
                                      )}`}
                                    >
                                      {booking.bookingStatus || "N/A"}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 font-semibold text-gray-800">
                                    {formatCurrency(booking.totalAmount)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* USER MANAGEMENT */}
                {activeMenu === "users" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        User Management
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        View users and manage their account roles.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-3 md:flex-row">
                        <div className="relative flex-1">
                          <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />

                          <input
                            type="text"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                          />
                        </div>

                        <select
                          value={roleFilter}
                          onChange={(e) => setRoleFilter(e.target.value)}
                          className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="all">All Roles</option>
                          <option value="customer">Customer</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>

                      <div className="mt-5 overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                          <thead className="bg-gray-50 text-gray-500">
                            <tr>
                              <th className="rounded-l-lg px-5 py-4 font-medium">
                                User
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Joined
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Role
                              </th>
                              <th className="rounded-r-lg px-5 py-4 font-medium">
                                Change Role
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {filteredUsers.map((item) => {
                              const userId = item._id || item.id;

                              return (
                                <tr key={userId} className="hover:bg-gray-50">
                                  <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                      {item.image ? (
                                        <img
                                          src={item.image}
                                          alt={item.name || "User"}
                                          className="h-10 w-10 rounded-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                                          {getInitials(item.name)}
                                        </div>
                                      )}

                                      <div>
                                        <p className="font-semibold text-gray-800">
                                          {item.name || "Unknown"}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          {item.email}
                                        </p>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="px-5 py-4 text-gray-600">
                                    {formatDate(item.createdAt)}
                                  </td>

                                  <td className="px-5 py-4">
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                                      {item.role}
                                    </span>
                                  </td>

                                  <td className="px-5 py-4">
                                    <select
                                      value={item.role || "customer"}
                                      disabled={
                                        actionLoading === userId ||
                                        userId === user.id
                                      }
                                      onChange={(e) =>
                                        handleRoleChange(
                                          userId,
                                          e.target.value
                                        )
                                      }
                                      className="rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
                                    >
                                      <option value="customer">
                                        Customer
                                      </option>
                                      <option value="manager">
                                        Manager
                                      </option>
                                      <option value="admin">Admin</option>
                                    </select>

                                    {actionLoading === userId && (
                                      <Loader2
                                        size={14}
                                        className="ml-2 inline animate-spin text-blue-600"
                                      />
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>

                        {filteredUsers.length === 0 && (
                          <p className="py-12 text-center text-sm text-gray-500">
                            No users found.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* MANAGER MANAGEMENT */}
                {activeMenu === "managers" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Manager Management
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Activate or deactivate manager accounts.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">
                          Total Managers
                        </p>
                        <h3 className="mt-2 text-3xl font-bold text-gray-800">
                          {totalManagers}
                        </h3>
                      </div>

                      <div className="rounded-2xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">
                          Active Managers
                        </p>
                        <h3 className="mt-2 text-3xl font-bold text-green-600">
                          {activeManagers}
                        </h3>
                      </div>

                      <div className="rounded-2xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">
                          Inactive Managers
                        </p>
                        <h3 className="mt-2 text-3xl font-bold text-red-600">
                          {inactiveManagers}
                        </h3>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="border-b border-gray-100 px-6 py-5">
                        <h3 className="font-bold text-gray-800">
                          All Managers
                        </h3>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                          <thead className="bg-gray-50 text-gray-500">
                            <tr>
                              <th className="px-6 py-4 font-medium">
                                Manager
                              </th>
                              <th className="px-6 py-4 font-medium">
                                Joined
                              </th>
                              <th className="px-6 py-4 font-medium">
                                Status
                              </th>
                              <th className="px-6 py-4 font-medium">
                                Action
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {users
                              .filter((item) => item.role === "manager")
                              .map((manager) => {
                                const managerId =
                                  manager._id || manager.id;

                                const isActive =
                                  manager.isActive !== false;

                                return (
                                  <tr
                                    key={managerId}
                                    className="hover:bg-gray-50"
                                  >
                                    <td className="px-6 py-4">
                                      <div className="flex items-center gap-3">
                                        {manager.image ? (
                                          <img
                                            src={manager.image}
                                            alt={manager.name || "Manager"}
                                            className="h-10 w-10 rounded-full object-cover"
                                          />
                                        ) : (
                                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                            {getInitials(manager.name)}
                                          </div>
                                        )}

                                        <div>
                                          <p className="font-semibold text-gray-800">
                                            {manager.name || "Manager"}
                                          </p>
                                          <p className="text-xs text-gray-500">
                                            {manager.email}
                                          </p>
                                        </div>
                                      </div>
                                    </td>

                                    <td className="px-6 py-4 text-gray-600">
                                      {formatDate(manager.createdAt)}
                                    </td>

                                    <td className="px-6 py-4">
                                      <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                          isActive
                                            ? statusColor("active")
                                            : statusColor("inactive")
                                        }`}
                                      >
                                        {isActive ? "Active" : "Inactive"}
                                      </span>
                                    </td>

                                    <td className="px-6 py-4">
                                      <button
                                        disabled={
                                          actionLoading === managerId
                                        }
                                        onClick={() =>
                                          handleManagerStatus(manager)
                                        }
                                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                                          isActive
                                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                                            : "bg-green-50 text-green-600 hover:bg-green-100"
                                        }`}
                                      >
                                        {actionLoading === managerId ? (
                                          <Loader2
                                            size={14}
                                            className="animate-spin"
                                          />
                                        ) : isActive ? (
                                          <UserX size={14} />
                                        ) : (
                                          <UserCheck size={14} />
                                        )}

                                        {isActive ? "Deactivate" : "Activate"}
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>

                        {totalManagers === 0 && (
                          <p className="py-12 text-center text-sm text-gray-500">
                            No managers found.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* BOOKING MANAGEMENT */}
                {activeMenu === "bookings" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Booking Management
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        View and monitor all platform bookings.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                      {[
                        {
                          label: "Total",
                          value: totalBookings,
                          color: "text-gray-800",
                        },
                        {
                          label: "Pending",
                          value: pendingBookings,
                          color: "text-yellow-600",
                        },
                        {
                          label: "Confirmed",
                          value: confirmedBookings,
                          color: "text-blue-600",
                        },
                        {
                          label: "Completed",
                          value: completedBookings,
                          color: "text-green-600",
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl bg-white p-5 shadow-sm"
                        >
                          <p className="text-sm text-gray-500">
                            {item.label}
                          </p>
                          <h3
                            className={`mt-2 text-2xl font-bold ${item.color}`}
                          >
                            {item.value}
                          </h3>
                        </div>
                      ))}
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="border-b border-gray-100 px-6 py-5">
                        <h3 className="font-bold text-gray-800">
                          All Bookings
                        </h3>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                          <thead className="bg-gray-50 text-gray-500">
                            <tr>
                              <th className="px-5 py-4 font-medium">
                                Package
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Customer
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Guests
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Event Date
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Booking Status
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Payment
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Amount
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {bookings.map((booking) => (
                              <tr
                                key={booking._id || booking.id}
                                className="hover:bg-gray-50"
                              >
                                <td className="px-5 py-4 font-semibold text-gray-800">
                                  {booking.packageName || "N/A"}
                                </td>

                                <td className="px-5 py-4">
                                  <p className="font-medium text-gray-800">
                                    {booking.customerName || "N/A"}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {booking.customerEmail || ""}
                                  </p>
                                </td>

                                <td className="px-5 py-4 text-gray-600">
                                  {booking.guestCount || 0}
                                </td>

                                <td className="px-5 py-4 text-gray-600">
                                  {formatDate(booking.eventDate)}
                                </td>

                                <td className="px-5 py-4">
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
                                      booking.bookingStatus
                                    )}`}
                                  >
                                    {booking.bookingStatus || "N/A"}
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
                                      booking.paymentStatus
                                    )}`}
                                  >
                                    {booking.paymentStatus || "N/A"}
                                  </span>
                                </td>

                                <td className="px-5 py-4 font-semibold text-gray-800">
                                  {formatCurrency(booking.totalAmount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {bookings.length === 0 && (
                          <p className="py-12 text-center text-sm text-gray-500">
                            No bookings available.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* PAYMENT HISTORY */}
                {activeMenu === "payments" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Payment History
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        View all payment transactions.
                      </p>
                    </div>

                    {/* Payment Statistics */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500">
                              Total Transactions
                            </p>
                            <h3 className="mt-2 text-3xl font-bold text-gray-800">
                              {transactions.length}
                            </h3>
                          </div>

                          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                            <CreditCard size={25} />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500">
                              Total Paid Amount
                            </p>
                            <h3 className="mt-2 text-3xl font-bold text-green-600">
                              {formatCurrency(totalRevenue)}
                            </h3>
                          </div>

                          <div className="rounded-xl bg-green-100 p-3 text-green-600">
                            <TrendingUp size={25} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Transactions Table */}
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      <div className="border-b border-gray-100 px-6 py-5">
                        <h3 className="font-bold text-gray-800">
                          All Transactions
                        </h3>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                          <thead className="bg-gray-50 text-gray-500">
                            <tr>
                              <th className="px-5 py-4 font-medium">
                                Transaction ID
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Package
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Guests
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Event Date
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Amount
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Status
                              </th>
                              <th className="px-5 py-4 font-medium">
                                Date
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-100">
                            {transactions.map((transaction) => {
                              const booking =
                                transaction.bookingId &&
                                typeof transaction.bookingId === "object"
                                  ? transaction.bookingId
                                  : null;

                              return (
                                <tr
                                  key={transaction._id || transaction.id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-5 py-4 font-medium text-gray-800">
                                    <span className="block max-w-[160px] truncate">
                                      {transaction.transactionId ||
                                        transaction.stripeSessionId ||
                                        transaction._id ||
                                        "N/A"}
                                    </span>
                                  </td>

                                  <td className="px-5 py-4 text-gray-700">
                                    {booking?.packageName || "N/A"}
                                  </td>

                                  <td className="px-5 py-4 text-gray-600">
                                    {booking?.guestCount ?? "N/A"}
                                  </td>

                                  <td className="px-5 py-4 text-gray-600">
                                    {formatDate(booking?.eventDate)}
                                  </td>

                                  <td className="px-5 py-4 font-semibold text-gray-800">
                                    {formatCurrency(transaction.amount)}
                                  </td>

                                  <td className="px-5 py-4">
                                    <span
                                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
                                        transaction.paymentStatus
                                      )}`}
                                    >
                                      {transaction.paymentStatus || "N/A"}
                                    </span>
                                  </td>

                                  <td className="px-5 py-4 text-gray-600">
                                    {formatDate(transaction.createdAt)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>

                        {transactions.length === 0 && (
                          <p className="py-12 text-center text-sm text-gray-500">
                            No payment transactions available.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
