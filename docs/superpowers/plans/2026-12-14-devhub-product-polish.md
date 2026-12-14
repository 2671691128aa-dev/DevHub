# DevHub Product Polish Implementation Plan

> **For agentic workers:** Use `superpowers:executing-plans` to implement task-by-task. This task is explicitly delegated for native execution by the user.

**Goal:** Make DevHub's home, tool catalog, and navigation clearer and more polished while preserving the existing React/Vite architecture and AI features.

**Architecture:** Evolve the existing Tailwind token system and React page components. Keep routes and tool data sources intact; add URL-aware catalog filters, bilingual-friendly search, strong empty states, and responsive navigation using current dependencies.

**Tech Stack:** React 18, TypeScript, Tailwind CSS 3, React Router 6, Framer Motion, lucide-react.

**Spec:** User request on 2026-12-14; implementation scope delegated to Codex.

## Global Constraints

- Keep React 18, Tailwind CSS 3, React Router 6, and installed dependencies.
- Preserve route paths, product features, brand name, and the existing indigo accent.
- Do not copy source code from references; adapt interaction patterns only.
- Respect reduced-motion preferences and visible keyboard focus.
- Do not report unsupported user or performance metrics.

## Review Focus

- Search with Chinese labels and English tags returns matching tools.
- Empty search and empty favorites provide a useful recovery action.
- Category deep links initialize the selected category.
- Narrow viewports keep primary navigation, search, and theme controls usable.
- Existing routes, auth state, and favorites continue to work.

## Reference Projects

- Open WebUI (`open-webui/open-webui`, ~161k stars, custom Open WebUI License): separate home/chat surfaces; searchable model selection and explicit keyboard focus handling (`src/lib/components/home/HomeLayout.svelte`, `src/lib/components/chat/ModelSelector/Selector.svelte`, `ModelItem.svelte`).
- Dify (`langgenius/dify`, ~163k stars, modified Apache 2.0 license with additional terms): dedicated workspace navigation and app/content separation (`web/app/components/app-sidebar/app-info/app-info-header.tsx`).
- LobeHub (`lobehub/lobehub`, ~86k stars, LobeHub Community License): feature-oriented navigation panels (`src/features/AgentSidebar/index.tsx`, `Content.tsx`).
- LibreChat (`LibreChat-AI/LibreChat`, ~48k stars, MIT): modular chat input, message, and menu feature areas (`client/src/components/Chat/Input/Composer/`).

Star counts were read from GitHub repository pages on 2026-12-14. These projects are references for interaction patterns only; no source code was copied.

## Files

- Modify `src/styles/globals.css`: tune light/dark tokens, typography defaults, focus and reduced-motion primitives.
- Modify `src/App.tsx`: pass the system reduced-motion preference to Framer Motion.
- Modify `src/pages/HomePage.tsx`: create a focused AI-first hero, useful tool shortcuts, and cleaner section hierarchy.
- Modify `src/pages/ToolboxPage.tsx`: URL-aware categories, bilingual search, accessible result counts, and empty/favorites states.
- Modify `src/components/shared/ToolCard.tsx`: improve visual hierarchy and action feedback without changing its interface.
- Modify `src/components/shared/SearchInput.tsx`: add accessible clear/search semantics and keyboard-friendly behavior.
- Modify `src/components/layout/Navbar.tsx`: responsive navigation polish and reliable close-on-route behavior.
- Modify `src/data/tools.ts`: add Chinese search terms and clarify tool descriptions.

### Task 1: Shared visual foundation

- [x] Refine color and typography tokens in `src/styles/globals.css`, retaining both themes and existing accent identity.
- [x] Add reduced-motion and focus treatment only where existing styles need a shared baseline; route Framer Motion through `MotionConfig reducedMotion="user"`.

### Task 2: Home page hierarchy

- [x] Recompose `src/pages/HomePage.tsx` around one primary AI action, compact utility navigation, and restrained supporting sections.
- [x] Remove redundant motion wrappers and keep all existing tool routes and utility dashboard information accessible.

### Task 3: Tool discovery and interaction states

- [x] Update `src/data/tools.ts` with meaningful Chinese terms for search and concise user-oriented descriptions.
- [x] Update `src/pages/ToolboxPage.tsx` to initialize category from `?category=`, keep it synchronized, expose result count, and show distinct no-results/empty-favorites recovery states.
- [x] Update `src/components/shared/SearchInput.tsx` with labels and an accessible clear button.
- [x] Refine `src/components/shared/ToolCard.tsx` focus, active, favorite, and tag hierarchy.

### Task 4: Responsive navigation and verification

- [x] Polish active/mobile nav behavior in `src/components/layout/Navbar.tsx` without changing labels or routes.
- [x] Run `npm run build` and inspect home/tool catalog at desktop and mobile sizes in a browser; fix any layout or console defects.

## Verification

- `npm run build` passed: TypeScript compilation and Vite production build (2917 modules).
- Browser inspection at desktop and 390px viewport: no horizontal overflow; Chinese search for “代码” returned one matching code-review tool; `?category=ai` selected the AI category; screenshots reviewed for home and catalog layout.
- Mobile navigation opened and closed on route changes, theme toggle switched to light mode, and browser console had no errors.
- Existing `node_modules` initially had a missing esbuild platform binary; `npm rebuild esbuild` restored the local binary without changing declared dependency versions or the lockfile.

## Final Self-review

- Reviewed the changed pages and shared interaction components for route preservation, keyboard access, and invalid interactive-element nesting.
- Replaced the home hero's nested link/button with a single styled router link so keyboard and assistive technology users encounter one valid interactive control.
- Final `git diff --check` completed without whitespace errors; Git only reported the repository's LF/CRLF normalization notice.
