import { CounterSubject } from './state/counter-subject';
import type { CounterSubject as CounterSubjectType } from './state/counter-subject';

export interface Services {
  counterSubject: CounterSubjectType;
  dispose: () => void;
}

export const buildServices = (): Services => {
  const counterSubject = CounterSubject(0);
  
  return Object.freeze({
    counterSubject,
    dispose: () => {
      counterSubject.dispose();
    },
  } as const);
};

