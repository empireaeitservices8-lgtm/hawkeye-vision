"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api, getImageUrl, Order, OrderItem } from "@/lib/api";
import { getGuestOrderRefs, GuestOrderRef } from "@/lib/guestCart";
import { toast } from "sonner";

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams?.get("orderId") || "";
  const initialPhone = searchParams?.get("phone") || "";

  const [orderId, setOrderId] = useState(initialOrderId);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentOrders, setRecentOrders] = useState<GuestOrderRef[]>([]);

  useEffect(() => {
    setRecentOrders(getGuestOrderRefs());
  }, []);

  const performTrack = useCallback(async (idVal: string, phoneVal: string) => {
    const cleanId = idVal.replace(/[^0-9]/g, "");
    const cleanPhone = phoneVal.replace(/\D/g, "");

    if (!cleanId) {
      const msg = "Please enter a valid Order ID.";
      setError(msg);
      toast.warning(msg);
      return;
    }

    if (!/^\d{10}$/.test(cleanPhone.slice(-10)) || cleanPhone.length < 10) {
      const msg = "Please enter a valid 10-digit mobile number.";
      setError(msg);
      toast.warning(msg);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await api.trackOrder(cleanId, cleanPhone);
      setOrder(data);
    } catch (err: unknown) {
      const e = err as Error;
      setOrder(null);
      setError(e.message || "Order not found. Please check your Order ID and phone number.");
      toast.error(e.message || "Order not found.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrderId && initialPhone) {
      performTrack(initialOrderId, initialPhone);
    }
  }, [initialOrderId, initialPhone, performTrack]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performTrack(orderId, phone);
  };

  const items: OrderItem[] = order
    ? Array.isArray(order.items_json)
      ? order.items_json
      : typeof order.items_json === "string"
      ? JSON.parse(order.items_json)
      : []
    : [];

  const steps = ["Placed", "Shipped", "Delivered"] as const;
  const currentStepIndex = order ? steps.indexOf(order.order_status as (typeof steps)[number]) : -1;

  return (
    <div className="min-h-screen bg-slate-50 px-4 pt-32 pb-24 text-slate-900 sm:px-6 sm:pt-40 md:pt-48">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <div className="mb-2 inline-block rounded-full bg-blue-100/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#081F4D]">
            Order Tracking
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#081F4D] sm:text-4xl">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Enter your Order ID and the phone number used during checkout to view live status.
          </p>
        </div>

        {/* Lookup Card */}
        <div className="mt-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-[0_10px_30px_rgba(8,31,77,0.06)] sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Order ID *
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. 12 or #12"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-[#081F4D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Phone Number *
              </label>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit mobile number"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-[#081F4D] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-[#081F4D] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0A2660] disabled:opacity-50"
            >
              {loading ? "Checking..." : "Track Order"}
            </button>
          </form>

          {recentOrders.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <span className="text-xs font-semibold text-slate-500">
                Recent orders on this device:
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {recentOrders.map((ref) => (
                  <button
                    key={ref.id}
                    type="button"
                    onClick={() => {
                      setOrderId(String(ref.id));
                      setPhone(ref.phone);
                      performTrack(String(ref.id), ref.phone);
                    }}
                    className="rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1 text-xs font-bold text-[#081F4D] transition hover:bg-blue-100"
                  >
                    Order #{ref.id}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Tracked Order Details */}
        {order && (
          <div className="mt-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-[0_12px_36px_rgba(8,31,77,0.08)] sm:p-8 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-extrabold text-[#081F4D]">Order #{order.id}</h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      order.order_status === "Placed"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : order.order_status === "Shipped"
                        ? "bg-sky-50 text-sky-700 border border-sky-200"
                        : order.order_status === "Delivered"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    ● {order.order_status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Placed on{" "}
                  {new Date(order.created_at).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-xl font-black text-[#081F4D]">
                  ₹{(parseFloat(String(order.total_amount)) || 0).toLocaleString("en-IN")}
                </div>
                <div className="text-xs text-slate-500">
                  Delivery:{" "}
                  <strong
                    className={
                      Number(order.delivery_charge || 0) === 0
                        ? "text-emerald-600"
                        : "text-slate-700"
                    }
                  >
                    {Number(order.delivery_charge || 0) === 0
                      ? "Free"
                      : `₹${Number(order.delivery_charge).toLocaleString("en-IN")}`}
                  </strong>
                </div>
              </div>
            </div>

            {/* Status Progress Bar */}
            {order.order_status === "Cancelled" ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm font-semibold text-red-700">
                This order has been cancelled.
              </div>
            ) : (
              <div className="py-2">
                <div className="grid grid-cols-3 gap-2">
                  {steps.map((step, idx) => {
                    const completed = currentStepIndex >= idx;
                    return (
                      <div key={step} className="flex flex-col items-center text-center">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition ${
                            completed
                              ? "bg-[#081F4D] text-white shadow-md"
                              : "border-2 border-slate-200 bg-slate-50 text-slate-400"
                          }`}
                        >
                          {completed ? "✓" : idx + 1}
                        </div>
                        <span
                          className={`mt-2 text-xs font-bold ${
                            completed ? "text-[#081F4D]" : "text-slate-400"
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recipient & Address */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl border border-blue-100 bg-slate-50/70 p-4 text-sm">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Recipient
                </p>
                <p className="mt-1 font-bold text-[#081F4D]">{order.username}</p>
                <p className="text-xs text-slate-600">Phone: {order.phone}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Payment Method
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {order.payment_method || "Cash on Delivery"}
                </p>
              </div>
              <div className="sm:col-span-2 border-t border-slate-200/70 pt-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Delivery Address
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800 whitespace-pre-line">
                  {order.address}
                </p>
              </div>
            </div>

            {/* Ordered Items */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Ordered Items ({items.length})
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((it, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/50 p-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getImageUrl(it.image)}
                      alt={it.name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#081F4D]">{it.name}</div>
                      <div className="text-xs text-slate-500">Model: {it.model}</div>
                      <div className="mt-0.5 text-xs font-semibold text-slate-700">
                        Qty: {it.quantity} × ₹{(Number(it.price) || 0).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <Link
                href="/products"
                className="rounded-full border border-blue-200 bg-blue-50/70 px-6 py-2.5 text-xs font-bold text-[#081F4D] transition hover:bg-blue-100"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 px-4 pt-32 pb-24 text-center text-slate-600">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
