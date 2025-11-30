import { PersistentSubject } from '../utils/persistent-subject';
import type { PersistentSubject as PersistentSubjectType } from '../utils/persistent-subject';

export interface CounterSubject extends PersistentSubjectType<number> {
  increment: () => void;
  decrement: () => void;
  reset: () => void;
}

export const CounterSubject = (initial: number = 0): CounterSubject => {
  const subject = PersistentSubject('counter', initial);
  
  return {
    value$: subject.value$,
    next: subject.next,
    getValue: subject.getValue,
    dispose: subject.dispose,
    increment: () => subject.next(subject.getValue() + 1),
    decrement: () => subject.next(subject.getValue() - 1),
    reset: () => subject.next(initial),
  };
};

