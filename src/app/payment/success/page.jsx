"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState(
    "Please wait while we verify your payment..."
  );

  useEffect(() => {
    let active = true;
    let redirectTimer;

    const verifyPayment = async () => {
      const sessionId = searchParams.get("session_id");

      if (!sessionId) {
        setStatus("error");
        setMessage("Payment session ID was not found.");
        return;
      }

      try {
        for (let attempt = 0; attempt < 20; attempt++) {
          if (!active) return;

          const response = await api.get("/payments/history");

          if (!active) return;

          const transactions =
            response.data?.transactions || [];

          const transaction = transactions.find(
            (item) => item.stripeSessionId === sessionId
          );

          if (transaction?.paymentStatus === "Paid") {
            setStatus("success");
            setMessage(
              "Your payment has been verified successfully. Thank you for choosing CaterPro!"
            );

            toast.success("Payment successful!");

            redirectTimer = setTimeout(() => {
              router.replace("/dashboard/customer");
            }, 1000);

            return;
          }

          if (transaction?.paymentStatus === "Failed") {
            setStatus("error");
            setMessage(
              "Your payment could not be confirmed. Please contact support."
            );
            return;
          }

          if (attempt < 19) {
            await new Promise((resolve) =>
              setTimeout(resolve, 500)
            );
          }
        }

        if (!active) return;

        setStatus("pending");
        setMessage(
          "Payment was submitted, but verification is taking longer than expected. Please check your booking again shortly."
        );
      } catch (error) {
        console.error("Payment verification error:", error);

        if (!active) return;

        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "Unable to verify payment. Please try again or contact support."
        );
      }
    };

    verifyPayment();

    return () => {
      active = false;
      clearTimeout(redirectTimer);
    };
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {status === "verifying" && (
          <Loader2 className="mx-auto h-14 w-14 animate-spin text-blue-600" />
        )}

        {status === "success" && (
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        )}

        {status === "pending" && (
          <Loader2 className="mx-auto h-14 w-14 animate-spin text-amber-500" />
        )}

        {status === "error" && (
          <XCircle className="mx-auto h-14 w-14 text-red-500" />
        )}

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          {status === "success"
            ? "Payment Successful!"
            : status === "error"
              ? "Payment Verification Failed"
              : status === "pending"
                ? "Payment Processing"
                : "Verifying Payment"}
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {message}
        </p>

        {status === "success" && (
          <p className="mt-4 text-xs text-slate-400">
            Redirecting to your dashboard in 1 second...
          </p>
        )}

        <button
          onClick={() =>
            router.replace("/dashboard/customer")
          }
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Go to Dashboard
        </button>
      </div>
    </main>
  );
}
