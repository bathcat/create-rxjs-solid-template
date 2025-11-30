import { createContext } from 'solid-js';
import type { Services as ServicesType } from './services';
import type { Solidified } from './lib/solidify';

export type SolidifiedServices = Solidified<ServicesType>;

export const ServicesContext = createContext<SolidifiedServices | null>(null);

