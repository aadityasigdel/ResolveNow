export const citizenUser = {
    user_id: 1,
    name: "Audit User",
    role: "citizen",
    avatar: null,
    email: "audit@example.com",
};

export async function initializeCitizen(page) {
    await page.addInitScript((user) => {
        localStorage.setItem("token", "browser-test-token");
        localStorage.setItem("user", JSON.stringify(user));
    }, citizenUser);
}

export async function isolateGoogleRequests(page) {
    await page.route(/google(?:apis|usercontent)\.com|accounts\.google\.com/i, (route) =>
        route.fulfill({
            status: 200,
            contentType: "application/javascript",
            body: "window.google = window.google || {};",
        }),
    );
}

export async function mockAuthenticatedApis(page) {
    await page.route("**/api/**", async (route) => {
        const request = route.request();
        const url = new URL(request.url());

        if (request.method() !== "GET") {
            await route.fulfill({
                status: 405,
                contentType: "application/json",
                body: JSON.stringify({
                    success: false,
                    message: `Unexpected method ${request.method()}`,
                }),
            });
            return;
        }

        if (url.pathname === "/api/trending") {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({ success: true, data: [], total: 0 }),
            });
            return;
        }

        if (url.pathname === "/api/post/feed") {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({ success: true, data: [] }),
            });
            return;
        }

        if (url.pathname === "/api/user/1") {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    success: true,
                    data: {
                        ...citizenUser,
                        bio: "Browser verification profile",
                        address: "Test City",
                        contact_number: "555-0100",
                        created_at: "2026-01-01T00:00:00.000Z",
                        has_avatar: false,
                    },
                }),
            });
            return;
        }

        if (/^\/api\/complaint\/user\/1$/.test(url.pathname)) {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    success: true,
                    complaints: [],
                    total: 0,
                    totalPages: 1,
                }),
            });
            return;
        }

        if (url.pathname === "/api/notification/list") {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({ success: true, data: [] }),
            });
            return;
        }

        if (url.pathname === "/api/friend/pending") {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({ success: true, data: [] }),
            });
            return;
        }

        await route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({
                success: false,
                message: `Unexpected API request: ${request.method()} ${url.pathname}${url.search}`,
            }),
        });
    });
}

export async function assertNoHorizontalOverflow(page) {
    return page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
}

export function installBrowserDiagnostics(page) {
    const diagnostics = {
        pageErrors: [],
        consoleErrors: [],
        failedLocalResponses: [],
    };

    page.__bviDiagnostics = diagnostics;

    page.on("pageerror", (error) => {
        diagnostics.pageErrors.push(error.message);
    });

    page.on("console", (message) => {
        if (message.type() === "error") {
            diagnostics.consoleErrors.push(message.text());
        }
    });

    page.on("response", (response) => {
        const url = new URL(response.url());
        if (
            url.hostname === "127.0.0.1" &&
            response.status() >= 400
        ) {
            diagnostics.failedLocalResponses.push({
                status: response.status(),
                url: response.url(),
            });
        }
    });

    return diagnostics;
}

export async function assertBrowserDiagnostics(page) {
    const diagnostics = page.__bviDiagnostics;
    if (!diagnostics) return;

    if (diagnostics.pageErrors.length > 0) {
        throw new Error(
            `Unhandled page errors:\n${diagnostics.pageErrors.join("\n")}`,
        );
    }

    if (diagnostics.failedLocalResponses.length > 0) {
        throw new Error(
            `Unexpected local HTTP failures:\n${diagnostics.failedLocalResponses
                .map((failure) => `${failure.status} ${failure.url}`)
                .join("\n")}`,
        );
    }
}
