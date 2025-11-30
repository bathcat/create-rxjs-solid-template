import { useContext } from 'solid-js';
import { ServicesContext, type SolidifiedServices } from '../services-context';

export const useServices = (): SolidifiedServices => {
  const services = useContext(ServicesContext);

  if (!services) {
    throw new Error('useServices must be used within a ServicesContext.Provider');
  }

  return services;
};

