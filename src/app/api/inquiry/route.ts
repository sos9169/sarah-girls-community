import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

import type { CustomerOrderRecord } from "@/lib/product-types";

const ORDERS_PATH = path.join(process.cwd(), "data", "customer-orders.json");

declare global {
  // eslint-disable-next-line no-var
  var __sgcOrdersMemory: CustomerOrderRecord[] | undefined;
}

async function readOrders(): Promise<CustomerOrderRecord[]> {
  if (globalThis.__sgcOrdersMemory) {
    return globalThis.__sgcOrdersMemory;
  }
  try {
    const raw = await fs.readFile(ORDERS_PATH, "utf-8");
    const parsed = JSON.parse(raw) as CustomerOrderRecord[];
    globalThis.__sgcOrdersMemory = parsed;
    return parsed;
  } catch {
    globalThis.__sgcOrdersMemory = [];
    return [];
  }
}

async function writeOrders(orders: CustomerOrderRecord[]): Promise<void> {
  globalThis.__sgcOrdersMemory = orders;
  try {
    await fs.mkdir(path.dirname(ORDERS_PATH), { recursive: true });
    await fs.writeFile(ORDERS_PATH, JSON.stringify(orders, null, 2), "utf-8");
  } catch {
    // ignore read-only fs on serverless
  }
}

export async function GET() {
  const orders = await readOrders();
  return NextResponse.json({ ok: true, orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CustomerOrderRecord>;
    const existing = await readOrders();

    const newOrder: CustomerOrderRecord = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      productSlug: body.productSlug || "",
      productTitle: body.productTitle || "طلب ملابس",
      price: Number(body.price) || 0,
      size: body.size || "M",
      color: body.color || "وردي بلاش",
      quantity: Number(body.quantity) || 1,
      customerName: body.customerName || "عميلة سارة",
      customerPhone: body.customerPhone || "",
      customerCity: body.customerCity || "",
      customerAddress: body.customerAddress || "",
      notes: body.notes || "",
      status: "new",
      createdAt: new Date().toISOString(),
    };

    existing.unshift(newOrder);
    await writeOrders(existing);

    return NextResponse.json({ ok: true, order: newOrder, orders: existing });
  } catch {
    return NextResponse.json(
      { ok: false, error: "تعذر حفظ الطلب" },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: CustomerOrderRecord["status"];
    };
    const orders = await readOrders();
    const idx = orders.findIndex((o) => o.id === body.id);
    if (idx !== -1 && body.status) {
      orders[idx].status = body.status;
      await writeOrders(orders);
    }
    return NextResponse.json({ ok: true, orders });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json()) as { id?: string; clearAll?: boolean };
    if (body.clearAll) {
      await writeOrders([]);
      return NextResponse.json({ ok: true, orders: [] });
    }
    const orders = await readOrders();
    const filtered = orders.filter((o) => o.id !== body.id);
    await writeOrders(filtered);
    return NextResponse.json({ ok: true, orders: filtered });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
