# Contributing to Catppuccin for LeetCode

Thank you for helping make LeetCode easier on the eyes! Please follow the guidelines below so the repository stays clean, consistent, and easy to maintain.

## Development Workflow

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the full verification pipeline locally before opening a pull request:
   ```bash
   npm run verify
   ```
3. Build unpacked extension directories without creating zip archives:
   ```bash
   npm run build
   ```

## Coding Standards

- **Single Source of Truth**: Official Catppuccin hex palettes live exclusively in `src/theme/palettes.ts`. Color transformations (`color.ts`), CSS generation (`css-generator.ts`), Monaco themes (`monaco.ts`), and popup previews derive directly from `palettes.ts`.
- **Strict TypeScript**: All TypeScript files must pass `tsc --noEmit` with `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes` enabled.
- **Linting & Formatting**: Run `npm run lint` and `npm run format:check`. Do not disable ESLint rules without a clear inline rationale.
- **Security & Minimal Permissions**: Never add unnecessary permissions to `src/manifest.base.json`, avoid `innerHTML` with dynamic data, and make zero external network requests.

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New user-facing functionality or theme coverage
- `fix:` — Bug fixes in styling, Monaco integration, or extension logic
- `docs:` — Documentation updates (`README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`)
- `style:` — Formatting or non-functional stylesheet cleanup
- `refactor:` — Internal restructuring with no behavior change
- `test:` — Adding or updating Vitest unit/DOM tests
- `build:` / `ci:` / `chore:` — Tooling, bundler, manifest, or CI updates
