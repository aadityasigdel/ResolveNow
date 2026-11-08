import { expect, test } from "@playwright/test";
import {
    assertBrowserDiagnostics,
    assertNoHorizontalOverflow,
    initializeCitizen,
    isolateGoogleRequests,
    mockAuthenticatedApis,
    installBrowserDiagnostics,
} from "./fixtures.js";

test.use({
    geolocation: { latitude: 27.7172, longitude: 85.3240 },
    permissions: ["geolocation"],
});

const widths = [320, 375, 640, 768, 1024, 1280, 1536];

test("unauthenticated users are redirected to login", async ({ page }) => {
    installBrowserDiagnostics(page);
    await isolateGoogleRequests(page);
    await page.goto("/Trending");
    await expect(page).toHaveURL(/\/login$/);
    await assertBrowserDiagnostics(page);
});

test.describe("authenticated citizen routes", () => {
    test.beforeEach(async ({ page }) => {
        installBrowserDiagnostics(page);
        await isolateGoogleRequests(page);
        await mockAuthenticatedApis(page);
        await initializeCitizen(page);
    });

    test.afterEach(async ({ page }) => {
        await assertBrowserDiagnostics(page);
    });

    for (const viewportWidth of widths) {
        test(`Trending renders without overflow at ${viewportWidth}px`, async ({ page }) => {
            await page.setViewportSize({ width: viewportWidth, height: 900 });
            await page.goto("/Trending");
            await expect(page.getByRole("heading", { name: "Trending Complaints" })).toBeVisible();
            expect(await assertNoHorizontalOverflow(page)).toBe(0);
        });

        test(`Home renders without overflow at ${viewportWidth}px`, async ({ page }) => {
            await page.setViewportSize({ width: viewportWidth, height: 900 });
            await page.goto("/Home");
            await expect(page.getByRole("button", { name: "Share New Issue" })).toBeVisible();
            expect(await assertNoHorizontalOverflow(page)).toBe(0);
        });

        test(`Profile renders without overflow at ${viewportWidth}px`, async ({ page }) => {
            await page.setViewportSize({ width: viewportWidth, height: 900 });
            await page.goto("/Profile");
            await expect(page.getByRole("heading", { name: "Audit User" })).toBeVisible();
            expect(await assertNoHorizontalOverflow(page)).toBe(0);
        });
    }
});
