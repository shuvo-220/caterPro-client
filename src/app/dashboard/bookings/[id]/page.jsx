
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Wallet,
  CreditCard,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  ChefHat,
  Loader2,
  FileText,
} from "lucide-react";

import api from "@/lib/axios";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getBookingStyle = (status) => {
  const styles = {
    Pending: "bg-amber-100 text-amber-700",
    Confirmed: "bg-blue-100 text-blue-700",
    Rejected: "bg-red-100 text-red-700",
    Preparation: "bg-purple-100 text-purple-700",
    "In Progress": "bg-indigo-100 text-indigo-700",
    Completed: "bg-green-100 text-green-700",
    Cancelled: "bg-gray-100 text-gray-600",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

export default function BookingDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const bookingId = params.id;

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!bookingId) return;

    const fetchBooking = async () => {
      try {
        setLoading(true);

        const { data } = await api.get(`/bookings/${bookingId}`);

        if (data.success) {
          setBooking(data.booking);
        } else {
          toast.error(data.message || "Failed to load booking");
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load booking details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  const handlePayment = async () => {
    try {
      setPaying(true);

      const { data } = await api.post(
        "/payments/create-checkout-session",
        { bookingId }
      );

      if (data.success && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast.error(data.message || "Unable to start payment");
        setPaying(false);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Payment could not be started"
      );
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <XCircle className="mb-3 h-12 w-12 text-red-400" />
        <h2 className="text-xl font-bold text-gray-800">
          Booking Not Found
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          This booking may not exist or you may not have permission to view it.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const packageInfo = booking.packageId || {};
  const bookingStatus = booking.bookingStatus;
  const paymentStatus = booking.paymentStatus;

  const canPay =
    bookingStatus === "Completed" && paymentStatus !== "Paid";

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Booking Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Booking ID: {booking._id}
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm font-semibold ${getBookingStyle(
            bookingStatus
          )}`}
        >
          {bookingStatus}
        </span>
      </div>

      {/* Package Information */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="flex items-center gap-2 font-bold text-gray-900">
            <Package size={19} className="text-blue-600" />
            Package Information
          </h2>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-[180px_1fr]">
          {packageInfo.image ? (
            <img
              src={packageInfo.image}
              alt={packageInfo.name || "Catering package"}
              className="h-40 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-40 items-center justify-center rounded-xl bg-gray-100">
              <ChefHat size={42} className="text-gray-400" />
            </div>
          )}

          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {booking.packageName || packageInfo.name || "Catering Package"}
            </h3>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Price Per Person</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {formatCurrency(
                    booking.pricePerPerson ?? packageInfo.pricePerPerson
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Number of Guests</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {booking.guestCount || 0} Guests
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Event Information */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 flex items-center gap-2 font-bold text-gray-900">
          <CalendarDays size={19} className="text-blue-600" />
          Event Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-1 text-blue-600" size={19} />
            <div>
              <p className="text-xs text-gray-500">Event Date</p>
              <p className="mt-1 font-semibold text-gray-800">
                {formatDate(booking.eventDate)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-1 text-blue-600" size={19} />
            <div>
              <p className="text-xs text-gray-500">Event Location</p>
              <p className="mt-1 font-semibold text-gray-800">
                {booking.eventLocation || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Users className="mt-1 text-blue-600" size={19} />
            <div>
              <p className="text-xs text-gray-500">Guest Count</p>
              <p className="mt-1 font-semibold text-gray-800">
                {booking.guestCount || 0} Guests
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-1 text-blue-600" size={19} />
            <div>
              <p className="text-xs text-gray-500">Booking Created</p>
              <p className="mt-1 font-semibold text-gray-800">
                {formatDate(booking.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-gray-50 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <FileText size={17} />
            Special Instructions
          </p>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {booking.specialRequirements || "No special instructions provided."}
          </p>
        </div>
      </div>

      {/* Booking Progress */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-gray-900">
          Booking Progress
        </h2>

        <div className="flex flex-wrap gap-2">
          {["Pending", "Confirmed", "Preparation", "In Progress", "Completed"].map(
            (status) => {
              const steps = [
                "Pending",
                "Confirmed",
                "Preparation",
                "In Progress",
                "Completed",
              ];

              const currentIndex = steps.indexOf(bookingStatus);
              const stepIndex = steps.indexOf(status);
              const active = currentIndex >= stepIndex && currentIndex !== -1;

              return (
                <div
                  key={status}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  <CheckCircle2 size={15} />
                  {status}
                </div>
              );
            }
          )}
        </div>

        {bookingStatus === "Rejected" && (
          <p className="mt-4 text-sm font-medium text-red-600">
            This booking request was rejected.
          </p>
        )}

        {bookingStatus === "Cancelled" && (
          <p className="mt-4 text-sm font-medium text-gray-600">
            This booking has been cancelled.
          </p>
        )}
      </div>

      {/* Payment Information */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 flex items-center gap-2 font-bold text-gray-900">
          <CreditCard size={19} className="text-blue-600" />
          Payment Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Total Booking Amount</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {formatCurrency(booking.totalAmount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Payment Status</p>
            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${
                paymentStatus === "Paid"
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {paymentStatus || "Unpaid"}
            </span>
          </div>
        </div>

        {booking.paidAt && (
          <p className="mt-4 text-sm text-gray-500">
            Paid on: {formatDate(booking.paidAt)}
          </p>
        )}

        {canPay && (
          <div className="mt-5 border-t border-gray-100 pt-5">
            <p className="mb-3 text-sm text-gray-600">
              Your event is completed. You can now make the full payment.
            </p>

            <button
              onClick={handlePayment}
              disabled={paying}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paying ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Wallet size={18} />
                  Pay Now
                </>
              )}
            </button>
          </div>
        )}

        {paymentStatus === "Paid" && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
            <CheckCircle2 size={19} />
            Payment completed successfully.
          </div>
        )}

        {bookingStatus !== "Completed" && paymentStatus !== "Paid" && (
          <p className="mt-4 text-sm text-gray-500">
            Payment will be available after the event is completed.
          </p>
        )}
      </div>
    </div>
  );
}
