type Factory<Tresult, Targs extends unknown[]> = (...args: Targs) => Tresult;

export const ClassLike = <
  Tinstance,
  Targs extends unknown[],
  Tstatics extends Record<string, unknown>,
>(
  cls: { ctor: Factory<Tinstance, Targs> } & Tstatics
): Factory<Tinstance, Targs> & Readonly<Tstatics> => {
  const { ctor, ...statics } = cls;
  Object.assign(ctor, statics);
  return Object.freeze(ctor) as unknown as Factory<Tinstance, Targs> &
    Readonly<Tstatics>;
};

