import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Copy, ShieldCheck, Smartphone } from 'lucide-react';
import { CONTRIBUTION_CAUSES, MPESA_CONFIG } from '../data/fidipaData';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { MaskedReveal } from '../components/ui/MotionPrimitives';
import { SectionFrame } from '../components/ui/SectionFrame';
import { useToast } from '../components/ui/Toast';
import { MpesaContributeWidget } from '../components/MpesaContributeWidget';

export const ContributePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const initialState = location.state as { causeId?: string } | null;
  const matchedCause =
    CONTRIBUTION_CAUSES.find((c) => c.id === initialState?.causeId) || CONTRIBUTION_CAUSES[0];

  const [causeId, setCauseId] = useState(matchedCause.id);
  const [accountRef, setAccountRef] = useState(matchedCause.accountRef);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (initialState?.causeId) {
      setCauseId(matchedCause.id);
      setAccountRef(matchedCause.accountRef);
      // Clear history state immediately so refreshing starts cleanly without replaying navigation state
      navigate('/contribute', { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    `Select Pay Bill and enter Business Number ${MPESA_CONFIG.paybill}`,
    `Enter Account Number ${accountRef}`,
    'Enter your contribution amount and M-Pesa PIN to confirm',
  ];

  const stewardshipPoints = [
    {
      num: '01',
      title: 'Registered National NGO',
      text: 'Established in Kenya in 2007 under the NGO Coordination Act with independent Board oversight.',
    },
    {
      num: '02',
      title: 'Community-Led Impact',
      text: 'Contributions fund paralegal clinics, school mentorship, tree nurseries, and women-led enterprises across 7 counties.',
    },
    {
      num: '03',
      title: 'Direct Accountability',
      text: 'Need an institutional receipt or grant proposal for your organization? Reach our secretariat anytime.',
    },
  ];

  return (
    <main>
      {/* Editorial Header */}
      <SectionFrame>
        <div className="border-b border-border px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Overview / Support FIDIPA</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-16">
          <div className="lg:col-span-7">
            <MaskedReveal immediate>
              <h1 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[1] tracking-[-0.025em] text-foreground">
                Fuel grassroots <span className="italic">justice</span> across Kenya
                <span className="text-primary">.</span>
              </h1>
            </MaskedReveal>
          </div>
          <p className="text-[14.5px] leading-[1.7] text-muted-foreground lg:col-span-5">
            Stand with women rights-holders, rural schoolgirls, youth leaders, and smallholder
            farmers across Kisumu, Nairobi, and Kwale through a direct M-Pesa contribution.
          </p>
        </div>
      </SectionFrame>

      {/* Main Split: Paybill Ledger + Instant M-Pesa Prompt Form */}
      <SectionFrame crosshairs>
        <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: Manual M-Pesa Paybill Reference */}
          <div className="bg-background lg:col-span-5">
            <div className="border-b border-border px-5 py-7 sm:px-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Lipa na M-Pesa · Paybill
              </p>
              <h2 className="mt-2 text-[1.2rem] font-semibold tracking-[-0.02em] text-foreground">
                Direct Paybill details
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                Prefer paying directly from your M-Pesa menu? Copy the Business Number and Account
                Reference below.
              </p>
            </div>

            <div className="divide-y divide-border">
              <div className="flex items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/35 sm:px-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      Paybill Business Number
                    </p>
                    {MPESA_CONFIG.isPlaceholder && <Badge variant="outline">Updating Soon</Badge>}
                  </div>
                  <p className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[0.08em] text-foreground">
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
                  <p className="mt-1 font-mono text-[1.1rem] font-semibold tracking-[0.04em] text-brand-ink">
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

              <div className="px-5 py-6 sm:px-8">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                  How to contribute via M-Pesa menu
                </p>
                <ol className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-muted-foreground">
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

          {/* Right: Instant Phone Prompt Contribution Form */}
          <div className="bg-background px-5 py-10 sm:px-8 lg:col-span-7 lg:py-12">
            <div className="max-w-[560px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>M-Pesa Express · Instant Phone Prompt</span>
                </p>
                <Badge variant="brand">Direct to Paybill</Badge>
              </div>

              <h2 className="mt-2 text-[1.3rem] font-semibold tracking-[-0.02em] text-foreground">
                Contribute straight from your phone
              </h2>
              <p className="mt-1.5 text-[13.5px] text-muted-foreground">
                Choose an amount, enter your M-Pesa number, and approve the payment prompt on your
                phone with your PIN.
              </p>

              <div className="mt-7">
                <MpesaContributeWidget
                  idPrefix="page"
                  initialCauseId={causeId}
                  onCauseChange={(ref) => setAccountRef(ref)}
                />
              </div>
            </div>
          </div>
        </div>
      </SectionFrame>

      {/* Stewardship & Accountability Strip */}
      <SectionFrame subtle>
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {stewardshipPoints.map((item) => (
            <div key={item.num} className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-brand-ink">{item.num}</span>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-8 sm:px-8">
          <p className="text-[14px] text-muted-foreground">
            Representing a foundation, church, or institutional grant partner?
          </p>
          <Link to="/contact" state={{ topic: 'Strategic Partnership & Grants' }}>
            <Button type="button" variant="outline" size="md">
              <span>Discuss a grant partnership</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </SectionFrame>
    </main>
  );
};
