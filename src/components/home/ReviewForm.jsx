
"use client";

import { useEffect, useState } from "react";
import { Star, Send, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { authClient } from "@/lib/auth-client";

const ReviewForm = () => {
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState([]);
  const [bookingId, setBookingId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      setFetching(false);
      return;
    }

    const fetchCompletedBookings = async () => {
      try {
        setFetching(true);

        const response = await api.get("/bookings?status=Completed");

        const completedBookings = response.data.bookings || [];
        setBookings(completedBookings);
      } catch (error) {
        console.error("Booking loading error:", error);

        toast.error(
          error.response?.data?.message ||
            "Could not load completed bookings."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchCompletedBookings();
  }, [session, isPending]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!session?.user) {
      return toast.error("Please login to submit a review.");
    }

    if (!bookingId) {
      return toast.error("Please select a completed booking.");
    }

    if (!comment.trim()) {
      return toast.error("Please write your review.");
    }

    try {
      setLoading(true);

      const response = await api.post("/reviews", {
        bookingId,
        rating,
        comment: comment.trim(),
      });

      if (response.data.success) {
        toast.success("Your review has been submitted!");

        setBookings((previous) =>
          previous.filter((booking) => booking._id !== bookingId)
        );

        setBookingId("");
        setComment("");
        setRating(5);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to submit your review."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-3xl px-5">
        <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-lg sm:p-10">
          <div className="mb-8 text-center">
            <p className="mb-3 font-bold uppercase tracking-widest text-blue-600">
              Share Your Experience
            </p>

            <h2 className="text-3xl font-extrabold text-slate-900">
              Write a Review
            </h2>

            <p className="mt-3 text-gray-500">
              Tell us about your experience with CaterPro.
            </p>
          </div>

          {!isPending && !session?.user ? (
            <div className="rounded-xl bg-blue-50 p-5 text-center text-sm text-blue-700">
              Please login to share your experience and submit a review.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                <CalendarCheck size={19} className="text-blue-600" />
                Select Completed Booking
              </label>

              <select
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                disabled={fetching || bookings.length === 0}
                className="mb-7 w-full rounded-xl border border-gray-200 bg-white p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
                required
              >
                <option value="">
                  {isPending || fetching
                    ? "Loading completed bookings..."
                    : bookings.length === 0
                      ? "No completed bookings available"
                      : "Choose a booking"}
                </option>

                {bookings.map((booking) => (
                  <option key={booking._id} value={booking._id}>
                    {booking.packageName} —{" "}
                    {new Date(booking.eventDate).toLocaleDateString()}
                  </option>
                ))}
              </select>

              <label className="mb-3 block font-bold text-slate-800">
                Your Rating
              </label>

              <div className="mb-7 flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} stars`}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={32}
                      fill={value <= rating ? "currentColor" : "none"}
                      className={
                        value <= rating
                          ? "text-amber-400"
                          : "text-gray-300"
                      }
                    />
                  </button>
                ))}
              </div>

              <label
                htmlFor="review-comment"
                className="mb-3 block font-bold text-slate-800"
              >
                Your Review
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="Share your experience with our catering service..."
                className="w-full rounded-xl border border-gray-200 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />

              <p className="mt-2 text-right text-xs text-gray-400">
                {comment.length}/1000
              </p>

              <button
                type="submit"
                disabled={
                  loading ||
                  fetching ||
                  bookings.length === 0 ||
                  isPending
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={18} />
                {loading ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewForm;
