# ResolveNow Design Specification Validation

Status: Planning artifact only

## 1. Baseline

- Branch: `main`
- HEAD: `40001b6ff71cc46cb609c7c814d8e92effa1b9f2`
- Upstream: `origin/main`
- Ahead: 8 commits
- Behind: 0 commits
- No staged changes.
- 24 pre-existing modified tracked files and 33 pre-existing untracked audit/report files remain present.
- No `.env` contents were inspected or disclosed.

## 2. Verified reconciliations

### Framework and styling

- The application is React 19.1.1 with Vite 7.1.12, JavaScript/JSX and Tailwind CSS 4.1.13.
- Tailwind is integrated through `@tailwindcss/vite` in `vite.config.js`.
- `src/index.css` is the only existing Tailwind import and `@theme` definition.
- `src/App.css` is loaded by `App.jsx` and currently provides application-wide body, legacy alias and font setup.
- The specification's Tailwind 4 plan fits the existing stack.

### Existing components

- `src/shared/ui/Button.jsx`
- `src/shared/ui/InputField.jsx`
- `src/shared/ui/Checkbox.jsx`
- `src/shared/ui/Divider.jsx`
- `src/shared/ui/Sidebar.jsx`
- `src/shared/ui/SkeletonLoader.jsx`
- `src/widgets/navigation/Navbar.jsx`

These names and locations match the specification.

### Existing visual conventions

- Warm primitives and component classes are concentrated in `src/index.css`.
- Dark/navy/indigo/purple values are mostly raw JSX utility values outside `src/index.css`.
- Shared class names already exist for app shells, cards, modals, badges, toasts, FAB and empty states.
- Legacy `--rn-*` aliases exist in `src/App.css`.

## 3. Inaccurate or overstated assumptions

1. The specification does not identify `src/App.css` as a loaded application stylesheet. It is imported by `App.jsx`, so it is not unused.
2. The specification calls for semantic Tailwind utilities such as `bg-app` and `text-primary`. Tailwind 4 requires matching `--color-*` entries under `@theme`, not only standalone `--surface-*` or `--text-*` variables.
3. The specification assumes a usable shared dialog foundation. Several feature-specific dialogs currently duplicate markup and behavior.
4. The specification assumes broad shared table behavior. Existing admin and organization tables are feature-specific and require data-contract review before consolidation.
5. The specification's theme attribute is new. No `data-theme="warm"` or `data-theme="dark"` shell behavior currently exists.
6. The specification's exact dark surface values are not yet complete historical tokens. They must be mapped from actual usage rather than treated as established primitives.
7. The specification proposes shared status semantics, but backend status strings and their display usage must be inventory-tested before visual migration.
8. The specification expects mobile navigation and drawer behavior to be reusable. The existing `Sidebar` is a fixed role-specific vertical sidebar and does not yet implement a drawer.

## 4. Tailwind 4 reconciliation

Recommended implementation:

- Keep primitive `--color-*` and `--font-*` entries in `@theme`.
- Keep semantic runtime variables in `:root` and `[data-theme="dark"]`.
- Generate semantic Tailwind utilities by defining matching `--color-*` aliases in `@theme`, for example:
  - `--color-app: var(--surface-app)`
  - `--color-raised: var(--surface-raised)`
  - `--color-primary: var(--text-primary)`
- Preserve existing primitive utilities to maintain compatibility.
- Keep the legacy `--rn-*` aliases until references are eliminated.
- Do not add CSS or utilities for every proposed token. Implement only foundations and variants with confirmed call sites.

## 5. Missing implementation dependencies

### Existing and sufficient

- Tailwind CSS 4.
- React 19.
- React Redux.
- React Router.
- React Hot Toast.
- React Icons and Lucide.
- Native browser APIs.

### Missing for the later migration

- No browser/component test framework is present in the project manifest.
- No Playwright test package is present in the project dependencies.
- No accessibility test package is present.
- No Storybook or component documentation system is present.
- No automated visual regression baseline is present.
- No shared dialog, table or responsive shell primitive exists yet.

These dependencies are not required for Batch 1. They should be evaluated again before introducing project dependencies.

## 6. Conflicts with existing modifications

- `src/index.css` is already modified and contains the emerging token system described by the specification.
- `src/App.css`, landing, authentication and shared components are modified in the working tree.
- `src/features/complaints/ui/PostCard.jsx` contains behavioral changes plus styling changes.
- Admin, organization and other role-specific pages do not appear in the current modified tracked set but contain extensive raw dark styling.
- Batch 1 must add compatibility aliases and foundations without rewriting or removing existing utility usage.

## 7. Batch 1 implementation decision

Implement only:

- Semantic CSS variables and warm/dark mappings.
- Typography scale variables.
- Spacing scale variables.
- Radius variables.
- Elevation variables.
- Motion variables.
- Semantic Tailwind utility aliases.
- Compatibility preservation for existing primitives and `--rn-*` aliases.

Do not migrate components or feature pages in Batch 1.

## 8. Acceptance criteria

- Existing class names continue to render.
- Both shell themes can be selected through `data-theme`.
- Warm is the default when no theme attribute is present.
- No existing business behavior is changed.
- Tailwind 4 build succeeds.
- Existing test suite succeeds.
- No package, route or component behavior changes are introduced.
