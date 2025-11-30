import { render } from 'solid-js/web';
import { createSignal } from 'solid-js';
import { ServicesContext } from './services-context';
import { buildServices } from './services';
import { solidify, type Solidified } from './lib/solidify';
import type { Services } from './services';
import App from './App';
import './index.css';

const [services, setServices] = createSignal<Solidified<Services>>(null!);

const initServices = () => {
  const oldServices = services();
  if (oldServices) {
    oldServices.dispose();
  }
  const rawServices = buildServices();
  const solidified = solidify(rawServices);
  setServices(solidified);
};

initServices();

if (import.meta.hot) {
  import.meta.hot.accept(() => {
    initServices();
  });
}

render(() => (
  <ServicesContext.Provider value={services()}>
    <App />
  </ServicesContext.Provider>
), document.getElementById('root')!);

