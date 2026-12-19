import api from "@/lib/axios";
import { Star, MessageSquareQuote } from "lucide-react";

const ReviewSection = async () => {
  let reviews = [];

  try {
    const response = await api.get("/reviews");
    reviews = response.data.reviews || [];
  } catch (error) {
    console.error("Review loading error:", error.message);
  }

  const approvedReviews = reviews
    .filter((review) => review.isApproved !== false)
    .slice(0, 6);

  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 font-bold uppercase tracking-widest text-blue-600">
            Customer Feedback
          </p>
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-gray-500">
            Real experiences from customers who trusted CaterPro.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {approvedReviews.map((review) => (
            <div
              key={review._id}
              className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm"
            >
              <MessageSquareQuote
                size={30}
                className="mb-5 text-blue-500"
              />

              <div className="mb-4 flex gap-1">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={17}
                    fill={
                      index < Number(review.rating)
                        ? "currentColor"
                        : "none"
                    }
                    className={
                      index < Number(review.rating)
                        ? "text-amber-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>

              <p className="min-h-20 leading-7 text-gray-600">
                "{review.comment}"
              </p>

              <div className="mt-6 border-t border-gray-100 pt-5">
                <h3 className="font-bold text-slate-900">
                  {review.userName || review.name || "Customer"}
                </h3>
                <p className="mt-1 text-sm text-gray-400">
                  Verified Customer
                </p>
              </div>
            </div>
          ))}
        </div>

        {approvedReviews.length === 0 && (
          <p className="py-10 text-center text-gray-500">
            Customer reviews will appear here.
          </p>
        )}
      </div>
    </section>
  );
};

export default ReviewSection;