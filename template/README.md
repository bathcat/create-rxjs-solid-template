# {{PROJECT_NAME}}

A SolidJS + RxJS application with opinionated patterns for state management.

## Features

- **SolidJS** with TypeScript
- **RxJS** for reactive state management
- **Tailwind CSS** for styling
- **Vite** for fast development and building
- **Bun** for testing
- **ESLint + Prettier** for code quality
- **Husky + lint-staged** for pre-commit hooks
- **PersistentSubject** pattern for localStorage integration

## Getting Started

```bash
bun install
bun dev
```

Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

## Available Scripts

- `bun dev` - Start development server
- `bun build` - Build for production
- `bun preview` - Preview production build
- `bun test` - Run tests
- `bun lint` - Lint code
- `bun format` - Format code with Prettier

## Architecture

### The Three-Layer Pattern

```
Business Logic  →  Boundary  →  Presentation
   (RxJS)      → solidify() →   (SolidJS)
```

**Layer 1: Business Logic (RxJS)**
- Location: `src/state/`, `src/services.ts`
- Exports: Observables with `$` suffix
- Rule: **Never imports SolidJS**

**Layer 2: The Boundary**
- `solidify()` converts `Observable<T>` → `Accessor<T>`
- Strips `$` suffix from property names
- Manages disposal of both RxJS and Solid resources
- Lazy subscription (only creates signals on first access)

**Layer 3: Presentation (SolidJS)**
- Location: `src/hooks/`, `src/components/`, `App.tsx`
- Consumes: Signals (no `$` suffix)
- Rule: **Never imports RxJS directly**

### Counter Example

The counter demonstrates the full pattern:

**Business Logic** (`src/state/counter-subject.ts`):
```typescript
export interface CounterSubject {
  value$: Observable<number>;  // ← Observable with $ suffix
  increment: () => void;
}
```

**Service** (`src/services.ts`):
```typescript
export interface Services {
  counterSubject: CounterSubjectType;
  dispose: () => void;  // ← Required by solidify()
}
```

**Boundary** (`src/main.tsx`):
```typescript
const solidified = solidify(rawServices);
// Converts: value$ → value (Observable → Accessor)
```

**Presentation** (`src/hooks/use-counter.ts`):
```typescript
export const useCounter = () => {
  const services = useServices();
  return services.counterSubject;  // ← Signals, no $ suffix
};
```

### Adding New State

1. Create a new subject in `src/state/`:

```typescript
import { BehaviorSubject, Observable } from 'rxjs';

export interface MySubject {
  value$: Observable<MyValue>;
  setValue: (value: MyValue) => void;
}

export const MySubject = (): MySubject => {
  const subject = new BehaviorSubject<MyValue>(initialValue);

  return {
    value$: subject.asObservable(),
    setValue: (value) => subject.next(value),
  };
};
```

2. Add to `services.ts`:

```typescript
export interface Services {
  // ... existing
  mySubject: MySubjectType;
}

export const buildServices = (): Services => {
  const mySubject = MySubject();

  return {
    // ... existing
    mySubject,
    dispose: () => {
      // ... existing
      // Add disposal if needed
    },
  };
};
```

3. Create a hook in `src/hooks/`:

```typescript
import { useServices } from './use-services';

export const useMyValue = () => {
  const services = useServices();
  const { value, setValue } = services.mySubject;

  return {
    value,
    setValue,
  };
};
```

The `solidify()` function handles the Observable → Signal conversion automatically. Components consume signals without manual `from()` calls or RxJS knowledge.

## Styling with Tailwind

This template includes Tailwind CSS and a basic Button component demonstrating class-variance-authority for component variants.

## Testing

Test at the **service layer** with mocked RxJS subjects. See `src/App.test.tsx`:

```typescript
const subject = new BehaviorSubject(5);
const mockServices: Services = {
  counterSubject: {
    value$: subject.asObservable(),
    increment: mock(() => subject.next(subject.getValue() + 1)),
    dispose: mock(() => {}),
  },
  dispose: mock(() => {}),
};
```

No need to mount components - test the business logic directly.

```bash
bun test
```

## Learn More

- [RxJS Documentation](https://rxjs.dev/)
- [SolidJS Documentation](https://www.solidjs.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)

## License

MIT
