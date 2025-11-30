# create-rxjs-solid-template

Opinionated template for creating SolidJS + RxJS applications with best practices.

## Usage

```bash
bun x create-rxjs-solid-template my-app
cd my-app
bun install
bun x husky init
git init
bun dev
```

Or with npm:

```bash
npx create-rxjs-solid-template my-app
cd my-app
npm install
npx husky init
git init
npm run dev
```

## What's Included

### Core Stack
- **SolidJS** with TypeScript
- **RxJS 7** for reactive state management
- **Tailwind CSS** for styling
- **Vite** for development and building
- **Bun** for testing

### Tooling
- **ESLint** with TypeScript support
- **Prettier** for code formatting
- **Husky** for git hooks
- **lint-staged** for pre-commit linting
- **Bun** package manager support

### Patterns

The template includes several architectural patterns from [sound-mound](https://github.com/user/sound-mound):

#### Services Pattern
- Centralized dependency injection via SolidJS Context
- Automatic observable-to-signal conversion at the boundary
- Hot Module Replacement (HMR) support
- Proper cleanup on disposal

#### State Management
- **PersistentSubject**: RxJS subjects with automatic localStorage persistence
- **ValueStore**: Type-safe localStorage abstraction with validation
- **solidify()**: Automatic conversion of RxJS observables to SolidJS signals at the Context boundary

#### Type Safety
- **Branded types**: Domain-specific type safety
- **ClassLike**: Factory pattern for cleaner APIs

### Example Counter

The template includes a working counter that demonstrates:
- State persisted in localStorage
- RxJS subject with increment/decrement/reset
- SolidJS integration with RxJS observables
- Service-level testing with mocked dependencies

## Architecture

```
src/
├── state/          # RxJS subjects for state management
├── hooks/          # SolidJS hooks for accessing state
├── utils/          # Utilities (PersistentSubject, ValueStore)
├── types/          # TypeScript type definitions
├── services.ts     # Dependency injection container
└── App.tsx         # SolidJS components
```

### The Boundary Pattern

This template enforces **separation between business logic and presentation**:

```
┌─────────────────────────────────────────────────────┐
│  Business Logic (RxJS)                              │
│  - Services return Observables ($ suffix)           │
│  - Async coordination, stream transformations       │
│  - Framework-agnostic, testable without UI          │
└─────────────────────────────────────────────────────┘
                         │
                   solidify()  ← THE BOUNDARY
                         │
┌─────────────────────────────────────────────────────┐
│  Presentation (SolidJS)                             │
│  - Components access Signals (no $ suffix)          │
│  - Never imports RxJS directly                      │
│  - Consumes state through hooks                     │
└─────────────────────────────────────────────────────┘
```

**Why RxJS + SolidJS?**

- **RxJS**: Complex async coordination (`withLatestFrom`, `switchMap`), time-based operations (`interval`, schedulers), rich operator library for stream transformations
- **SolidJS**: Fine-grained reactive UI, minimal re-rendering, idiomatic signal-based reactivity
- **`solidify()`**: Converts Observables → Signals at the boundary, lazy subscription, centralized disposal

**Architectural Rules:**
1. Services never import Solid - they return Observables
2. Components never import RxJS - they consume Signals via hooks
3. All services must implement `dispose()` - required by `solidify()`
4. Observable properties use `$` suffix - automatically stripped at boundary

**When to Use:**
- ✅ Complex animations, real-time visualizations, multi-stream coordination, time-based operations
- ❌ Simple CRUD apps with basic forms and mostly synchronous state

## Development

### Build the CLI

```bash
bun install
bun run build
```

### Test Locally

```bash
bun run build
bun dist/cli.js test-app
cd test-app
bun install
bun dev
```

### Publish

```bash
npm publish
```

## Philosophy

This template is **strictly opinionated**. It captures patterns that work well for single-page applications with complex state management needs. If you want different patterns, fork it and make it your own.

## Learn More

- [RxJS Documentation](https://rxjs.dev/)
- [SolidJS Documentation](https://www.solidjs.com/)
- [Sound-mound Architecture](https://github.com/user/sound-mound/docs/architecture.md)

## License

MIT

