import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  CONTRIBUTION_CAUSES,
  CONTRIBUTION_PRESETS,
  MPESA_CONFIG,
} from '../data/fidipaData';
import { Button } from './ui/Button';
import { useToast } from './ui/Toast';

interface MpesaContributeWidgetProps {
  idPrefix: string;
  initialCauseId?: string;
  onCauseChange?: (accountRef: string, causeLabel: string) => void;
}

interface FieldErrors {
  amount?: string;
  phone?: string;
}

type PaymentState =
  | { status: 'idle' }
  | { status: 'sending' }
  | {
      status: 'prompted';
      checkoutRequestId: string;
      phoneMasked: string;
      amount: number;
      accountRef: string;
      customerMessage: string;
    }
  | {
      status: 'completed';
      amount: number;
      receipt: string | null;
      causeLabel: string;
    }
  | {
      status: 'cancelled' | 'failed';
      message: string;
    }
  | {
      status: 'manual_fallback';
      reason: string;
      amount: number;
      accountRef: string;
    };

function normalizeKenyanPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-()+]+/g, '');
  if (/^0[71]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[71]\d{8}$/.test(digits)) return digits;
  if (/^[71]\d{8}$/.test(digits)) return `254${digits}`;
  return null;
}

function formatKes(value: number): string {
  return `KES ${value.toLocaleString('en-KE')}`;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 18000
): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export const MpesaContributeWidget: React.FC<MpesaContributeWidgetProps> = ({
  idPrefix,
  initialCauseId = 'general',
  onCauseChange,
}) => {
  const { toast } = useToast();

  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [causeId, setCauseId] = useState(initialCauseId);
  const [phone, setPhone] = useState('');
  const [donorName, setDonorName] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [paymentState, setPaymentState] = useState<PaymentState>({ status: 'idle' });
  const [checkingNow, setCheckingNow] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const pollStartedAtRef = useRef<number>(0);

  useEffect(() => {
    setCauseId(initialCauseId);
  }, [initialCauseId]);

  const activeCause = useMemo(
    () => CONTRIBUTION_CAUSES.find((c) => c.id === causeId) || CONTRIBUTION_CAUSES[0],
    [causeId]
  );

  useEffect(() => {
    onCauseChange?.(activeCause.accountRef, activeCause.label);
  }, [activeCause, onCauseChange]);

  const numericAmount = useMemo(() => {
    if (selectedPreset !== 'custom') return selectedPreset;
    const parsed = parseInt(customAmount.replace(/[^\d]/g, ''), 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [selectedPreset, customAmount]);

  const activeImpact = useMemo(() => {
    const exact = CONTRIBUTION_PRESETS.find((p) => p.amount === numericAmount);
    if (exact) return exact.impact;
    if (numericAmount >= 10000) {
      return 'Sustains multi-household women-led agribusiness, land-rights legal aid, and school mentorship.';
    }
    if (numericAmount >= 2500) {
      return 'Directly supports grassroots paralegal advocacy and rural community training sessions.';
    }
    if (numericAmount >= 10) {
      return 'Every shilling strengthens community-led justice, mentorship, and climate resilience across Kenya.';
    }
    return 'Select a preset or enter any custom amount from KES 10 upward.';
  }, [numericAmount]);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => () => stopPolling(), []);

  const copyValue = async (key: string, label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    toast(`${label} copied`, val);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const validateField = (
    field: keyof FieldErrors,
    overrides?: { phone?: string; amount?: number }
  ): string | undefined => {
    if (field === 'amount') {
      const amt = overrides?.amount ?? numericAmount;
      if (!amt || amt < MPESA_CONFIG.minAmount || amt > MPESA_CONFIG.maxAmount) {
        return `Enter an amount between ${formatKes(MPESA_CONFIG.minAmount)} and ${formatKes(MPESA_CONFIG.maxAmount)}.`;
      }
    }
    if (field === 'phone') {
      const p = (overrides?.phone ?? phone).trim();
      if (!p) return 'Enter your M-Pesa phone number to receive the payment prompt.';
      if (!normalizeKenyanPhone(p)) {
        return 'Use a valid Kenyan M-Pesa number (e.g. 0712 345 678 or 0112 345 678).';
      }
    }
    return undefined;
  };

  const pollStatusOnce = async (checkoutRequestId: string, amount: number, causeLabel: string) => {
    try {
      const res = await fetchWithTimeout(
        `./mpesa-status.php?checkoutRequestId=${encodeURIComponent(checkoutRequestId)}`,
        { headers: { Accept: 'application/json' } },
        10000
      );
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return;
      const data = await res.json();
      if (!data.ok) return;

      if (data.status === 'completed') {
        stopPolling();
        setPaymentState({
          status: 'completed',
          amount: data.amount || amount,
          receipt: data.receipt || null,
          causeLabel,
        });
        toast('Contribution confirmed', `Thank you for supporting FIDIPA (${formatKes(data.amount || amount)}).`);
      } else if (data.status === 'cancelled') {
        stopPolling();
        setPaymentState({
          status: 'cancelled',
          message: 'You cancelled the M-Pesa payment prompt on your phone. You can try again anytime.',
        });
      } else if (data.status === 'failed') {
        stopPolling();
        setPaymentState({
          status: 'failed',
          message:
            data.resultDesc ||
            'The M-Pesa payment could not be completed. Please check your balance or try again.',
        });
      }
    } catch {
      // Keep waiting quietly if a status check briefly drops
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentState.status === 'sending') return;

    setTouched({ amount: true, phone: true });

    const nextErrors: FieldErrors = {};
    const amtErr = validateField('amount');
    const phoneErr = validateField('phone');
    if (amtErr) nextErrors.amount = amtErr;
    if (phoneErr) nextErrors.phone = phoneErr;
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      document.getElementById(`${idPrefix}-mpesa-${firstKey}`)?.focus();
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setPaymentState({
        status: 'manual_fallback',
        reason:
          'You appear to be offline right now. You can still contribute straight from your phone using the M-Pesa Paybill details below:',
        amount: numericAmount,
        accountRef: activeCause.accountRef,
      });
      return;
    }

    const normalized = normalizeKenyanPhone(phone)!;
    stopPolling();
    setPaymentState({ status: 'sending' });

    try {
      const res = await fetchWithTimeout(
        './mpesa-stk.php',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            phone: normalized,
            amount: numericAmount,
            cause: activeCause.label,
            accountRef: activeCause.accountRef,
            donorName: donorName.trim(),
            website: honeypot,
          }),
        },
        18000
      );

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data.ok && data.checkoutRequestId) {
          const checkoutId = String(data.checkoutRequestId);
          setPaymentState({
            status: 'prompted',
            checkoutRequestId: checkoutId,
            phoneMasked: data.phoneMasked || `+${normalized.slice(0, 6)}***${normalized.slice(-3)}`,
            amount: numericAmount,
            accountRef: data.accountReference || activeCause.accountRef,
            customerMessage: 'Unlock your phone and enter your M-Pesa PIN to complete your contribution.',
          });
          toast('Payment prompt sent', `Check your phone to approve ${formatKes(numericAmount)}.`);

          pollStartedAtRef.current = Date.now();
          pollTimerRef.current = window.setInterval(() => {
            if (Date.now() - pollStartedAtRef.current > 95000) {
              stopPolling();
              return;
            }
            void pollStatusOnce(checkoutId, numericAmount, activeCause.label);
          }, 3500);
          return;
        }

        if (res.status === 422 && data.fields) {
          setErrors(data.fields);
          setPaymentState({ status: 'idle' });
          const firstField = Object.keys(data.fields)[0];
          if (firstField) document.getElementById(`${idPrefix}-mpesa-${firstField}`)?.focus();
          return;
        }

        if (data.code === 'NOT_CONFIGURED') {
          setPaymentState({
            status: 'manual_fallback',
            reason:
              'Instant phone prompts are being finalized. You can complete your contribution directly using the M-Pesa Paybill details below:',
            amount: numericAmount,
            accountRef: activeCause.accountRef,
          });
          return;
        }

        setPaymentState({
          status: 'failed',
          message:
            data.error ||
            "We couldn't send the M-Pesa payment prompt right now. Please try again or pay directly via Paybill.",
        });
        return;
      }
    } catch {
      // Fall through cleanly to direct Paybill card
    }

    setPaymentState({
      status: 'manual_fallback',
      reason:
        "We couldn't trigger an automatic prompt on your phone right now. You can still complete your contribution immediately via M-Pesa Paybill using the details below:",
      amount: numericAmount,
      accountRef: activeCause.accountRef,
    });
  };

  const resetFlow = () => {
    stopPolling();
    setPaymentState({ status: 'idle' });
  };

  const inputBase =
    'flex h-10 w-full rounded-md border bg-background px-3 py-2 text-[14px] text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background';

  return (
    <div className="space-y-5">
      {paymentState.status === 'completed' ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-primary/35 bg-brand-soft p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <h3 className="text-[15.5px] font-semibold text-foreground">
                Thank you — contribution confirmed
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                Your M-Pesa contribution of{' '}
                <span className="font-semibold text-foreground">
                  {formatKes(paymentState.amount)}
                </span>{' '}
                toward{' '}
                <span className="font-medium text-foreground">{paymentState.causeLabel}</span> has
                been received.
              </p>
              {paymentState.receipt && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 font-mono text-[12px] text-foreground">
                  <span className="text-muted-foreground">M-PESA RECEIPT:</span>
                  <span className="font-semibold text-brand-ink">{paymentState.receipt}</span>
                </div>
              )}
              <div className="mt-5">
                <Button type="button" variant="outline" size="sm" onClick={resetFlow}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Make another contribution</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : paymentState.status === 'prompted' ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-primary/35 bg-brand-soft p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="relative mt-1 flex h-3 w-3 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-primary" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-brand-ink">
                Payment Prompt Sent
              </p>
              <h3 className="mt-1 text-[15.5px] font-semibold text-foreground">
                Check your phone ({paymentState.phoneMasked})
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                {paymentState.customerMessage} Approve{' '}
                <span className="font-semibold text-foreground">
                  {formatKes(paymentState.amount)}
                </span>{' '}
                for account{' '}
                <span className="font-mono font-semibold text-foreground">
                  {paymentState.accountRef}
                </span>
                .
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={checkingNow}
                  onClick={async () => {
                    setCheckingNow(true);
                    await pollStatusOnce(
                      paymentState.checkoutRequestId,
                      paymentState.amount,
                      activeCause.label
                    );
                    setCheckingNow(false);
                  }}
                >
                  {checkingNow ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>Check payment status</span>
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={resetFlow}>
                  <span>Use another number</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={paymentState.status === 'sending'}
          className="space-y-5"
        >
          {/* Hidden bot honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor={`${idPrefix}-mpesa-website`}>Website</label>
            <input
              id={`${idPrefix}-mpesa-website`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {/* 1. Amount Selector */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13px] font-medium text-foreground">
                Contribution amount (KES) <span className="text-primary" aria-hidden="true">*</span>
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                Min {formatKes(MPESA_CONFIG.minAmount)}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Select contribution amount in Kenyan Shillings"
              className="grid grid-cols-3 gap-2 sm:grid-cols-6"
            >
              {CONTRIBUTION_PRESETS.map((preset) => {
                const active = selectedPreset === preset.amount;
                return (
                  <button
                    key={preset.amount}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setSelectedPreset(preset.amount);
                      setErrors((prev) => ({ ...prev, amount: undefined }));
                      if (paymentState.status !== 'idle') setPaymentState({ status: 'idle' });
                    }}
                    className={`rounded-md border px-2 py-2.5 font-mono text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      active
                        ? 'border-primary bg-brand-soft text-brand-ink'
                        : 'border-border bg-background text-foreground hover:bg-muted/60'
                    }`}
                  >
                    {preset.amount.toLocaleString('en-KE')}
                  </button>
                );
              })}

              <button
                type="button"
                role="radio"
                aria-checked={selectedPreset === 'custom'}
                onClick={() => {
                  setSelectedPreset('custom');
                  if (paymentState.status !== 'idle') setPaymentState({ status: 'idle' });
                  window.setTimeout(() => {
                    document.getElementById(`${idPrefix}-mpesa-amount`)?.focus();
                  }, 20);
                }}
                className={`rounded-md border px-2 py-2.5 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selectedPreset === 'custom'
                    ? 'border-primary bg-brand-soft text-brand-ink'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                Custom
              </button>
            </div>

            {selectedPreset === 'custom' && (
              <div className="relative pt-1">
                <span className="pointer-events-none absolute top-[calc(50%+2px)] left-3 -translate-y-1/2 font-mono text-[12px] font-medium text-muted-foreground">
                  KES
                </span>
                <input
                  id={`${idPrefix}-mpesa-amount`}
                  type="text"
                  inputMode="numeric"
                  value={customAmount}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 6);
                    setCustomAmount(digits);
                    if (paymentState.status !== 'idle') setPaymentState({ status: 'idle' });
                    if (touched.amount) {
                      const val = parseInt(digits, 10) || 0;
                      setErrors((prev) => ({
                        ...prev,
                        amount: validateField('amount', { amount: val }),
                      }));
                    }
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, amount: true }));
                    setErrors((prev) => ({ ...prev, amount: validateField('amount') }));
                  }}
                  placeholder="Enter amount (e.g. 1500)"
                  aria-label="Custom contribution amount in KES"
                  aria-invalid={Boolean(errors.amount)}
                  className={`${inputBase} pl-12 font-mono ${
                    errors.amount ? 'border-red-500 focus-visible:ring-red-500' : 'border-input'
                  }`}
                />
              </div>
            )}

            {errors.amount && (
              <p
                role="alert"
                className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.amount}</span>
              </p>
            )}

            <div className="rounded-md border border-border/80 bg-muted/45 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-brand-ink">
                Impact:{' '}
              </span>
              {activeImpact}
            </div>
          </div>

          {/* 2. Cause Designation */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={`${idPrefix}-mpesa-cause`}
                className="block text-[13px] font-medium text-foreground"
              >
                Direct your support
              </label>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">
                Acct: {activeCause.accountRef}
              </span>
            </div>
            <select
              id={`${idPrefix}-mpesa-cause`}
              value={causeId}
              onChange={(e) => {
                setCauseId(e.target.value);
                if (paymentState.status !== 'idle') setPaymentState({ status: 'idle' });
              }}
              className={`${inputBase} border-input`}
            >
              {CONTRIBUTION_CAUSES.map((cause) => (
                <option key={cause.id} value={cause.id} className="bg-background text-foreground">
                  {cause.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Phone Number + Optional Name */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor={`${idPrefix}-mpesa-phone`}
                className="block text-[13px] font-medium text-foreground"
              >
                M-Pesa phone number <span className="text-primary" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <Smartphone
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  id={`${idPrefix}-mpesa-phone`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setPhone(nextVal);
                    if (paymentState.status !== 'idle') setPaymentState({ status: 'idle' });
                    if (touched.phone) {
                      setErrors((prev) => ({
                        ...prev,
                        phone: validateField('phone', { phone: nextVal }),
                      }));
                    }
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, phone: true }));
                    setErrors((prev) => ({ ...prev, phone: validateField('phone') }));
                  }}
                  placeholder="0712 345 678"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? `${idPrefix}-mpesa-phone-error` : undefined}
                  required
                  className={`${inputBase} pl-9 font-mono ${
                    errors.phone ? 'border-red-500 focus-visible:ring-red-500' : 'border-input'
                  }`}
                />
              </div>
              {errors.phone && (
                <p
                  id={`${idPrefix}-mpesa-phone-error`}
                  role="alert"
                  className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${idPrefix}-mpesa-name`}
                className="block text-[13px] font-medium text-foreground"
              >
                Your name <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input
                id={`${idPrefix}-mpesa-name`}
                type="text"
                autoComplete="name"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="For receipt acknowledgment"
                className={`${inputBase} border-input`}
              />
            </div>
          </div>

          {/* Cancelled / Failed State */}
          {(paymentState.status === 'cancelled' || paymentState.status === 'failed') && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/35 bg-red-500/5 p-4 text-[13px]"
            >
              <p className="font-medium text-foreground">
                {paymentState.status === 'cancelled'
                  ? 'Payment prompt cancelled'
                  : "We couldn't send the payment prompt right now"}
              </p>
              <p className="mt-1 leading-relaxed text-muted-foreground">{paymentState.message}</p>
            </div>
          )}

          {/* Direct Paybill Fallback Card */}
          {paymentState.status === 'manual_fallback' && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-lg border border-primary/30 bg-brand-soft p-4 text-[13px]"
            >
              <p className="font-medium text-foreground">
                Pay directly via M-Pesa Paybill ({formatKes(paymentState.amount)})
              </p>
              <p className="mt-1 leading-relaxed text-muted-foreground">{paymentState.reason}</p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      Paybill Number
                    </p>
                    <p className="font-mono text-[14px] font-semibold text-foreground">
                      {MPESA_CONFIG.paybill}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Copy Paybill number"
                    onClick={() => copyValue('fb-paybill', 'Paybill Number', MPESA_CONFIG.paybill)}
                  >
                    {copiedKey === 'fb-paybill' ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      Account Name
                    </p>
                    <p className="font-mono text-[14px] font-semibold text-foreground">
                      {paymentState.accountRef}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Copy Account name"
                    onClick={() => copyValue('fb-acct', 'Account Name', paymentState.accountRef)}
                  >
                    {copiedKey === 'fb-acct' ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Submit CTA + Assurance */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>Secure M-Pesa payment · Instant mobile confirmation</span>
            </p>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={paymentState.status === 'sending'}
            >
              {paymentState.status === 'sending' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending M-Pesa prompt…</span>
                </>
              ) : (
                <>
                  <Smartphone className="h-4 w-4" />
                  <span>
                    Send M-Pesa prompt{numericAmount >= 10 ? ` · ${formatKes(numericAmount)}` : ''}
                  </span>
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
