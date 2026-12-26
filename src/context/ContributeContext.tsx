import React, { createContext, useCallback, useContext, useState } from 'react';

interface ContributeContextValue {
  isOpen: boolean;
  initialCauseId: string;
  openContribute: (causeId?: string) => void;
  closeContribute: () => void;
}

const ContributeContext = createContext<ContributeContextValue>({
  isOpen: false,
  initialCauseId: 'general',
  openContribute: () => {},
  closeContribute: () => {},
});

export const ContributeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [initialCauseId, setInitialCauseId] = useState('general');

  const openContribute = useCallback((causeId = 'general') => {
    setInitialCauseId(causeId);
    setIsOpen(true);
  }, []);

  const closeContribute = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ContributeContext.Provider value={{ isOpen, initialCauseId, openContribute, closeContribute }}>
      {children}
    </ContributeContext.Provider>
  );
};

export const useContribute = () => useContext(ContributeContext);
