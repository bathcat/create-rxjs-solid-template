import { describe, it, expect, mock } from 'bun:test';
import type { Services } from './services';
import { BehaviorSubject } from 'rxjs';

describe('App', () => {
  it('example test for counter subject', () => {
    const subject = new BehaviorSubject(5);
    const mockIncrement = mock(() => subject.next(subject.getValue() + 1));
    const mockDecrement = mock(() => subject.next(subject.getValue() - 1));
    const mockReset = mock(() => subject.next(0));

    const mockServices: Services = {
      counterSubject: {
        value$: subject.asObservable(),
        next: subject.next.bind(subject),
        getValue: subject.getValue.bind(subject),
        dispose: mock(() => {}),
        increment: mockIncrement,
        decrement: mockDecrement,
        reset: mockReset,
      },
      dispose: mock(() => {}),
    };

    expect(mockServices.counterSubject.getValue()).toBe(5);

    mockServices.counterSubject.increment();
    expect(mockIncrement).toHaveBeenCalled();
    expect(mockServices.counterSubject.getValue()).toBe(6);

    mockServices.counterSubject.decrement();
    expect(mockDecrement).toHaveBeenCalled();
    expect(mockServices.counterSubject.getValue()).toBe(5);

    mockServices.counterSubject.reset();
    expect(mockReset).toHaveBeenCalled();
    expect(mockServices.counterSubject.getValue()).toBe(0);
  });
});

