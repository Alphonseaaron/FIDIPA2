import React from 'react';
import { useContribute } from '../context/ContributeContext';
import { Sheet } from './ui/Sheet';
import { MpesaContributeWidget } from './MpesaContributeWidget';

export const ContributeSheet: React.FC = () => {
  const { isOpen, initialCauseId, closeContribute } = useContribute();

  return (
    <Sheet
      open={isOpen}
      onClose={closeContribute}
      title="Contribute via M-Pesa"
      subtitle="Lipa na M-Pesa · Paybill & Instant STK Push"
    >
      <div className="space-y-4">
        <p className="text-[13.5px] leading-relaxed text-muted-foreground">
          Support FIDIPA&apos;s grassroots initiatives across Kenya. Enter your M-Pesa number below
          to receive an instant STK payment prompt directly on your phone.
        </p>
        <MpesaContributeWidget idPrefix="sheet" initialCauseId={initialCauseId} compact />
      </div>
    </Sheet>
  );
};
