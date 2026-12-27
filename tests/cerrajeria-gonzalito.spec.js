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
    const whatsappBtn = page.locator('button[data-contact-action="whatsapp"]').first();
    await expect(whatsappBtn).toBeVisible();
  });

  test('los botones de contacto generan destinos al activarse', async ({ page }) => {
    await page.addInitScript(() => {
      window.open = (url) => {
        window.__openedUrl = url;
      };
      const nativeClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.protocol === 'tel:') {
          window.__dialUrl = this.href;
          return;
        }
        nativeClick.call(this);
      };
    });
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await expect(page.locator('a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.locator('button[data-contact-action="call"]')).toHaveCount(4);
    await expect(page.locator('button[data-contact-action="whatsapp"]')).toHaveCount(4);

    await page.locator('button[data-contact-action="whatsapp"]').first().click();
    let openedUrl = new URL(await page.evaluate(() => window.__openedUrl));
    expect(`${openedUrl.origin}${openedUrl.pathname}`).toMatch(/^https:\/\/wa\.me\/549\d{10}$/);
    expect(openedUrl.searchParams.get('text')).toBe('Hola, necesito un cerrajero.');

    await page.locator('.action-primary[data-contact-action="whatsapp"]').click();
    openedUrl = new URL(await page.evaluate(() => window.__openedUrl));
    expect(openedUrl.searchParams.get('text')).toBe('Hola, necesito abrir una puerta en Gonzalito');

    await page.locator('button[data-contact-action="call"]:visible').first().click();
    const dialUrl = await page.evaluate(() => window.__dialUrl);
    expect(dialUrl).toMatch(/^tel:\+549\d{10}$/);

    await page.evaluate(() => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'late-contact-button';
      button.dataset.contactAction = 'whatsapp';
      button.textContent = 'Contacto';
      document.body.append(button);
    });
    await page.locator('#late-contact-button').click();
    openedUrl = new URL(await page.evaluate(() => window.__openedUrl));
    expect(openedUrl.searchParams.get('text')).toBe('Hola, necesito un cerrajero.');
  });

  test('el formulario usa el mismo envío y conserva sus datos en WhatsApp', async ({ page }) => {
    await page.addInitScript(() => {
      window.open = (url) => {
        window.__openedUrl = url;
      };
    });
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    await page.locator('#nombre').fill('María');
    await page.locator('#telefono').fill('3435-123456');
    await page.locator('#servicio').selectOption({ label: 'Apertura de puerta' });
    await page.locator('#descripcion').fill('Quedé afuera de casa');
    await page.locator('#contactForm').evaluate((form) => form.requestSubmit());

    const openedUrl = new URL(await page.evaluate(() => window.__openedUrl));
    const message = openedUrl.searchParams.get('text');
    expect(message).toContain('Nombre: María');
    expect(message).toContain('Teléfono: 3435-123456');
    expect(message).toContain('Servicio: Apertura de puerta');
    expect(message).toContain('Descripción: Quedé afuera de casa');
  });

  test('la llave 3D recorre las cuatro imágenes al abrirse y cerrarse', async ({ page }) => {
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const llave = page.locator('.key-card');
    const frames = llave.locator('.key-frame');
    await expect(llave).toBeVisible();
    await expect(frames).toHaveCount(4);
    for (const [index, source] of ['1.jpg', 'llave-media-abierto.jpg', '3.jpg', '4.jpg'].entries()) {
      await expect(frames.nth(index)).toHaveAttribute('src', `assets/${source}`);
      await expect.poll(() => frames.nth(index).evaluate((image) => image.naturalWidth > 0)).toBe(true);
    }
    await expect(frames.nth(0)).toHaveClass(/is-active/);
    if (page.viewportSize().width > 900) {
      await llave.hover();
      await expect(frames.nth(1)).toHaveClass(/is-active/);
      await expect(frames.nth(2)).toHaveClass(/is-active/);
      await expect(frames.nth(3)).toHaveClass(/is-active/);
      await page.mouse.move(0, 0);
      await expect(frames.nth(2)).toHaveClass(/is-active/);
      await expect(frames.nth(1)).toHaveClass(/is-active/);
      await expect(frames.nth(0)).toHaveClass(/is-active/);
    }
    await llave.click();
    await expect(llave).toHaveClass(/is-open/);
    await expect(llave).toHaveAttribute('aria-pressed', 'true');
    await expect(frames.nth(1)).toHaveClass(/is-active/);
    await expect(frames.nth(2)).toHaveClass(/is-active/);
    await expect(frames.nth(3)).toHaveClass(/is-active/);
    await llave.click();
    await expect(llave).not.toHaveClass(/is-open/);
    await expect(llave).toHaveAttribute('aria-pressed', 'false');
    await expect(frames.nth(2)).toHaveClass(/is-active/);
    await expect(frames.nth(1)).toHaveClass(/is-active/);
    await expect(frames.nth(0)).toHaveClass(/is-active/);
    await llave.focus();
    await page.keyboard.press('Enter');
    await expect(llave).toHaveAttribute('aria-pressed', 'true');
    await expect(frames.nth(3)).toHaveClass(/is-active/);
    await page.keyboard.press('Enter');
    await expect(llave).toHaveAttribute('aria-pressed', 'false');
    await expect(frames.nth(0)).toHaveClass(/is-active/);
  });

  test('la llave llega al estado elegido con movimiento reducido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('file:///C:/Users/Steven/Documents/framer/index.html');
    const llave = page.locator('.key-card');
    await llave.click();
    await expect(llave.locator('.key-frame').nth(3)).toHaveClass(/is-active/);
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
    const mapMargins = await mapSection.locator('#map-frame').evaluate((frame) => {
      const bounds = frame.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      return { left: bounds.left, right: viewportWidth - bounds.right };
    });
    expect(mapMargins.left).toBeGreaterThan(0);
    expect(mapMargins.right).toBeGreaterThan(0);
    expect(Math.abs(mapMargins.left - mapMargins.right)).toBeLessThanOrEqual(1);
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
    const closeButton = mapSection.locator('#place-card-close');
    await expect(closeButton).toBeFocused();
    await expect(mapSection.locator('#place-card button[data-contact-action="call"]')).toHaveText('Llamar');
    await expect(mapSection.locator('#place-card button[data-contact-action="call"]')).toHaveAttribute('aria-label', 'Llamar ahora');
    await expect(mapSection.locator('#place-card a[href*="google.com/maps/dir"]')).toHaveText('Cómo llegar');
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
