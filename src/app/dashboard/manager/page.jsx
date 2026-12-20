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
  Plus,
  Pencil,
  Trash2,
  Search,
  Save,
  Image as ImageIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/axios";
import { toast } from "sonner";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Bookings", icon: ClipboardList },
  { name: "Manage Packages", icon: Package },
  { name: "Payment History", icon: CreditCard },
];

const initialForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  category: "",
  pricePerPerson: "",
  minGuests: "",
  maxGuests: "",
  businessName: "",
};

export default function ManagerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [packageLoading, setPackageLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [showPackageForm, setShowPackageForm] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [savingPackage, setSavingPackage] = useState(false);
  const [searchPackage, setSearchPackage] = useState("");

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
        error.response?.data?.message || "Failed to load payment history"
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // Fetch manager's own packages
  const fetchPackages = async () => {
    try {
      setPackageLoading(true);
      const response = await api.get("/packages/my-packages");
      setPackages(response.data.packages || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load your packages"
      );
    } finally {
      setPackageLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      setCategories(response.data.categories || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load categories"
      );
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

    if (menuName === "Manage Packages") {
      fetchPackages();
      fetchCategories();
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

  // Generate slug
  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  // Open Add Package form
  const handleAddPackage = () => {
    setEditingPackage(null);
    setForm(initialForm);
    setShowPackageForm(true);
  };

  // Open Edit Package form
  const handleEditPackage = (packageData) => {
    setEditingPackage(packageData);

    setForm({
      name: packageData.name || "",
      slug: packageData.slug || "",
      description: packageData.description || "",
      image: packageData.image || "",
      category: packageData.category?._id || packageData.category || "",
      pricePerPerson: packageData.pricePerPerson ?? "",
      minGuests: packageData.minGuests ?? "",
      maxGuests: packageData.maxGuests ?? "",
      businessName: packageData.businessName || "",
    });

    setShowPackageForm(true);
  };

  // Form input handler
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "name" && !editingPackage
        ? { slug: generateSlug(value) }
        : {}),
    }));
  };

  // Save Package
  const handleSavePackage = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.description.trim() ||
      !form.image.trim() ||
      !form.category ||
      !form.pricePerPerson ||
      !form.minGuests
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (
      Number(form.pricePerPerson) <= 0 ||
      Number(form.minGuests) < 1 ||
      !Number.isInteger(Number(form.minGuests))
    ) {
      toast.error("Please enter valid price and minimum guest count");
      return;
    }

    if (
      form.maxGuests &&
      (!Number.isInteger(Number(form.maxGuests)) ||
        Number(form.maxGuests) < Number(form.minGuests))
    ) {
      toast.error("Maximum guests must be greater than minimum guests");
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      category: form.category,
      pricePerPerson: Number(form.pricePerPerson),
      minGuests: Number(form.minGuests),
      maxGuests: form.maxGuests
        ? Number(form.maxGuests)
        : undefined,
      businessName: form.businessName.trim(),
    };

    try {
      setSavingPackage(true);

      if (editingPackage) {
        await api.put(`/packages/${editingPackage._id}`, payload);
        toast.success("Package updated successfully");
      } else {
        await api.post("/packages", payload);
        toast.success("Package added successfully");
      }

      setShowPackageForm(false);
      setEditingPackage(null);
      setForm(initialForm);

      await fetchPackages();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save package"
      );
    } finally {
      setSavingPackage(false);
    }
  };

  // Delete Package - immediately remove from UI
  const handleDeletePackage = async (packageId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this package?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(packageId);

      await api.delete(`/packages/${packageId}`);

      // Immediately remove deleted package from the list
      setPackages((prev) =>
        prev.filter(
          (item) => String(item._id) !== String(packageId)
        )
      );

      toast.success("Package deleted successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete package"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Toggle package availability
  const handleToggleAvailability = async (packageData) => {
    try {
      setProcessingId(packageData._id);

      await api.put(`/packages/${packageData._id}`, {
        isAvailable: !packageData.isAvailable,
      });

      toast.success(
        packageData.isAvailable
          ? "Package disabled successfully"
          : "Package activated successfully"
      );

      await fetchPackages();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update package status"
      );
    } finally {
      setProcessingId(null);
    }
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

  const filteredPackages = packages.filter((item) =>
    item.name?.toLowerCase().includes(searchPackage.toLowerCase())
  );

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

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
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
            onClick={() => {
              if (activeMenu === "Payment History") {
                fetchPaymentHistory();
              } else if (activeMenu === "Manage Packages") {
                fetchPackages();
                fetchCategories();
              } else {
                fetchBookings();
              }
            }}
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

          {/* Manage Packages */}
          {activeMenu === "Manage Packages" && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    My Catering Packages
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Create and manage your catering packages.
                  </p>
                </div>

                <button
                  onClick={handleAddPackage}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                >
                  <Plus size={19} />
                  Add New Package
                </button>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="relative mb-5 max-w-md">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchPackage}
                    onChange={(e) => setSearchPackage(e.target.value)}
                    placeholder="Search your packages..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {packageLoading ? (
                  <div className="flex justify-center py-16">
                    <span className="loading loading-spinner loading-lg text-blue-600" />
                  </div>
                ) : filteredPackages.length === 0 ? (
                  <div className="py-16 text-center">
                    <Package
                      size={45}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <h3 className="font-semibold text-slate-700">
                      No packages found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Add your first catering package to get started.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredPackages.map((item) => (
                      <div
                        key={item._id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-md"
                      >
                        <div className="relative h-48 bg-slate-100">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <ImageIcon
                                size={40}
                                className="text-slate-300"
                              />
                            </div>
                          )}

                          <span
                            className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                              item.isAvailable
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {item.isAvailable ? "Available" : "Unavailable"}
                          </span>
                        </div>

                        <div className="p-5">
                          <div className="mb-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                              {item.category?.name || "Catering"}
                            </p>

                            <h3 className="mt-1 text-lg font-bold text-slate-800">
                              {item.name}
                            </h3>

                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                              {item.description}
                            </p>
                          </div>

                          <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                            <div>
                              <p className="text-xs text-slate-500">
                                Price / Person
                              </p>
                              <p className="mt-1 font-bold text-slate-800">
                                ৳{Number(item.pricePerPerson).toLocaleString()}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500">
                                Guest Capacity
                              </p>
                              <p className="mt-1 font-bold text-slate-800">
                                {item.minGuests} - {item.maxGuests || "∞"}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleEditPackage(item)}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            <button
                              disabled={processingId === item._id}
                              onClick={() =>
                                handleToggleAvailability(item)
                              }
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-amber-200 px-3 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50"
                            >
                              {item.isAvailable ? "Disable" : "Activate"}
                            </button>

                            <button
                              disabled={processingId === item._id}
                              onClick={() =>
                                handleDeletePackage(item._id)
                              }
                              className="flex items-center justify-center rounded-lg border border-red-200 px-3 py-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              title="Delete package"
                            >
                              {processingId === item._id ? (
                                <span className="loading loading-spinner loading-xs" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Add/Edit Package Modal */}
          {showPackageForm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4">
              <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-5">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {editingPackage
                        ? "Edit Catering Package"
                        : "Add New Package"}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Enter your package information below.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setShowPackageForm(false);
                      setEditingPackage(null);
                      setForm(initialForm);
                    }}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <X size={22} />
                  </button>
                </div>

                <form onSubmit={handleSavePackage} className="space-y-5 p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Package Name *
                      </label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleFormChange}
                        required
                        placeholder="e.g. Premium Wedding Catering"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Package Slug *
                      </label>
                      <input
                        name="slug"
                        value={form.slug}
                        onChange={handleFormChange}
                        required
                        placeholder="premium-wedding-catering"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleFormChange}
                      required
                      rows={4}
                      placeholder="Describe your catering package..."
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Package Image URL *
                    </label>
                    <input
                      name="image"
                      type="url"
                      value={form.image}
                      onChange={handleFormChange}
                      required
                      placeholder="https://example.com/image.jpg"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    {form.image && (
                      <img
                        src={form.image}
                        alt="Package preview"
                        className="mt-3 h-36 w-full rounded-xl object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Category *
                      </label>
                      <select
                        name="category"
                        value={form.category}
                        onChange={handleFormChange}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Select Category</option>
                        {categories.map((category) => (
                          <option
                            key={category._id}
                            value={category._id}
                          >
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Business Name
                      </label>
                      <input
                        name="businessName"
                        value={form.businessName}
                        onChange={handleFormChange}
                        placeholder="Your catering business"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Price / Person (৳) *
                      </label>
                      <input
                        name="pricePerPerson"
                        type="number"
                        min="1"
                        value={form.pricePerPerson}
                        onChange={handleFormChange}
                        required
                        placeholder="1300"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Minimum Guests *
                      </label>
                      <input
                        name="minGuests"
                        type="number"
                        min="1"
                        step="1"
                        value={form.minGuests}
                        onChange={handleFormChange}
                        required
                        placeholder="20"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Maximum Guests
                      </label>
                      <input
                        name="maxGuests"
                        type="number"
                        min="1"
                        step="1"
                        value={form.maxGuests}
                        onChange={handleFormChange}
                        placeholder="500"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPackageForm(false);
                        setEditingPackage(null);
                        setForm(initialForm);
                      }}
                      className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={savingPackage}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingPackage ? (
                        <>
                          <span className="loading loading-spinner loading-sm" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          {editingPackage
                            ? "Update Package"
                            : "Create Package"}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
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
                  {booking.eventDate
                    ? new Date(booking.eventDate).toLocaleDateString()
                    : "N/A"}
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
