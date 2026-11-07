import { expect, test } from "@playwright/test";
import {
    assertBrowserDiagnostics,
    assertNoHorizontalOverflow,
    installBrowserDiagnostics,
    isolateGoogleRequests,
} from "./fixtures.js";

const widths = [320, 375, 640, 768, 1024, 1280, 1536];

test.describe("public routes", () => {
    test.beforeEach(async ({ page }) => {
        installBrowserDiagnostics(page);
        await isolateGoogleRequests(page);
    });

    test.afterEach(async ({ page }) => {
        await assertBrowserDiagnostics(page);
    });

    for (const viewportWidth of widths) {
        test(`landing has no overflow at ${viewportWidth}px`, async ({ page }) => {
            await page.setViewportSize({ width: viewportWidth, height: 900 });
            await page.goto("/");
            await expect(page.getByRole("heading", { name: /together for a/i })).toBeVisible();
            expect(await assertNoHorizontalOverflow(page)).toBe(0);
        });
    }

    test("login route renders its form", async ({ page }) => {
        await page.goto("/login");
        await expect(page.getByRole("heading", { name: /login to your account/i })).toBeVisible();
        await expect(page.getByLabel("Email")).toBeVisible();
        await expect(page.getByLabel("Password")).toBeVisible();
        await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
        expect(await assertNoHorizontalOverflow(page)).toBe(0);
    });

    test("register route renders its form", async ({ page }) => {
        await page.goto("/register");
        await expect(page.getByRole("heading", { name: /create|register|sign up/i }).first()).toBeVisible();
        expect(await assertNoHorizontalOverflow(page)).toBe(0);
    });
});
