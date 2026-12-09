import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const FRONTEND_URL = process.env.VISUAL_BASE_URL || 'http://127.0.0.1:3099';
const OUT_DIR =
  '/Users/investaplaystudios/.gemini/antigravity/brain/adf1683b-eda9-49e4-929e-77deb96d6be8/visual-checks';

const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error('TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set');
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const slug = `phase62-launched-${Date.now()}`;

  // 1. Login via Next.js BFF
  const loginRes = await fetch(`${FRONTEND_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!loginRes.ok) {
    throw new Error(`BFF login failed: ${loginRes.status}`);
  }
  const cookies = loginRes.headers.getSetCookie();
  const cookieHeader = cookies.map((c) => c.split(';')[0]).join('; ');

  // 2. Create LAUNCHED project
  const createRes = await fetch(`${FRONTEND_URL}/api/admin/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      slug,
      name: 'Phase 6.2 Launched Test Enclave',
      location: 'YEIDA Sector 18',
      category: 'PLOTTED_DEVELOPMENT',
      lifecycleStatus: 'LAUNCHED',
      description: 'Controlled verification project for Phase 6.2.',
      overview: 'Controlled verification overview.',
      isFeatured: false,
      isFlagship: false,
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Create project failed: ${createRes.status}`);
  }
  const created = await createRes.json();
  const projectId = created.id;

  // 3. Upload a valid PDF brochure via BFF
  const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const form = new FormData();
  form.append(
    'file',
    new Blob([pdfBytes], { type: 'application/pdf' }),
    'phase62-brochure.pdf',
  );
  const uploadRes = await fetch(`${FRONTEND_URL}/api/admin/projects/media/upload`, {
    method: 'POST',
    headers: { Cookie: cookieHeader },
    body: form,
  });
  if (!uploadRes.ok) {
    throw new Error(`PDF upload failed: ${uploadRes.status}`);
  }
  const uploadedAsset = await uploadRes.json();

  // 4. Attach visible uploaded PDF + hidden PDF to project
  const docsRes = await fetch(`${FRONTEND_URL}/api/admin/projects/${projectId}/documents`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      documents: [
        {
          mediaId: uploadedAsset.id,
          title: 'Project Masterplan Brochure',
          downloadLabel: 'Download PDF Brochure',
          documentUrl: uploadedAsset.publicUrl,
          isVisible: true,
          sortOrder: 0,
        },
        {
          title: 'Hidden Internal Spec',
          downloadLabel: 'Hidden',
          documentUrl: 'https://cdn.example.com/hidden.pdf',
          isVisible: false,
          sortOrder: 1,
        },
      ],
    }),
  });
  if (!docsRes.ok) {
    throw new Error(`Update documents failed: ${docsRes.status}`);
  }

  // 5. Publish project (triggers Next.js revalidateTag + revalidatePath)
  const pubRes = await fetch(`${FRONTEND_URL}/api/admin/projects/${projectId}/publish`, {
    method: 'POST',
    headers: { Cookie: cookieHeader },
  });
  if (!pubRes.ok) {
    throw new Error(`Publish failed: ${pubRes.status}`);
  }

  // 6. Verify with Playwright
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // Check Flagship section on homepage
    await page.goto(`${FRONTEND_URL}/`, { waitUntil: 'networkidle' });
    const flagshipLink = page.locator(`#flagship a[href="/projects/${slug}"]`).first();
    await flagshipLink.waitFor({ state: 'visible', timeout: 10000 });

    // Navigate to /projects/[slug]
    await page.goto(`${FRONTEND_URL}/projects/${slug}`, { waitUntil: 'networkidle' });
    const aside = page.locator('main aside').first();
    await aside.getByText('Download Brochure').waitFor({ state: 'visible' });
    await aside.getByText('Project Masterplan Brochure').waitFor({ state: 'visible' });

    // Hidden brochure must NOT appear
    const hiddenCount = await aside.getByText('Hidden Internal Spec').count();
    if (hiddenCount !== 0) {
      throw new Error('Hidden brochure was rendered!');
    }

    // Verify PDF link responds 200 application/pdf
    const pdfHref = await aside
      .locator('a', { hasText: 'Project Masterplan Brochure' })
      .getAttribute('href');
    if (!pdfHref) {
      throw new Error('Missing PDF href');
    }
    const pdfCheck = await fetch(pdfHref);
    if (!pdfCheck.ok || !pdfCheck.headers.get('content-type')?.includes('application/pdf')) {
      throw new Error(`PDF download check failed: ${pdfCheck.status}`);
    }

    // Screenshot Development Details card with brochure (Desktop)
    await aside.scrollIntoViewIfNeeded();
    await aside.screenshot({ path: join(OUT_DIR, 'phase62-brochure-desktop.png') });

    // Mobile screenshot
    await page.setViewportSize({ width: 390, height: 844 });
    await aside.scrollIntoViewIfNeeded();
    await aside.screenshot({ path: join(OUT_DIR, 'phase62-brochure-mobile.png') });

    // Unrelated project must NOT show this brochure
    await page.goto(`${FRONTEND_URL}/projects/yeida-sector-18-residential-plots`, {
      waitUntil: 'networkidle',
    });
    const unrelatedBrochureCount = await page
      .locator('main aside')
      .first()
      .getByText('Project Masterplan Brochure')
      .count();
    if (unrelatedBrochureCount !== 0) {
      throw new Error('Brochure leaked onto unrelated project page!');
    }

    await context.close();
    console.log(
      JSON.stringify({
        verified: true,
        slug,
        projectId,
        uploadedAssetId: uploadedAsset.id,
        storageKey: uploadedAsset.storageKey,
        pdfHref,
      }),
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
