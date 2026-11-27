import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

async function runTests() {
  console.log("🚀 Starting Sarah Girls Community Automated Test Suite...\n");
  let passed = 0;

  // Test 1: Essential Project Files & Architecture
  const requiredFiles = [
    "src/app/globals.css",
    "src/app/page.tsx",
    "src/app/admin/page.tsx",
    "src/app/admin/login/page.tsx",
    "src/middleware.ts",
    "src/lib/admin-auth.ts",
    "src/lib/admin-product-store.ts",
    "src/lib/site-data.ts",
    "src/app/api/health/route.ts",
    "src/app/api/admin/rollback/route.ts",
    "src/app/api/admin/products/route.ts",
    "src/app/api/inquiry/route.ts",
  ];

  for (const relPath of requiredFiles) {
    const fullPath = path.join(ROOT, relPath);
    const stat = await fs.stat(fullPath);
    assert.ok(stat.isFile(), `Missing required file: ${relPath}`);
  }
  console.log("  ✓ [Test 1] Core architecture & API route files verified.");
  passed++;

  // Test 2: Verify 7 Brand Logos exist in public/logos
  for (let i = 1; i <= 7; i++) {
    const files = await fs.readdir(path.join(ROOT, "public", "logos"));
    const match = files.some((f) => f.startsWith(`logo_concept_${i}_`));
    assert.ok(match, `Missing logo concept ${i} in public/logos`);
  }
  console.log("  ✓ [Test 2] All 7 creative brand logo assets verified in public/logos.");
  passed++;

  // Test 3: Verify Admin Security & Password (241001) + Hidden Public Links
  const authContent = await fs.readFile(
    path.join(ROOT, "src/lib/admin-auth.ts"),
    "utf-8",
  );
  assert.ok(
    authContent.includes("241001"),
    "Admin password must default to 241001",
  );

  const headerContent = await fs.readFile(
    path.join(ROOT, "src/components/site-header.tsx"),
    "utf-8",
  );
  assert.ok(
    !headerContent.includes('href="/admin"'),
    "Public header must NOT expose /admin link",
  );

  const footerContent = await fs.readFile(
    path.join(ROOT, "src/components/site-footer.tsx"),
    "utf-8",
  );
  assert.ok(
    !footerContent.includes('href="/admin"'),
    "Public footer must NOT expose /admin link",
  );
  console.log(
    "  ✓ [Test 3] Admin dashboard hidden from public UI and protected with 241001.",
  );
  passed++;

  // Test 4: Verify Social Links & Contact Number (01091286997, TikTok, Facebook)
  const siteDataContent = await fs.readFile(
    path.join(ROOT, "src/lib/site-data.ts"),
    "utf-8",
  );
  assert.ok(
    siteDataContent.includes("01091286997"),
    "Contact phone 01091286997 must be configured",
  );
  assert.ok(
    siteDataContent.includes("@girls.community4"),
    "TikTok handle @girls.community4 must be configured",
  );
  assert.ok(
    siteDataContent.includes("1A4nXUyZ7u"),
    "Facebook group URL must be configured",
  );
  console.log(
    "  ✓ [Test 4] Social links (TikTok, Facebook Group) & phone 01091286997 verified.",
  );
  passed++;

  // Test 5: Verify 3D CSS Engine & Responsive Utilities
  const cssContent = await fs.readFile(
    path.join(ROOT, "src/app/globals.css"),
    "utf-8",
  );
  assert.ok(
    cssContent.includes(".runway-ring-3d") &&
      cssContent.includes("preserve-3d") &&
      cssContent.includes("--color-blush"),
    "3D CSS animation classes and Blush Pink theme variables must be present",
  );
  console.log("  ✓ [Test 5] 3D CSS perspective engine & theme tokens verified.");
  passed++;

  console.log(`\n✅ All ${passed}/${passed} automated test suites passed!`);
}

runTests().catch((err) => {
  console.error("\n❌ Test Suite Failed:", err);
  process.exit(1);
});
