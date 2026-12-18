import { expect, test, type Page } from '@playwright/test';

async function assertAllImagesLoaded(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  const brokenImages = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    return imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src);
  });
  expect(brokenImages).toEqual([]);
}

async function signInAsAdmin(page: Page): Promise<void> {
  await page.goto('/admin/login');
  await page.fill('#email', 'admin@phoneprice.test');
  await page.fill('#password', 'Admin@12345');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/admin(\/dashboard)?$/);
  await expect(page.locator('h1')).toContainText('Dashboard Overview');
}

test.describe('Backend API & Security Checks', () => {
  test('REST API endpoints return valid seeded phones, brands, photos, and camera sensors', async ({ request }) => {
    const loginPageRes = await request.get('/admin/login');
    expect(loginPageRes.status()).toBe(200);
    expect(loginPageRes.headers()['x-frame-options']).toBe('DENY');
    expect(loginPageRes.headers()['content-security-policy']).toContain("frame-ancestors 'none'");

    const healthRes = await request.get('/api/v1/health');
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.success).toBe(true);
    expect(healthJson.data.status).toBe('ok');

    const brandsRes = await request.get('/api/v1/brands');
    expect(brandsRes.status()).toBe(200);
    const brandsJson = await brandsRes.json();
    expect(brandsJson.data.length).toBe(9);
    for (const brand of brandsJson.data) {
      expect(brand.logoUrl).toBeTruthy();
      const logoRes = await request.get(brand.logoUrl);
      expect(logoRes.status()).toBe(200);
    }

    const phonesRes = await request.get('/api/v1/phones?sort=price_asc&per_page=30');
    expect(phonesRes.status()).toBe(200);
    const phonesJson = await phonesRes.json();
    expect(phonesJson.data.total).toBe(10);
    expect(phonesJson.data.items.length).toBe(10);

    const firstPhone = phonesJson.data.items[0];
    expect(firstPhone.primaryImage?.url).toContain('/storage/phones/');
    const imgRes = await request.get(firstPhone.primaryImage.url);
    expect(imgRes.status()).toBe(200);

    const detailRes = await request.get('/api/v1/phones/samsung-galaxy-s25-ultra');
    expect(detailRes.status()).toBe(200);
    const detailJson = await detailRes.json();
    expect(detailJson.data.detailedSpecification).toContain('[CAMERA SENSORS]');
    expect(detailJson.data.detailedSpecification).toContain('Samsung ISOCELL HP2');
    expect(detailJson.data.images.length).toBeGreaterThanOrEqual(2);
    expect(detailJson.data.shops.length).toBeGreaterThanOrEqual(2);

    const removedBannerApi = await request.get('/api/v1/banners');
    expect(removedBannerApi.status()).toBe(404);
  });
});

test.describe('Admin Dashboard & Storefront E2E (Playwright Chrome)', () => {
  test('guest routes redirect to admin login and reject bad password', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.goto('/phones');
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.fill('#email', 'admin@phoneprice.test');
    await page.fill('#password', 'WrongPassword999');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator('.alert-error')).toBeVisible();
  });

  test('admin can log in, inspect all admin pages, preview storefront, and sign out', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await signInAsAdmin(page);
    await assertAllImagesLoaded(page);

    // Confirm Hero Banners nav link is gone
    await expect(page.locator('aside .nav-list')).not.toContainText('Hero Banners');

    // Phones Catalog
    await page.click('a:has-text("Phones Catalog")');
    await expect(page).toHaveURL(/\/admin\/phones$/);
    await expect(page.locator('body')).toContainText('Galaxy S25 Ultra');
    await assertAllImagesLoaded(page);

    // Upload Phone Form labels
    await page.click('a:has-text("+ Upload Phone")');
    await expect(page).toHaveURL(/\/admin\/phones\/create$/);
    await expect(page.locator('label[for="price"]')).toContainText('Official Price');
    await expect(page.locator('label[for="discount_price"]')).toContainText('Unofficial Price');

    // Brands
    await page.click('a:has-text("Brands")');
    await expect(page).toHaveURL(/\/admin\/brands$/);
    await expect(page.locator('body')).toContainText('Samsung');
    await assertAllImagesLoaded(page);

    // Shop References
    await page.click('a:has-text("Shop References")');
    await expect(page).toHaveURL(/\/admin\/shops$/);
    await expect(page.locator('body')).toContainText('Verified');

    // Visitor Analytics
    await page.click('a:has-text("Visitor Analytics")');
    await expect(page).toHaveURL(/\/admin\/analytics$/);

    // Account Security (UUID binding)
    await page.click('a:has-text("Account Security")');
    await expect(page).toHaveURL(/\/admin\/users\/[0-9a-f-]{36}\/edit$/);

    // Storefront Preview (protected by admin auth)
    await page.goto('/phones');
    await expect(page.locator('body')).toContainText('Galaxy S25 Ultra');
    await assertAllImagesLoaded(page);

    await page.goto('/phones/samsung-galaxy-s25-ultra');
    await expect(page.locator('h1')).toContainText('Galaxy S25 Ultra');
    await expect(page.locator('body')).toContainText('Available at Shops');
    await assertAllImagesLoaded(page);

    // Sign out & verify route protection restored
    await page.goto('/admin/dashboard');
    await page.click('button:has-text("Sign Out")');
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/admin\/login$/);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
