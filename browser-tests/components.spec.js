import { expect, test } from "@playwright/test";
import {
    assertBrowserDiagnostics,
    assertNoHorizontalOverflow,
    isolateGoogleRequests,
    mockAuthenticatedApis,
    installBrowserDiagnostics,
} from "./fixtures.js";

test.describe("rendered shared component harness", () => {
    test.beforeEach(async ({ page }) => {
        installBrowserDiagnostics(page);
        await isolateGoogleRequests(page);
        await mockAuthenticatedApis(page);
        await page.goto("/browser-tests/component-harness.html");
    });

    test.afterEach(async ({ page }) => {
        await assertBrowserDiagnostics(page);
    });

    test("Button variants, loading, disabled and keyboard activation render", async ({ page }) => {
        const section = page.getByTestId("button-section");
        await expect(section).toBeVisible();

        for (const name of ["primary", "secondary", "tertiary", "ghost", "danger", "success"]) {
            await expect(section.getByRole("button", { name, exact: true })).toBeVisible();
        }

        await expect(section.getByRole("button", { name: "Disabled" })).toBeDisabled();

        const loading = section.getByRole("button", { name: /save/i });
        await expect(loading).toBeDisabled();
        await expect(loading).toHaveAttribute("aria-busy", "true");

        const primary = section.getByRole("button", { name: "primary", exact: true });
        await primary.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByTestId("activated")).toHaveText("Activated: primary");
        expect(await assertNoHorizontalOverflow(page)).toBe(0);
    });

    test("InputField associations and Checkbox native behavior render", async ({ page }) => {
        const email = page.getByLabel("Email");
        await expect(email).toHaveAttribute("aria-describedby", /description/);

        const password = page.getByLabel("Password");
        await expect(password).toHaveAttribute("aria-invalid", "true");
        await expect(password).toHaveAttribute("aria-describedby", /error/);

        const checkbox = page.getByRole("checkbox", { name: "Receive updates" });
        await checkbox.check();
        await expect(checkbox).toBeChecked();
        await checkbox.press("Space");
        await expect(checkbox).not.toBeChecked();
    });

    test("Divider and SkeletonLoader render with one loading announcement", async ({ page }) => {
        await expect(page.getByRole("separator").first()).toBeVisible();
        const skeleton = page.getByRole("status", { name: "Loading" });
        await expect(skeleton).toBeVisible();
        await expect(page.getByRole("status")).toHaveCount(1);
    });

    test("Sidebar traps and restores focus on mobile", async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });
        const toggle = page.getByRole("button", { name: "Open navigation", exact: true });
        await toggle.click();

        const drawer = page.locator("aside[role='dialog']");
        await expect(drawer).toHaveAttribute("aria-modal", "true");
        await expect(page.getByRole("button", { name: "Close navigation", exact: true })).toBeFocused();

        await page.keyboard.press("Shift+Tab");
        await expect(page.getByRole("button", { name: "Logout" })).toBeFocused();

        await page.keyboard.press("Tab");
        await expect(page.getByRole("button", { name: "Close navigation", exact: true })).toBeFocused();

        await page.keyboard.press("Escape");
        await expect(toggle).toBeFocused();
        await expect(page.getByRole("dialog", { name: "Admin" })).toHaveCount(0);
    });

    test("Authenticated Navbar coordinates profile and mobile disclosures", async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });

        const profile = page.getByRole("button", { name: "Open profile menu" });
        await profile.click();
        await expect(profile).toHaveAttribute("aria-expanded", "true");
        await expect(page.getByRole("group", { name: "Profile actions" })).toBeVisible();

        await page.keyboard.press("Escape");
        await expect(profile).toBeFocused();

        const mobile = page.getByRole("button", { name: "Open navigation menu" });
        await mobile.click();
        const closeMobile = page.getByRole("button", { name: "Close navigation menu" });
        await expect(closeMobile).toHaveAttribute("aria-expanded", "true");
        await page.keyboard.press("Escape");
        await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeFocused();
    });
});
