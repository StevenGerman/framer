const { test, expect } = require('@playwright/test');

test.describe('Cerrajería Gonzalito - Landing Page', () => {
  
  test('la página carga correctamente', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await expect(page).toHaveTitle(/Cerrajería Gonzalito/);
  });

  test('el hero tiene el título principal', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await expect(page.locator('h1')).toContainText('Llaves y cerraduras');
  });

  test('el botón de WhatsApp existe y es visible', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const whatsappBtn = page.locator('a[href*="wa.me"]').first();
    await expect(whatsappBtn).toBeVisible();
  });

  test('la llave 3D está presente en el hero', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const llave = page.locator('.key-card');
    await expect(llave).toBeVisible();
    await expect(llave.locator('.key-closed')).toHaveAttribute('src', 'assets/Gemini_Generated_Image_b0960a9b10c5cd6e.png');
    await expect(llave.locator('.key-open')).toHaveAttribute('src', 'assets/Gemini_Generated_Image_b0960a9b10c5cd6e (1).png');
    await expect.poll(() => llave.locator('.key-open').evaluate((image) => image.naturalWidth > 0)).toBe(true);
    await llave.click();
    await expect(llave).toHaveClass(/is-open/);
    await expect(llave).toHaveAttribute('aria-pressed', 'true');
  });

  test('hay al menos 4 tarjetas de servicio', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const servicios = page.locator('.service-card');
    await expect(servicios).toHaveCount(4);
  });

  test('el formulario tiene todos los campos requeridos', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await expect(page.locator('#nombre')).toBeVisible();
    await expect(page.locator('#telefono')).toBeVisible();
    await expect(page.locator('#servicio')).toBeVisible();
    await expect(page.locator('#descripcion')).toBeVisible();
  });

  test('el footer tiene información de contacto', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await expect(page.locator('footer')).toContainText('Nogoyá');
    await expect(page.locator('footer')).toContainText('Entre Ríos');
  });

  test('el mapa interactivo señala Contin esquina Lavalle', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const mapSection = page.locator('#como-llegar');
    await expect(mapSection).toBeVisible();
    await expect(mapSection).toContainText('calle Contín y Lavalle');
    await expect(mapSection.locator('.map-title')).toHaveText('Nogoyá');
    await expect(mapSection.locator('.map-legend')).toContainText('Calles');
    await expect(mapSection.locator('.map-legend')).toContainText('Vías');
    await expect(mapSection.locator('.map-legend')).toContainText('Plazas');
    await expect(mapSection.locator('.map-legend')).toContainText('Cerrajería Gonzalito');
    await expect(mapSection.locator('#map-frame')).toHaveCSS('width', `${page.viewportSize().width}px`);
    await expect(mapSection.locator('#map')).toBeVisible();
    await expect(mapSection.locator('#place-card')).toBeHidden();
    const marker = mapSection.locator('.map-marker');
    await expect(marker).toBeVisible({ timeout: 20000 });
    await expect(marker.locator('.marker-drop')).toHaveCSS('width', '80px');
    await expect(marker.locator('img')).toHaveAttribute('src', 'assets/logomaps.jpg');
    await expect.poll(() => marker.locator('img').evaluate((image) => image.naturalWidth > 0)).toBe(true);
    if (page.viewportSize().width <= 900) {
      await mapSection.locator('#map').scrollIntoViewIfNeeded();
      await marker.focus({ preventScroll: true });
      await page.keyboard.press('Enter');
    } else {
      await marker.click();
    }
    await expect(mapSection.locator('#place-card')).toBeVisible();
    await expect(mapSection.locator('#place-card')).toContainText('Cerrajería Gonzalito');
    await expect(mapSection.locator('#place-card')).toContainText('Contín y Lavalle');
    await expect(mapSection.locator('#place-card')).toContainText('domingos: urgencias');
    await expect(mapSection.locator('#place-card a[href="tel:+543435509324"]')).toHaveText('Llamar');
    await expect(mapSection.locator('#place-card a[href*="google.com/maps/dir"]')).toHaveText('Cómo llegar');
    const closeButton = mapSection.locator('#place-card-close');
    await closeButton.focus({ preventScroll: true });
    await page.keyboard.press('Enter');
    await expect(mapSection.locator('#place-card')).toBeHidden();
  });

  test('el marcador no rebota con movimiento reducido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const marker = page.locator('.map-marker');
    await expect(marker).toBeVisible({ timeout: 20000 });
    await expect(marker.locator('.marker-drop')).toHaveCSS('animation-name', 'none');
  });

  test('la página es responsive en móvil', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const hero = page.locator('.hero');
    await expect(hero).toBeVisible();
  });

  test('tomar captura de pantalla para revisión visual', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await page.screenshot({ path: 'tests/screenshots/landing-page.png', fullPage: true });
  });
});
