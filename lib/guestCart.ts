import { CartItem, Product } from "@/lib/api";

const GUEST_CART_KEY = "hawkeye_guest_cart";

export function getGuestCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function getGuestCartCount(): number {
  return getGuestCart().length;
}

export function addToGuestCart(product: Product, quantity = 1): CartItem[] {
  const items = getGuestCart();
  const productId = Number(product.id);
  const qty = Math.max(1, Number(quantity) || 1);
  const existingIndex = items.findIndex((i) => Number(i.product_id) === productId);

  if (existingIndex >= 0) {
    items[existingIndex] = {
      ...items[existingIndex],
      quantity: (items[existingIndex].quantity || 1) + qty,
    };
  } else {
    items.unshift({
      cart_id: productId,
      product_id: productId,
      quantity: qty,
      name: product.name,
      model: product.model,
      brand: product.brand,
      category: product.category,
      type: product.type || "Standard",
      price: product.price,
      image: product.image,
    });
  }

  saveGuestCart(items);
  return items;
}

export function incrementGuestCartItem(cartId: number): CartItem[] {
  const items = getGuestCart().map((item) =>
    item.cart_id === cartId ? { ...item, quantity: (item.quantity || 1) + 1 } : item
  );
  saveGuestCart(items);
  return items;
}

export function decrementGuestCartItem(cartId: number): CartItem[] {
  const items = getGuestCart()
    .map((item) =>
      item.cart_id === cartId ? { ...item, quantity: (item.quantity || 1) - 1 } : item
    )
    .filter((item) => item.quantity > 0);
  saveGuestCart(items);
  return items;
}

export function removeGuestCartItem(cartId: number): CartItem[] {
  const items = getGuestCart().filter((item) => item.cart_id !== cartId);
  saveGuestCart(items);
  return items;
}

export function clearGuestCart(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GUEST_CART_KEY);
}

export type GuestOrderRef = {
  id: number;
  phone: string;
  created_at?: string;
};

const GUEST_ORDERS_KEY = "hawkeye_guest_orders";

export function getGuestOrderRefs(): GuestOrderRef[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestOrderRef(ref: GuestOrderRef): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getGuestOrderRefs().filter((item) => item.id !== ref.id);
    const updated = [ref, ...existing].slice(0, 10);
    localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}
