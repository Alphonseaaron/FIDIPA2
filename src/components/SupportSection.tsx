import React, { useState } from 'react';
import { Check, Copy, Smartphone } from 'lucide-react';
import { MPESA_CONFIG } from '../data/fidipaData';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { MaskedReveal } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';
import { useToast } from './ui/Toast';
import { MpesaContributeWidget } from './MpesaContributeWidget';

export const SupportSection: React.FC = () => {
  const { toast } = useToast();
  const [accountRef, setAccountRef] = useState(MPESA_CONFIG.defaultAccount);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    toast(`${label} copied`, value);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const paybillSteps = [
    'Open M-Pesa on your phone and select Lipa na M-Pesa',
    'Select Pay Bill and enter Business Number ' + MPESA_CONFIG.paybill,
    'Enter Account Number ' + accountRef,
    'Enter your contribution amount and M-Pesa PIN to confirm',
  ];

  return (
    <SectionFrame id="support" crosshairs className="scroll-mt-14">
      <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Editorial Invitation + Transparent Manual Paybill Ledger */}
        <div className="bg-background lg:col-span-5">
          <div className="border-b border-border px-5 py-12 sm:px-8 lg:py-16">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              06 / Support Our Work
            </p>
            <MaskedReveal>
              <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
                Fuel grassroots <span className="italic">justice</span> across Kenya.
              </h2>
            </MaskedReveal>
            <p className="mt-3 text-[14px] leading-[1.7] text-muted-foreground">
              Every contribution equips community paralegals, rural girls in school mentorship,
              climate-resilient tree nurseries, and women-led enterprises across Kisumu, Nairobi,
              and Kwale.
            </p>
          </div>

          {/* Direct Paybill Specification Rows */}
          <div className="divide-y divide-border">
            <div className="flex items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/35 sm:px-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    M-Pesa Paybill Number
                  </p>
                  {MPESA_CONFIG.isPlaceholder && (
                    <Badge variant="outline">Pending Confirmation</Badge>
                  )}
                </div>
                <p className="mt-1 font-mono text-[1.25rem] font-semibold tracking-[0.08em] text-foreground">
                  {MPESA_CONFIG.paybill}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleCopy('paybill', 'M-Pesa Paybill Number', MPESA_CONFIG.paybill)}
                aria-label="Copy M-Pesa Paybill Number"
                title="Copy M-Pesa Paybill Number"
                className="h-9 w-9 shrink-0"
              >
                {copiedId === 'paybill' ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            <div className="flex items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/35 sm:px-8">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                  Account Name / Reference
                </p>
                <p className="mt-1 font-mono text-[1.05rem] font-semibold tracking-[0.04em] text-brand-ink">
                  {accountRef}
                </p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  Updates automatically when you select a program fund
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleCopy('account', 'Paybill Account Name', accountRef)}
                aria-label="Copy Paybill Account Name"
                title="Copy Paybill Account Name"
                className="h-9 w-9 shrink-0"
              >
                {copiedId === 'account' ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Crisp 4-Step Lipa na M-Pesa Manual Guide */}
            <div className="px-5 py-5 sm:px-8">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                Manual Lipa na M-Pesa Steps
              </p>
              <ol className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-muted-foreground">
                {paybillSteps.map((step, idx) => (
                  <li key={step} className="flex items-baseline gap-2.5">
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-brand-ink">
                      0{idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Right: Instant Safaricom M-Pesa STK Push Form */}
        <div className="bg-background px-5 py-12 sm:px-8 lg:col-span-7 lg:py-16">
          <div className="max-w-[560px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
                <Smartphone className="h-3.5 w-3.5" />
                <span>Lipa na M-Pesa · Instant STK Push</span>
              </p>
              <Badge variant="brand">Direct to Paybill</Badge>
            </div>

            <h3 className="mt-2 text-[1.25rem] font-semibold tracking-[-0.02em] text-foreground">
              Contribute straight from your phone
            </h3>
            <p className="mt-1.5 text-[13.5px] text-muted-foreground">
              Choose an amount, enter your M-Pesa number, and receive an instant PIN prompt right
              on your handset.
            </p>

            <div className="mt-7">
              <MpesaContributeWidget
                idPrefix="section"
                onCauseChange={(ref) => setAccountRef(ref)}
              />
            </div>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
};
