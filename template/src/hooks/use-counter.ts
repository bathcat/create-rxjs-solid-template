import { useServices } from './use-services';

export const useCounter = () => {
  const services = useServices();
  return services.counterSubject;
};

