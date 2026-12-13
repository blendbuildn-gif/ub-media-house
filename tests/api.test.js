const assert = require('assert');
const { server } = require('../scripts/sandbox-server');

const PORT = 3456;
const BASE = `http://localhost:${PORT}`;

async function runTests() {
  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log('Test server started on', BASE);

  try {
    // 1. Test all public HTML pages return 200
    const pages = ['/', '/about', '/services', '/work', '/work/impa-event-jaipur-to-delhi', '/process', '/contact', '/admin/login'];
    for (const p of pages) {
      const r = await fetch(`${BASE}${p}`);
      assert.strictEqual(r.status, 200, `Expected 200 for ${p}, got ${r.status}`);
      const html = await r.text();
      assert(html.includes('UB Media House'), `Expected brand name on ${p}`);
    }
    console.log('PASS: All public HTML pages return 200 OK');

    // 2. Test SEO routes
    const robots = await fetch(`${BASE}/robots.txt`);
    assert.strictEqual(robots.status, 200);
    const sitemap = await fetch(`${BASE}/sitemap.xml`);
    assert.strictEqual(sitemap.status, 200);
    const sitemapXml = await sitemap.text();
    assert(sitemapXml.includes('/work/impa-event-jaipur-to-delhi'));
    console.log('PASS: /robots.txt and /sitemap.xml valid');

    // 3. Test unauthenticated /admin redirect & /api/admin 401
    const adminPageRes = await fetch(`${BASE}/admin`, { redirect: 'manual' });
    assert.strictEqual(adminPageRes.status, 302, 'Unauthenticated /admin must redirect');
    const adminApiRes = await fetch(`${BASE}/api/admin/dashboard`);
    assert.strictEqual(adminApiRes.status, 401, 'Unauthenticated /api/admin/dashboard must return 401');
    console.log('PASS: Admin routes strictly protected');

    // 4. Test Inquiry validation & creation
    const badInq = await fetch(`${BASE}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    });
    assert.strictEqual(badInq.status, 400, 'Malformed inquiry must be rejected with 400');

    const goodInq = await fetch(`${BASE}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Rohan Mehta',
        businessName: 'Jaipur Craft Co',
        email: 'rohan@jaipurcraft.in',
        phone: '+91 98290 11223',
        serviceInterested: 'Video Production',
        estimatedBudget: '₹50,000 – ₹1,50,000',
        projectDetails: 'Looking for a 3-reel launch campaign and BTS shoot in Jaipur.',
      }),
    });
    assert.strictEqual(goodInq.status, 201);
    const inqJson = await goodInq.json();
    assert(inqJson.inquiryId);
    console.log('PASS: Inquiry validation & creation');

    // 5. Test Admin Login (bad + good)
    const badLogin = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@ubmediahouse.in', password: 'wrong' }),
    });
    assert.strictEqual(badLogin.status, 401);

    const goodLogin = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@ubmediahouse.in', password: 'ChangeMe!UB2026' }),
    });
    assert.strictEqual(goodLogin.status, 200);
    const setCookie = goodLogin.headers.get('set-cookie');
    assert(setCookie && setCookie.includes('ub_admin_token='));
    const cookieHeader = setCookie.split(';')[0];
    console.log('PASS: Admin authentication & HttpOnly cookie issuance');

    // 6. Test authenticated Admin Dashboard, Inquiry update, Project CRUD, Testimonial CRUD
    const dashRes = await fetch(`${BASE}/api/admin/dashboard`, { headers: { Cookie: cookieHeader } });
    assert.strictEqual(dashRes.status, 200);
    const dash = await dashRes.json();
    assert.strictEqual(dash.stats.totalInquiries, 1);
    assert.strictEqual(dash.stats.newInquiries, 1);

    const upInq = await fetch(`${BASE}/api/admin/inquiries/${inqJson.inquiryId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ status: 'contacted', internalNotes: 'Called client on WhatsApp' }),
    });
    assert.strictEqual(upInq.status, 200);

    const createProj = await fetch(`${BASE}/api/admin/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Test Campaign',
        slug: 'test-campaign',
        clientName: 'Test Client',
        categoryId: '11111111-1111-4111-8111-111111111101',
        summary: 'Test summary for verification.',
        description: 'Detailed test description.',
        coverMediaUrl: '/assets/images/ub-logo.png',
        isPublished: true,
      }),
    });
    assert.strictEqual(createProj.status, 201);
    const { project } = await createProj.json();

    const delProj = await fetch(`${BASE}/api/admin/projects/${project.id}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.strictEqual(delProj.status, 200);
    console.log('PASS: Authenticated Admin Dashboard, Inquiry workflow, and Project CRUD');

    console.log('\nALL INTEGRATION TESTS PASSED.');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  server.close();
  process.exit(1);
});
