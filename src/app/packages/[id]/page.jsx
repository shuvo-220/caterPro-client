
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
  ChefHat,
  Loader2,
  ClipboardList,
  UtensilsCrossed,
  CheckCircle2,
} from "lucide-react";
import api from "@/lib/axios";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function PackageDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [guestCount, setGuestCount] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchPackage = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/packages/${id}`);

        if (response.data.success) {
          setPackageData(response.data.package);
          setGuestCount(String(response.data.package.minGuests));
        }
      } catch (error) {
        console.error(error);

        toast.error(
          error.response?.data?.message || "Failed to load package."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [id]);

  const guests = Number(guestCount);

  const totalAmount =
    packageData && Number.isInteger(guests) && guests > 0
      ? packageData.pricePerPerson * guests
      : 0;

  const today = new Date();
  today.setDate(today.getDate() + 1);

  const minDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!packageData) return;

    if (
      !Number.isInteger(guests) ||
      guests < packageData.minGuests ||
      (packageData.maxGuests && guests > packageData.maxGuests)
    ) {
      toast.error(
        `Guest count must be between ${packageData.minGuests} and ${
          packageData.maxGuests || "unlimited"
        }.`
      );
      return;
    }

    if (!eventDate || !eventLocation.trim()) {
      toast.error("Please provide event date and location.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/bookings", {
        packageId: packageData._id,
        guestCount: guests,
        eventDate,
        eventLocation: eventLocation.trim(),
        specialRequirements: specialRequirements.trim(),
      });

      if (response.data.success) {
        toast.success("Booking request submitted successfully!");

        const bookingId = response.data.booking?._id;

        if (bookingId) {
          router.push(`/dashboard/bookings/${bookingId}`);
        } else {
          router.push("/dashboard");
        }
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to submit booking request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 text-center">
        <ChefHat size={55} className="mb-4 text-gray-300" />
        <h2 className="text-2xl font-bold text-gray-800">
          Package Not Found
        </h2>
        <p className="mt-2 text-gray-500">
          This package may be unavailable or does not exist.
        </p>
        <Link
          href="/packages"
          className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          Explore Packages
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-slate-950 px-5 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/packages"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Packages
          </Link>

          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-blue-400">
            {packageData.category?.name || "Catering Package"}
          </p>

          <h1 className="text-3xl font-extrabold sm:text-5xl">
            {packageData.name}
          </h1>

          <p className="mt-4 max-w-3xl leading-7 text-slate-300">
            {packageData.description}
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-5">
        <div className="space-y-7 lg:col-span-3">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <img
              src={packageData.image}
              alt={packageData.name}
              className="h-72 w-full object-cover sm:h-96"
            />

            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Package Overview
              </h2>

              <p className="mt-3 leading-7 text-gray-600">
                {packageData.description}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-gray-500">Price per person</p>
                  <p className="mt-1 text-xl font-extrabold text-blue-600">
                    {formatCurrency(packageData.pricePerPerson)}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-gray-500">Minimum guests</p>
                  <p className="mt-1 text-xl font-extrabold text-gray-900">
                    {packageData.minGuests}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-gray-500">Maximum guests</p>
                  <p className="mt-1 text-xl font-extrabold text-gray-900">
                    {packageData.maxGuests || "Unlimited"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UtensilsCrossed size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Menu Items
                </h2>
                <p className="text-sm text-gray-500">
                  Food included in this package
                </p>
              </div>
            </div>

            {!packageData.menuItems?.length ? (
              <p className="rounded-xl bg-gray-50 p-5 text-center text-gray-500">
                Menu details will be announced soon.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {packageData.menuItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 rounded-xl border border-gray-100 p-3"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <ChefHat size={27} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-800">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-xs font-semibold text-blue-600">
                        {item.category}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {packageData.businessName && (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Catering Provider
              </h2>
              <p className="mt-2 text-gray-600">
                {packageData.businessName}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <p className="text-sm font-semibold text-blue-600">
                BOOK YOUR EVENT
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                Request This Package
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Fill in your event information to submit a booking request.
              </p>
            </div>

            <form onSubmit={handleBooking} className="space-y-5">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Users size={17} />
                  Number of Guests
                </label>

                <input
                  type="number"
                  min={packageData.minGuests}
                  max={packageData.maxGuests || undefined}
                  required
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter guest count"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Minimum {packageData.minGuests} guests
                  {packageData.maxGuests
                    ? `, maximum ${packageData.maxGuests} guests`
                    : ""}
                </p>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <CalendarDays size={17} />
                  Event Date
                </label>

                <input
                  type="date"
                  min={minDate}
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <MapPin size={17} />
                  Event Location
                </label>

                <input
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Enter complete event address"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <ClipboardList size={17} />
                  Special Requirements
                </label>

                <textarea
                  rows={4}
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="Any special instructions or requirements..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="rounded-xl bg-slate-50 p-5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Price per person</span>
                  <span>{formatCurrency(packageData.pricePerPerson)}</span>
                </div>

                <div className="mt-3 flex justify-between text-sm text-gray-500">
                  <span>Number of guests</span>
                  <span>{guests || 0}</span>
                </div>

                <div className="my-4 border-t border-gray-200" />

                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-gray-900">
                    Estimated Total
                  </span>

                  <span className="text-xl font-extrabold text-blue-600">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={19} />
                    Submit Booking Request
                  </>
                )}
              </button>

              <p className="text-center text-xs leading-5 text-gray-400">
                Your booking will remain pending until the catering manager
                confirms it. Payment is not required at this stage.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
