"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, Order, OrderItem } from "@/lib/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import { toast } from "sonner";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchOrders = async () => {
    try {
      const data = await api.getAllOrders();
      setOrders(data);
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (
    orderId: number,
    status: "Shipped" | "Delivered" | "Cancelled"
  ) => {
    if (
      status === "Cancelled" &&
      !confirm(`Are you sure you want to cancel Order #${orderId}?`)
    ) {
      return;
    }

    try {
      setUpdatingId(orderId);
      await api.updateOrderStatus(orderId, status);
      await fetchOrders();
      toast.success(`Order #${orderId} marked as ${status}.`);
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (orderId: number) => {
    if (
      !confirm(
        `Are you sure you want to permanently delete Order #${orderId}? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(orderId);
      await api.deleteOrder(orderId);
      await fetchOrders();
      toast.success(`Order #${orderId} deleted permanently.`);
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to delete order.");
    } finally {
      setUpdatingId(null);
    }
  };

  const renderOrderCard = (o: Order) => {
    const items: OrderItem[] = Array.isArray(o.items_json)
      ? o.items_json
      : typeof o.items_json === "string"
      ? JSON.parse(o.items_json)
      : [];
    return (
      <div
        key={o.id}
        className="rounded-3xl border border-blue-100 bg-white p-6 shadow-md transition hover:shadow-lg text-slate-900 mb-4"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-[#081F4D] text-base">Order #{o.id}</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  o.order_status === "Placed"
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : o.order_status === "Shipped"
                    ? "bg-sky-50 text-sky-700 border border-sky-200"
                    : o.order_status === "Delivered"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                ● {o.order_status}
              </span>
            </div>
            <div className="mt-1 text-xs text-slate-600">
              Customer: <strong className="text-slate-900">{o.username}</strong> ({o.user_email}) • Phone:{" "}
              <strong className="text-slate-900">{o.phone}</strong> • Payment:{" "}
              <strong className="text-slate-900">{o.payment_method || "Cash on Delivery"}</strong>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-lg font-black text-[#081F4D]">
              ₹{(parseFloat(String(o.total_amount)) || 0).toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              {new Date(o.created_at).toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {items.map((it, idx) => (
            <span
              key={idx}
              className="rounded-xl bg-blue-50/80 px-3 py-1.5 font-semibold text-[#081F4D] border border-blue-100"
            >
              {it.name} ({it.model}) × {it.quantity}
            </span>
          ))}
        </div>

        {/* Address & Actions */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600 pt-3 border-t border-slate-100">
          <div>
            <span className="font-bold text-slate-800">Shipping Address:</span> {o.address}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {o.order_status === "Placed" && (
              <button
                type="button"
                onClick={() => handleUpdateStatus(o.id, "Shipped")}
                disabled={updatingId === o.id}
                className="rounded-full bg-sky-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-sky-500 disabled:opacity-50"
              >
                {updatingId === o.id ? "Updating..." : "Mark as Shipped"}
              </button>
            )}

            {o.order_status === "Shipped" && (
              <button
                type="button"
                onClick={() => handleUpdateStatus(o.id, "Delivered")}
                disabled={updatingId === o.id}
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
              >
                {updatingId === o.id ? "Updating..." : "Mark as Delivered"}
              </button>
            )}

            {(o.order_status === "Placed" || o.order_status === "Shipped") && (
              <button
                type="button"
                onClick={() => handleUpdateStatus(o.id, "Cancelled")}
                disabled={updatingId === o.id}
                className="rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
              >
                Cancel Order
              </button>
            )}

            <button
              type="button"
              onClick={() => handleDeleteOrder(o.id)}
              disabled={updatingId === o.id}
              className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
            >
              Delete
            </button>

            <Link
              href={`/admin/orders/${o.id}`}
              className="rounded-full bg-gray-200 px-4 py-1.5 text-xs font-bold text-gray-800 hover:bg-gray-300"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-600">Loading orders...</p>
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="mx-auto max-w-6xl p-6 pt-28 sm:pt-32">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#081F4D]">All Orders</h1>
          <Link href="/admin?tab=orders" className="text-xs font-semibold text-blue-600 hover:underline">
            ← Back to Admin Dashboard
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-slate-600">No orders found.</p>
        ) : (
          orders.map(renderOrderCard)
        )}
      </div>
    </ProtectedRoute>
  );
}
