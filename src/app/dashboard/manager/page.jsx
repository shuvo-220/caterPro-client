
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LogOut,
  Menu,
  X,
  CheckCircle,
  Clock,
  Package,
  Eye,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/axios";
import { toast } from "sonner";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Bookings", icon: ClipboardList },
  { name: "Payment History", icon: CreditCard },
];

export default function ManagerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const user = session?.user;
  const userRole = user?.role || "user";

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (userRole !== "manager") {
      if (userRole === "admin") {
        router.replace("/dashboard/admin");
      } else if (userRole === "customer") {
        router.replace("/dashboard/customer");
      } else {
        router.replace("/login");
      }
    }
  }, [user, userRole, isPending, router]);

  // Fetch manager bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);

      const response = await api.get("/bookings");
      setBookings(response.data.bookings || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch manager payment history
  const fetchPaymentHistory = async () => {
    try {
      setPaymentLoading(true);

      const response = await api.get("/payments/history");
      setTransactions(response.data.transactions || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load payment history"
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  useEffect(() => {
    if (userRole === "manager") {
      fetchBookings();
    }
  }, [userRole]);

  // Menu selection
  const handleMenuClick = (menuName) => {
    setActiveMenu(menuName);
    setMobileMenu(false);

    if (menuName === "Payment History") {
      fetchPaymentHistory();
    }
  };

  // Booking actions
  const handleBookingAction = async (bookingId, action, status) => {
    try {
      setProcessingId(bookingId);

      if (action === "respond") {
        await api.patch(`/bookings/${bookingId}/respond`, { status });
      } else {
        await api.patch(`/bookings/${bookingId}/progress`, { status });
      }

      toast.success(`Booking ${status} successfully`);
      await fetchBookings();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update booking"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed");
    }
  };

  // Next booking status
  const getNextStatus = (status) => {
    if (status === "Confirmed") return "Preparation";
    if (status === "Preparation") return "In Progress";
    if (status === "In Progress") return "Completed";
    return null;
  };

  // Dashboard statistics
  const stats = [
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: ClipboardList,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending Requests",
      value: bookings.filter(
        (b) => b.bookingStatus === "Pending"
      ).length,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Confirmed",
      value: bookings.filter(
        (b) => b.bookingStatus === "Confirmed"
      ).length,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Completed",
      value: bookings.filter(
        (b) => b.bookingStatus === "Completed"
      ).length,
      icon: Package,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  const filteredBookings =
    activeMenu === "Bookings" ? bookings : bookings.slice(0, 5);

  const paidTransactions = transactions.filter(
    (transaction) => transaction.paymentStatus === "Paid"
  );

  const totalReceived = paidTransactions.reduce(
    (total, transaction) => total + Number(transaction.amount || 0),
    0
  );

  if (isPending || !user || userRole !== "manager") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <span className="loading loading-spinner loading-lg text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b px-6">
          <Link href="/" className="text-2xl font-extrabold text-blue-700">
            CaterPro<span className="text-orange-500">.</span>
          </Link>

          <button
            onClick={() => setMobileMenu(false)}
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="border-b px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Manager Portal
          </p>

          <h2 className="mt-2 font-bold text-slate-800">
            {user.name || "Manager"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">{user.email}</p>

          <span className="mt-3 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
            {userRole}
          </span>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => handleMenuClick(item.name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${
                  activeMenu === item.name
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={20} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-slate-800">
                {activeMenu}
              </h1>
              <p className="hidden text-sm text-slate-500 sm:block">
                Manage your catering business
              </p>
            </div>
          </div>

          <button
            onClick={
              activeMenu === "Payment History"
                ? fetchPaymentHistory
                : fetchBookings
            }
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        <div className="p-5 md:p-8">
          {/* Overview */}
          {activeMenu === "Overview" && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-800">
                  Welcome, {user.name}!
                </h2>
                <p className="mt-1 text-slate-500">
                  Here is your catering business overview.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">
                            {stat.title}
                          </p>
                          <h3 className="mt-2 text-3xl font-bold text-slate-800">
                            {stat.value}
                          </h3>
                        </div>

                        <div className={`rounded-xl p-3 ${stat.bg}`}>
                          <Icon size={24} className={stat.color} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">
                    Recent Bookings
                  </h3>

                  <button
                    onClick={() => setActiveMenu("Bookings")}
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View All
                  </button>
                </div>

                <BookingTable
                  bookings={filteredBookings}
                  loading={loading}
                  onAction={handleBookingAction}
                  processingId={processingId}
                  getNextStatus={getNextStatus}
                />
              </div>
            </>
          )}

          {/* Bookings */}
          {activeMenu === "Bookings" && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800">
                  Booking Management
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review requests and manage event progress.
                </p>
              </div>

              <BookingTable
                bookings={bookings}
                loading={loading}
                onAction={handleBookingAction}
                processingId={processingId}
                getNextStatus={getNextStatus}
              />
            </div>
          )}

          {/* Payment History */}
          {activeMenu === "Payment History" && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800">
                  Payment History
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View payments received for your managed bookings.
                </p>
              </div>

              <div className="mb-6 grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm text-blue-700">
                    Total Transactions
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-blue-800">
                    {transactions.length}
                  </h3>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-green-700">
                    Total Received
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-green-800">
                    ৳{totalReceived.toLocaleString()}
                  </h3>
                </div>
              </div>

              {paymentLoading ? (
                <div className="flex justify-center py-16">
                  <span className="loading loading-spinner loading-lg text-blue-600" />
                </div>
              ) : transactions.length === 0 ? (
                <div className="py-16 text-center">
                  <CreditCard
                    className="mx-auto mb-3 text-slate-300"
                    size={42}
                  />
                  <h3 className="font-semibold text-slate-700">
                    No payment history found
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Payments for your managed bookings will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead>
                      <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                        <th className="px-4 py-4">Package</th>
                        <th className="px-4 py-4">Event Date</th>
                        <th className="px-4 py-4">Guests</th>
                        <th className="px-4 py-4">Amount</th>
                        <th className="px-4 py-4">Transaction ID</th>
                        <th className="px-4 py-4">Status</th>
                        <th className="px-4 py-4">Paid At</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactions.map((transaction) => {
                        const booking = transaction.bookingId;

                        return (
                          <tr
                            key={transaction._id}
                            className="border-b last:border-0"
                          >
                            <td className="px-4 py-4 font-medium text-slate-700">
                              {booking?.packageName || "Package"}
                            </td>

                            <td className="px-4 py-4 text-sm text-slate-600">
                              {booking?.eventDate
                                ? new Date(
                                    booking.eventDate
                                  ).toLocaleDateString()
                                : "N/A"}
                            </td>

                            <td className="px-4 py-4 text-sm text-slate-600">
                              {booking?.guestCount ?? "N/A"}
                            </td>

                            <td className="px-4 py-4 font-semibold text-slate-700">
                              ৳
                              {Number(
                                transaction.amount || 0
                              ).toLocaleString()}
                            </td>

                            <td className="px-4 py-4 text-xs text-slate-500">
                              {transaction.transactionId || "N/A"}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                  transaction.paymentStatus === "Paid"
                                    ? "bg-green-50 text-green-700"
                                    : transaction.paymentStatus === "Failed"
                                      ? "bg-red-50 text-red-700"
                                      : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {transaction.paymentStatus}
                              </span>
                            </td>

                            <td className="px-4 py-4 text-sm text-slate-600">
                              {transaction.paidAt
                                ? new Date(
                                    transaction.paidAt
                                  ).toLocaleString()
                                : "N/A"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Booking Table
function BookingTable({
  bookings,
  loading,
  onAction,
  processingId,
  getNextStatus,
}) {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-blue-600" />
      </div>
    );
  }

  if (!bookings.length) {
    return (
      <div className="py-16 text-center">
        <CalendarDays
          className="mx-auto mb-3 text-slate-300"
          size={42}
        />
        <h3 className="font-semibold text-slate-700">
          No bookings yet
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Customer booking requests will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead>
          <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <th className="px-4 py-4">Customer</th>
            <th className="px-4 py-4">Package</th>
            <th className="px-4 py-4">Event Date</th>
            <th className="px-4 py-4">Guests</th>
            <th className="px-4 py-4">Amount</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {bookings.map((booking) => {
            const nextStatus = getNextStatus(booking.bookingStatus);
            const busy = processingId === booking._id;

            return (
              <tr key={booking._id} className="border-b last:border-0">
                <td className="px-4 py-4">
                  <p className="font-semibold text-slate-800">
                    {booking.customerName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {booking.customerEmail}
                  </p>
                </td>

                <td className="px-4 py-4 font-medium text-slate-700">
                  {booking.packageName ||
                    booking.packageId?.name ||
                    "Package"}
                </td>

                <td className="px-4 py-4 text-sm text-slate-600">
                  {new Date(booking.eventDate).toLocaleDateString()}
                </td>

                <td className="px-4 py-4 text-sm text-slate-600">
                  {booking.guestCount}
                </td>

                <td className="px-4 py-4 font-semibold text-slate-700">
                  ৳{Number(booking.totalAmount || 0).toLocaleString()}
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={booking.bookingStatus} />
                </td>

                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/bookings/${booking._id}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                      title="View details"
                    >
                      <Eye size={16} />
                    </Link>

                    {booking.bookingStatus === "Pending" && (
                      <>
                        <button
                          disabled={busy}
                          onClick={() =>
                            onAction(
                              booking._id,
                              "respond",
                              "Confirmed"
                            )
                          }
                          className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          Accept
                        </button>

                        <button
                          disabled={busy}
                          onClick={() =>
                            onAction(
                              booking._id,
                              "respond",
                              "Rejected"
                            )
                          }
                          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {nextStatus && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          onAction(
                            booking._id,
                            "progress",
                            nextStatus
                          )
                        }
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {busy ? "Updating..." : nextStatus}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Status Badge
function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Confirmed: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
    Preparation: "bg-blue-50 text-blue-700",
    "In Progress": "bg-indigo-50 text-indigo-700",
    Completed: "bg-purple-50 text-purple-700",
    Cancelled: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}
