import { from, createRoot, type Accessor } from 'solid-js';
import type { Observable } from 'rxjs';

type StripDollarSuffix<S extends string> = S extends `${infer Base}$` ? Base : S;

type ObservableToAccessor<T> = T extends Observable<infer U> ? Accessor<U | undefined> : T;

type SolidifiedObject<T> = {
  [K in keyof T as StripDollarSuffix<K & string>]: ObservableToAccessor<T[K]>;
};

export type Solidified<T> = {
  [K in keyof T]: T[K] extends Record<string, any> ? SolidifiedObject<T[K]> : T[K];
} & {
  dispose: () => void;
};

const isObservable = (value: any): value is Observable<any> =>
  value && typeof value === 'object' && typeof value.subscribe === 'function';

const stripDollarSuffix = (key: string): string =>
  key.endsWith('$') ? key.slice(0, -1) : key;

/**
 * Converts an RxJS-based service object into a SolidJS-compatible object
 * where all Observables become Signal accessors.
 * 
 * Architectural rules enforced:
 * - Services MUST implement dispose() - this ensures proper cleanup
 * - Observables are converted to Signals lazily (only on first access)
 * - Property names ending in $ have the suffix stripped
 * - The returned object has a dispose() that cleans up both Solid and RxJS resources
 * 
 * @template T - The service type (must have dispose method)
 * @param services - The RxJS-based services object to solidify
 * @returns A solidified object where Observables become Signal accessors
 * 
 * @example
 * interface MyService {
 *   data$: Observable<string>;
 *   dispose: () => void;
 * }
 * 
 * const service: MyService = createMyService();
 * const solidified = solidify(service);
 * 
 * // In a component:
 * const data = solidified.data(); // ← Signal accessor (no $ suffix)
 */
export const solidify = <T extends { dispose: () => void }>(services: T): Solidified<T> => {
  return createRoot((disposeRoot) => {
    const cache = new WeakMap<any, any>();
    const accessorCache = new WeakMap<Observable<any>, Accessor<any>>();

    const solidifyObject = (obj: any): any => {
      if (cache.has(obj)) {
        return cache.get(obj);
      }

      const solidified: any = {};

      for (const key in obj) {
        const value = obj[key];
        const targetKey = stripDollarSuffix(key);

        if (isObservable(value)) {
          Object.defineProperty(solidified, targetKey, {
            get() {
              if (!accessorCache.has(value)) {
                accessorCache.set(value, from(value));
              }
              return accessorCache.get(value)!;
            },
            enumerable: true,
            configurable: false,
          });
        } else {
          solidified[key] = value;
        }
      }

      cache.set(obj, solidified);
      return solidified;
    };

    const result: any = {};

    for (const key in services) {
      const service = services[key];

      if (service && typeof service === 'object' && !isObservable(service)) {
        result[key] = solidifyObject(service);
      } else {
        result[key] = service;
      }
    }

    result.dispose = () => {
      services.dispose();
      disposeRoot();
    };

    return result as Solidified<T>;
  });
};
