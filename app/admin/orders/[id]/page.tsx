"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { api, Order, OrderItem, getImageUrl } from "@/lib/api";
import { toast } from "sonner";

export default function AdminOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = Number(params?.id);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    const fetchOrder = async () => {
      try {
        const data = await api.getOrderById(orderId);
        setOrder(data);
      } catch (err) {
        const e = err as Error;
        toast.error(e.message || "Failed to load order.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const handleUpdateStatus = async (newStatus: "Shipped" | "Delivered" | "Cancelled") => {
    if (!order) return;
    if (
      newStatus === "Cancelled" &&
      !confirm(`Are you sure you want to cancel Order #${order.id}?`)
    ) {
      return;
    }

    setUpdating(true);
    try {
      await api.updateOrderStatus(order.id, newStatus);
      const refreshed = await api.getOrderById(order.id);
      setOrder(refreshed);
      toast.success(`Order #${order.id} marked as ${newStatus}.`);
    } catch (err) {
      const e = err as Error;
      toast.error(e.message || "Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!order) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete Order #${order.id}? This cannot be undone.`
      )
    ) {
      return;
    }

    setUpdating(true);
    try {
      await api.deleteOrder(order.id);
      toast.success(`Order #${order.id} deleted permanently.`);
      router.push("/admin?tab=orders");
    } catch (err) {
      const e = err as Error;
      toast.error(e.message || "Failed to delete order.");
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["admin"]}>
        <div className="flex min-h-[70vh] items-center justify-center">
          <p className="text-gray-600">Loading order...</p>
        </div>
      </ProtectedRoute>
    );
  }

  if (!order) {
    return (
      <ProtectedRoute allowedRoles={["admin"]}>
        <div className="mx-auto max-w-4xl p-6 pt-28">
          <p className="text-red-600 font-semibold">Order not found.</p>
          <Link href="/admin?tab=orders" className="mt-2 inline-block text-blue-600 underline text-sm">
            ← Back to Orders
          </Link>
        </div>
      </ProtectedRoute>
    );
  }

  const items: OrderItem[] = Array.isArray(order.items_json)
    ? order.items_json
    : typeof order.items_json === "string"
    ? JSON.parse(order.items_json)
    : [];

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="mx-auto max-w-4xl p-6 pt-28 sm:pt-32 pb-20 text-slate-900">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <h1 className="text-2xl font-bold text-[#081F4D]">Order #{order.id} Details</h1>
          <Link href="/admin?tab=orders" className="text-sm font-semibold text-blue-600 hover:underline">
            ← Back to Orders
          </Link>
        </div>

        <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-md space-y-6">
          {/* Header: Status & Total */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="font-extrabold text-[#081F4D] text-base">Order Status:</span>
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
            <div className="text-left sm:text-right">
              <div className="text-xl font-black text-[#081F4D]">
                ₹{(parseFloat(String(order.total_amount)) || 0).toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-slate-500">
                Placed on:{" "}
                {new Date(order.created_at).toLocaleString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>

          {/* Customer, Payment & Shipping Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl border border-blue-100 bg-slate-50/70 p-4 text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer</p>
              <p className="mt-1 font-bold text-[#081F4D]">{order.username}</p>
              <p className="text-xs text-slate-600">{order.user_email}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Contact & Payment</p>
              <p className="mt-1 text-slate-800">
                <strong>Phone:</strong> {order.phone}
              </p>
              <p className="text-slate-800">
                <strong>Payment:</strong> {order.payment_method || "Cash on Delivery"}
              </p>
            </div>
            <div className="sm:col-span-2 border-t border-slate-200/70 pt-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Complete Shipping Address
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800 whitespace-pre-line">
                {order.address}
              </p>
            </div>
          </div>

          {/* Items List */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-3">
              Ordered Items ({items.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 rounded-2xl bg-blue-50/60 p-3.5 border border-blue-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getImageUrl(it.image)}
                    alt={it.name}
                    className="h-16 w-16 shrink-0 object-contain rounded-xl bg-white border border-slate-200 p-1"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm text-[#081F4D] truncate">
                      {it.name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {it.brand ? `${it.brand} • ` : ""}Model: {it.model}
                    </span>
                    <span className="mt-1 text-xs font-semibold text-slate-700">
                      Qty: {it.quantity} × ₹{(Number(it.price) || 0).toLocaleString("en-IN")} ={" "}
                      <strong className="text-[#081F4D]">
                        ₹{((Number(it.price) || 0) * (Number(it.quantity) || 1)).toLocaleString("en-IN")}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap gap-2.5">
              {order.order_status === "Placed" && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus("Shipped")}
                  disabled={updating}
                  className="rounded-full bg-sky-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-sky-500 disabled:opacity-50"
                >
                  {updating ? "Updating..." : "Mark as Shipped"}
                </button>
              )}
              {order.order_status === "Shipped" && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus("Delivered")}
                  disabled={updating}
                  className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                >
                  {updating ? "Updating..." : "Mark as Delivered"}
                </button>
              )}
              {(order.order_status === "Placed" || order.order_status === "Shipped") && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus("Cancelled")}
                  disabled={updating}
                  className="rounded-full border border-amber-300 bg-amber-50 px-5 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                >
                  Cancel Order
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleDeleteOrder}
              disabled={updating}
              className="rounded-full border border-red-200 bg-red-50 px-5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
            >
              Delete Order Permanently
            </button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
