import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const readSource = (relativePath) =>
    fs.readFileSync(path.resolve(relativePath), "utf8");

describe("Batch 2A shared component compatibility", () => {
    it("Button has variants, sizes, loading and native button semantics", () => {
        const source = readSource("src/shared/ui/Button.jsx");
        for (const variant of ["primary", "secondary", "tertiary", "ghost", "danger", "success"]) {
            assert.match(source, new RegExp(`${variant}:`));
        }
        for (const size of ["sm", "md", "lg"]) {
            assert.match(source, new RegExp(`${size}:`));
        }
        assert.match(source, /type=\{type\}/);
        assert.match(source, /aria-busy/);
        assert.match(source, /loading \|\| isLoading/);
        assert.match(source, /const disabled\s*=\s*Boolean\(props\.disabled\)\s*\|\|\s*isBusy/);
        assert.match(source, /delete nativeProps\.disabled/);
        assert.match(source, /delete nativeProps\["aria-busy"\]/);
        assert.match(source, /aria-busy=\{ariaBusy\}/);
    });

    it("InputField preserves native inputs and adds associations", () => {
        const source = readSource("src/shared/ui/InputField.jsx");
        assert.match(source, /useId/);
        assert.match(source, /htmlFor=\{inputId\}/);
        assert.match(source, /aria-invalid/);
        assert.match(source, /aria-describedby/);
        assert.match(source, /role="alert"/);
        assert.match(source, /\.\.\.props/);
    });

    it("Checkbox remains native and associates its label", () => {
        const source = readSource("src/shared/ui/Checkbox.jsx");
        assert.match(source, /type="checkbox"/);
        assert.match(source, /useId/);
        assert.match(source, /htmlFor=\{checkboxId\}/);
        assert.match(source, /\.\.\.props/);
    });

    it("Divider preserves the Or default and separator semantics", () => {
        const source = readSource("src/shared/ui/Divider.jsx");
        assert.match(source, /text\s*=\s*"Or"/);
        assert.match(source, /orientation\s*=\s*"horizontal"/);
        assert.match(source, /role="separator"/);
    });

    it("SkeletonLoader preserves layout and reduced-motion behavior", () => {
        const source = readSource("src/shared/ui/SkeletonLoader.jsx");
        assert.match(source, /role="status"/);
        assert.match(source, /aria-label="Loading"/);
        assert.doesNotMatch(source, /Loading content/);
        assert.match(source, /motion-safe:animate-pulse/);
        assert.match(source, /motion-reduce:hidden/);
        assert.match(source, /\.\.\.props/);
    });

    it("Warm action tokens and reduced-motion foundations exist", () => {
        const indexCss = readSource("src/index.css");
        const appCss = readSource("src/App.css");
        assert.match(indexCss, /--color-action:\s*var\(--action-primary\)/);
        assert.match(appCss, /--action-primary:\s*#9c4017/);
        assert.match(appCss, /--action-primary-hover:\s*#7f3512/);
        assert.match(appCss, /--action-primary-pressed:\s*#68290e/);
        assert.match(appCss, /prefers-reduced-motion:\s*reduce/);
    });

    it("DS-0 semantic foundation provides warm and dark mappings", () => {
        const indexCss = readSource("src/index.css");
        const appCss = readSource("src/App.css");

        for (const utility of [
            "--color-elevated:",
            "--color-sunken:",
            "--color-control:",
            "--color-control-hover:",
            "--color-control-disabled:",
            "--color-disabled-text:",
            "--color-border-subtle:",
            "--color-nav:",
            "--color-nav-active:",
            "--color-table-header:",
            "--color-table-row:",
            "--color-table-hover:",
            "--color-table-selected:",
        ]) {
            assert.match(indexCss, new RegExp(utility.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
        }

        assert.match(appCss, /:root,\s*:root\[data-theme="warm"\]/);
        assert.match(appCss, /:root\[data-theme="dark"\]/);

        for (const token of [
            "--surface-elevated",
            "--surface-sunken",
            "--text-disabled",
            "--border-subtle",
            "--control-surface",
            "--control-hover",
            "--control-disabled",
            "--nav-surface",
            "--nav-active",
            "--table-header",
            "--table-row",
            "--table-hover",
            "--table-selected",
            "--table-border",
            "--empty-text",
        ]) {
            assert.match(appCss, new RegExp(`${token}:`));
        }

        assert.match(appCss, /--control-height-sm:\s*36px/);
        assert.match(appCss, /--control-height-md:\s*44px/);
        assert.match(appCss, /--control-height-lg:\s*48px/);
        assert.match(appCss, /--modal-width-sm:\s*28rem/);
        assert.match(appCss, /--modal-width-md:\s*32rem/);
        assert.match(appCss, /--modal-width-lg:\s*42rem/);
    });

    it("Authenticated navbar exposes profile and mobile disclosure state", () => {
        const source = readSource("src/widgets/navigation/Navbar.jsx");

        assert.match(source, /aria-expanded=\{dropdownOpen\}/);
        assert.match(source, /aria-controls=\{profileMenuId\}/);
        assert.match(source, /aria-expanded=\{mobileMenuOpen\}/);
        assert.match(source, /aria-controls=\{mobileMenuId\}/);
        assert.match(source, /role="group"/);
        assert.match(source, /aria-label="Profile actions"/);
        assert.match(source, /event\.key\s*===\s*"Escape"/);
        assert.match(source, /profileTriggerRef\.current\?\.focus/);
        assert.match(source, /mobileMenuToggleRef\.current\?\.focus/);
        assert.match(source, /mobileMenuRef\.current/);
        assert.match(source, /setMobileMenuOpen\(\(open\) => !open\)/);
        assert.match(source, /setDropdownOpen\(\(open\) => !open\)/);
        assert.match(source, /dispatch\(logout\(\)\)/);
        assert.match(source, /navigate\("\/login"\)/);
    });

    it("Shared role sidebar uses semantic links and an accessible drawer contract", () => {
        const source = readSource("src/shared/ui/Sidebar.jsx");

        assert.match(source, /import \{ Link, useLocation, useNavigate \}/);
        assert.match(source, /<Link/);
        assert.match(source, /aria-current=\{isActive \? "page" : undefined\}/);
        assert.match(source, /aria-expanded=\{isOpen\}/);
        assert.match(source, /aria-controls=\{drawerId\}/);
        assert.match(source, /aria-label="Close navigation"/);
        assert.match(source, /event\.key\s*===\s*"Escape"/);
        assert.match(source, /document\.body\.style\.overflow/);
        assert.match(source, /toggleRef\.current\?\.focus/);
        assert.match(source, /lg:sticky/);
        assert.match(source, /lg:translate-x-0/);
        assert.match(source, /role=\{isOpen \? "dialog" : undefined\}/);
        assert.match(source, /aria-modal=\{isOpen \? "true" : undefined\}/);
        assert.match(source, /event\.key !== "Tab"/);
        assert.match(source, /matchMedia\("\(min-width: 1024px\)"\)/);
    });

    it("Public navbar uses semantic routes and accessible navigation", () => {
        const source = readSource("src/features/landing/ui/Landing/Navbar.jsx");

        assert.match(source, /import \{ Link \} from "react-router-dom"/);
        assert.match(source, /<nav/);
        assert.match(source, /aria-label="Public navigation"/);
        assert.match(source, /to="\/"/);
        assert.match(source, /aria-label="ResolveNow home"/);
        assert.match(source, /to="\/support"/);
        assert.match(source, />\s*Support\s*<\/Link>/);
        assert.match(source, /to="\/login"/);
        assert.match(source, />\s*Log in\s*<\/Link>/);
        assert.match(source, /hidden sm:inline-flex/);
        assert.match(source, /min-h-11/);
    });
});
