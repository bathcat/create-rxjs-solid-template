import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import type { ValueStore } from './value-store';
import { LocalStorageValueStore } from './value-store';
import { ClassLike } from '../types/class-like';

export interface PersistentSubject<T> {
  value$: Observable<T>;
  next: (value: T) => void;
  getValue: () => T;
  dispose: () => void;
}

interface PersistentSubjectFactory {
  <T>(
    localStorageKey: string,
    initialValue: T,
    typeGuard?: (value: unknown) => value is T,
    serialize?: (value: T) => string,
    deserialize?: (text: string) => unknown
  ): PersistentSubject<T>;

  readonly fromStore: <TValue>(
    valueStore: ValueStore<TValue>
  ) => PersistentSubject<TValue>;
}

const _createPersistentSubjectInternal = function <T>(
  valueStore: ValueStore<T>
): PersistentSubject<T> {
  const effectiveInitialValue = valueStore.read();
  const subject = new BehaviorSubject<T>(effectiveInitialValue);

  const subscription: Subscription = subject.subscribe((currentValue) => {
    valueStore.write(currentValue);
  });

  const dispose = () => {
    subscription.unsubscribe();
    subject.complete();
  };

  return {
    value$: subject.asObservable(),
    next: subject.next.bind(subject),
    getValue: subject.getValue.bind(subject),
    dispose,
  };
};

const ctor = function <T>(
  localStorageKey: string,
  initialValue: T,
  typeGuard?: (value: unknown) => value is T,
  serialize?: (value: T) => string,
  deserialize?: (text: string) => unknown
): PersistentSubject<T> {
  const store = LocalStorageValueStore<T>(
    localStorageKey,
    initialValue,
    typeGuard,
    serialize,
    deserialize
  );
  return _createPersistentSubjectInternal<T>(store);
};

const fromStore = function <TValue>(
  valueStore: ValueStore<TValue>
): PersistentSubject<TValue> {
  return _createPersistentSubjectInternal<TValue>(valueStore);
};

export const PersistentSubject = ClassLike({
  ctor,
  fromStore,
}) as PersistentSubjectFactory;

