# Repository Guidelines

## Project Structure & Module Organization

This repository contains a WeChat Mini Program for “家庭小饭桌” plus cloud functions. Main app code lives in `miniprogram/`: `pages/` contains page bundles, `services/` wraps cloud calls, `store/` holds global state, `types/` defines DTOs/entities, `utils/` contains shared helpers, and `assets/` stores images. Cloud function code lives in `cloudfunctions/`; `familyTableService/` is the current business entry. Operational notes and cloud database rules are in `docs/`.

## Build, Test, and Development Commands

- `npm install` - install root TypeScript tooling.
- `cd miniprogram && npm install` - install Mini Program dependencies.
- `cd miniprogram && npm run build` - prints the required WeChat DevTools step; run “Tools -> Build npm” in WeChat DevTools afterward.
- WeChat DevTools: import the project root, compile the Mini Program, and upload `cloudfunctions/familyTableService` with cloud-side dependency installation.

No automated test, lint, or typecheck scripts are currently configured. Report only validation actually performed.

## Coding Style & Naming Conventions

Use TypeScript for Mini Program logic and keep generated `.js` counterparts aligned when both exist. Follow the four-file page bundle pattern under `miniprogram/pages/<area>/<name>/`. Use 2-space indentation, matching `project.config.json`. Prefer aliases from `tsconfig.json` (`@/services/*`, `@/store/*`, `@/utils/*`) for app imports. Name service modules by domain, such as `dish.ts`, `order.ts`, and `profile.ts`; keep DTO and entity types in `miniprogram/types/`.

## Testing Guidelines

There is no committed test framework or coverage target. Add tests only after introducing a runner and documenting its command. Until then, verify affected flows manually in WeChat DevTools, including login, role selection, table joining, dish management, cart submission, and chef order status updates when relevant.

## Commit & Pull Request Guidelines

This working directory is not a Git repository, so commit history conventions cannot be inferred. If Git is initialized later, use concise imperative subjects, for example `Add order status filter`. Pull requests should include a summary, affected pages or cloud functions, manual verification steps, linked issues, and screenshots for UI changes.

## Security & Configuration Tips

Do not commit real cloud environment secrets, private AppID replacements, tokens, or production credentials. Keep environment IDs in `miniprogram/envList.js` and verify `miniprogram/config/appConfig.ts` before testing cloud flows. Review `docs/cloud-permissions.md`, `docs/cloud-checklist.md`, and `docs/console-rules.md` before changing collections, permissions, or cloud behavior.
