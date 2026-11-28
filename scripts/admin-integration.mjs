import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, "data");
const PORT = 3013;
const BASE = "http://127.0.0.1:" + PORT;
const FILES = ["product-admin-store.json", "customer-orders.json", "product-admin-store.snapshot.json"];
const originals = new Map();
let server;
let cookie = "";
let passed = 0;
let latestServerLogs = "";

async function backupFiles() {
  for (const name of FILES) {
    try {
      originals.set(name, await fs.readFile(path.join(DATA_DIR, name)));
    } catch {
      originals.set(name, null);
    }
  }
}

async function restoreFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  for (const [name, contents] of originals) {
    const target = path.join(DATA_DIR, name);
    if (contents === null) await fs.rm(target, { force: true });
    else await fs.writeFile(target, contents);
  }
}

function pass(label) {
  passed++;
  console.log("  ✓ " + label);
}

async function api(route, method = "GET", payload, auth = true) {
  const headers = {};
  if (auth && cookie) headers.Cookie = cookie;
  let body;
  if (payload instanceof FormData) body = payload;
  else if (payload !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(payload);
  }
  const response = await fetch(BASE + route, { method, headers, body });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(method + " " + route + " returned non-JSON HTTP " + response.status + ": " + text.slice(0, 180) + "\nServer logs:\n" + latestServerLogs.slice(-2400));
  }
  return { response, data };
}

function ok(result, label) {
  assert.equal(result.response.ok, true, label + ": HTTP " + result.response.status + " " + JSON.stringify(result.data));
  assert.equal(result.data && result.data.ok, true, label + ": " + JSON.stringify(result.data));
  pass(label);
  return result.data;
}

function products(data) {
  return [...(data.visibleProducts || []), ...(data.hiddenProducts || [])];
}

async function waitForServer(logs) {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error("Next server exited: " + logs());
    try {
      const response = await fetch(BASE + "/api/health");
      if (response.ok) return;
    } catch {
      // The production server is still starting.
    }
    await delay(400);
  }
  throw new Error("Timed out waiting for Next server: " + logs());
}

await backupFiles();
try {
  const env = {
    ...process.env,
    ADMIN_SESSION_SECRET: "local-admin-integration-test-secret-123456",
    KV_REST_API_URL: "",
    KV_REST_API_TOKEN: "",
    UPSTASH_REDIS_REST_URL: "",
    UPSTASH_REDIS_REST_TOKEN: "",
    VERCEL: "",
    NEXT_TELEMETRY_DISABLED: "1",
  };
  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  const build = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: ROOT,
    env,
    stdio: "inherit",
  });
  if (build.status !== 0) {
    throw new Error("Next production build failed with exit code " + build.status);
  }

  server = spawn(
    process.execPath,
    [nextBin, "start", "-p", String(PORT)],
    { cwd: ROOT, env, stdio: ["ignore", "pipe", "pipe"] },
  );
  let logs = "";
  server.stdout.on("data", (chunk) => {
    logs += chunk.toString();
    latestServerLogs = logs;
  });
  server.stderr.on("data", (chunk) => {
    logs += chunk.toString();
    latestServerLogs = logs;
  });
  await waitForServer(() => logs.slice(-1800));

  const homeResponse = await fetch(BASE + "/");
  assert.equal(homeResponse.status, 200, "storefront should render successfully");
  const homeHtml = await homeResponse.text();
  assert.ok(homeHtml.includes("editorial-hero"), "storefront should use the editorial hero");
  assert.ok(!homeHtml.includes("runway-ring-3d"), "storefront should not render the rotating carousel");
  assert.ok(homeHtml.includes('aria-expanded="false"'), "mobile navigation should expose its collapsed state");
  pass("renders the editorial storefront with accessible mobile navigation");

  const rejected = await api("/api/admin/login", "POST", { password: "invalid-test-password" }, false);
  assert.equal(rejected.response.status, 401);
  pass("rejects invalid admin password");
  const unauthorized = await api("/api/admin/products", "GET", undefined, false);
  assert.equal(unauthorized.response.status, 401);
  pass("protects admin APIs");

  const loginResult = await api("/api/admin/login", "POST", { password: "241001" }, false);
  ok(loginResult, "admin login (241001)");
  cookie = (loginResult.response.headers.getSetCookie?.()[0] ?? loginResult.response.headers.get("set-cookie") ?? "").split(";")[0];
  assert.ok(cookie, "login must set an HTTP-only session cookie");

  const initial = ok(await api("/api/admin/products"), "load admin dashboard");
  const originalStats = initial.stats;
  const stamp = String(Date.now());
  const title = "جاكت اختبار " + stamp;
  const created = ok(await api("/api/admin/products", "POST", {
    title,
    titleEn: "QA Jacket " + stamp,
    category: "outerwear",
    collectionName: "مجموعة الاختبار",
    price: 1250,
    oldPrice: 1500,
    sizes: ["S", "M"],
    colors: [{ name: "أسود", nameEn: "Black", hex: "#111111" }],
    fabric: "جلد",
    stockCount: 8,
    description: "منتج اختبار تلقائي",
    imageUrls: [],
    status: "published",
  }), "add product");
  let product = products(created).find((item) => item.title === title);
  assert.ok(product, "new product should be returned");
  const slug = product.slug;

  ok(await api("/api/admin/products/" + encodeURIComponent(slug), "PUT", {
    title: "جاكت اختبار بعد التعديل",
    price: 1199,
    stockCount: 3,
    inStock: true,
    colors: [
      { name: "أزرق", nameEn: "Blue", hex: "#2255cc" },
      { name: "أسود", nameEn: "Black", hex: "#111111" },
    ],
  }), "edit title, price, stock, and colors");
  let current = ok(await api("/api/admin/products"), "reload edited product");
  product = products(current).find((item) => item.slug === slug);
  assert.equal(product.title, "جاكت اختبار بعد التعديل");
  assert.equal(product.price, 1199);
  assert.equal(product.stockCount, 3);
  assert.equal(product.colors[0].hex, "#2255cc");
  pass("edited fields persist across requests");

  ok(await api("/api/admin/products", "PATCH", { slug, status: "draft" }), "set product to draft");
  current = ok(await api("/api/admin/products"), "reload product status");
  assert.equal(products(current).find((item) => item.slug === slug).status, "draft");
  ok(await api("/api/admin/products", "PATCH", { slug, status: "published" }), "publish product");

  ok(await api("/api/products/" + encodeURIComponent(slug) + "/analytics", "POST", { metric: "views" }, false), "record product view");
  current = ok(await api("/api/admin/products"), "read product analytics");
  assert.equal(products(current).find((item) => item.slug === slug).analytics.views, 1);
  ok(await api("/api/track", "POST", { type: "visit", path: "/" }, false), "record visit");
  ok(await api("/api/track", "POST", { type: "whatsapp_click", slug, path: "/#" + slug }, false), "record WhatsApp interaction");
  current = ok(await api("/api/admin/products"), "read visit and interaction totals");
  assert.equal(current.stats.siteVisits, originalStats.siteVisits + 1);
  assert.equal(current.stats.whatsappClicks, originalStats.whatsappClicks + 1);

  ok(await api("/api/admin/products", "PATCH", { newCategoryLabel: "قسم اختبار " + stamp }), "add custom category");
  current = ok(await api("/api/admin/products"), "reload custom category");
  assert.ok(current.customCategories.some((item) => item.label.includes(stamp)));
  ok(await api("/api/admin/products", "PATCH", { siteSettings: { brandName: "QA Store " + stamp } }), "save site settings");
  current = ok(await api("/api/admin/products"), "reload site settings");
  assert.equal(current.siteSettings.brandName, "QA Store " + stamp);
  ok(await api("/api/admin/products", "PATCH", { selectedBrandLogo: "/logos/logo_concept_1_club.jpg" }), "change logo");

  const order = ok(await api("/api/inquiry", "POST", {
    productSlug: slug,
    productTitle: "QA test product",
    price: 1199,
    size: "M",
    color: "Blue",
    quantity: 1,
    customerName: "QA " + stamp,
    customerPhone: "01000000000",
    customerCity: "Test City",
    customerAddress: "Local integration test",
  }, false), "create test order");
  const orderId = order.order.id;
  let orders = ok(await api("/api/inquiry", "GET", undefined, false), "read orders").orders;
  assert.ok(orders.some((item) => item.id === orderId));
  ok(await api("/api/inquiry", "PATCH", { id: orderId, status: "confirmed" }, false), "update order status");
  orders = ok(await api("/api/inquiry", "GET", undefined, false), "reload order").orders;
  assert.equal(orders.find((item) => item.id === orderId).status, "confirmed");
  ok(await api("/api/inquiry", "DELETE", { id: orderId }, false), "delete test order");

  const form = new FormData();
  form.set("file", new Blob(["title,titleEn,price,stockCount\nImported QA " + stamp + ",Imported QA " + stamp + ",500,4"], { type: "text/csv" }), "admin-qa.csv");
  current = ok(await api("/api/admin/products/import", "POST", form), "import products from CSV");
  const imported = products(current).find((item) => item.title === "Imported QA " + stamp);
  assert.ok(imported, "CSV should create a product");

  ok(await api("/api/admin/products", "PATCH", { resetAnalytics: true }), "reset analytics");
  current = ok(await api("/api/admin/products"), "verify analytics reset");
  assert.equal(current.stats.siteVisits, 0);
  assert.equal(current.stats.whatsappClicks, 0);
  assert.equal(current.liveActivity.length, 0);

  ok(await api("/api/admin/rollback", "POST", { action: "create_snapshot" }), "create snapshot");
  ok(await api("/api/admin/products/" + encodeURIComponent(slug), "PUT", { price: 777 }), "mutate product after snapshot");
  ok(await api("/api/admin/rollback", "POST", { action: "restore_snapshot" }), "restore snapshot");
  current = ok(await api("/api/admin/products"), "verify snapshot data");
  assert.equal(products(current).find((item) => item.slug === slug).price, 1199);
  ok(await api("/api/admin/rollback", "POST", { action: "factory_reset" }), "factory reset isolated test store");
  ok(await api("/api/admin/rollback", "POST", { action: "restore_snapshot" }), "restore snapshot after factory reset");

  for (const target of [slug, imported.slug]) {
    ok(await api("/api/admin/products", "DELETE", { slug: target }), "delete test product " + target);
  }
  current = ok(await api("/api/admin/products"), "verify product deletion");
  assert.ok(!products(current).some((item) => item.slug === slug || item.slug === imported.slug));

  const tempPassword = "QApass-" + stamp + "-local";
  ok(await api("/api/admin/products", "PATCH", { newPassword: tempPassword }), "change admin password temporarily");
  const oldPassword = await api("/api/admin/login", "POST", { password: "241001" }, false);
  assert.equal(oldPassword.response.status, 401);
  const newPassword = await api("/api/admin/login", "POST", { password: tempPassword }, false);
  ok(newPassword, "log in with temporary password");

  ok(await api("/api/admin/login", "DELETE"), "admin logout");
  cookie = "";
  const afterLogout = await api("/api/admin/products", "GET", undefined, false);
  assert.equal(afterLogout.response.status, 401);
  pass("reject admin API access after logout");

  const translated = ok(await api("/api/translate", "POST", {
    title: "جاكت جلد",
    collectionName: "كولكشن سارة",
    fabric: "جلد صناعي",
    description: "جاكت جلد جديد",
    discountBadge: "جديد",
  }, false), "translate Arabic product details");
  assert.ok(translated.titleEn && translated.descriptionEn);

  console.log("\n✅ Admin integration checks passed: " + passed);
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await Promise.race([new Promise((resolve) => server.once("exit", resolve)), delay(5000)]);
  }
  await restoreFiles();
}
