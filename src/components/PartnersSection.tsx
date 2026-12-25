import React from 'react';
import { motion } from 'framer-motion';
import { PARTNERS_DATA } from '../data/fidipaData';
import { EDITORIAL_EASE, MaskedReveal } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

export const PartnersSection: React.FC = () => {
  return (
    <SectionFrame id="partners" crosshairs className="scroll-mt-14">
      {/* Header */}
      <div className="grid grid-cols-1 gap-4 border-b border-border px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-16">
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            05 / Strategic Alliances
          </p>
          <MaskedReveal>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Trusted by national &amp; <span className="italic">global partners.</span>
            </h2>
          </MaskedReveal>
        </div>
        <p className="text-[14.5px] leading-[1.7] text-muted-foreground lg:col-span-5">
          Collaborating with land-rights coalitions, climate networks, faith institutions, and
          international allies to advance systemic community resilience.
        </p>
      </div>

      {/* Vercel / Stripe-style 3×3 Hairline Institutional Grid */}
      <div className="grid grid-cols-1 bg-background sm:grid-cols-2 lg:grid-cols-3 [&>*]:border-b [&>*]:border-border sm:[&>*]:border-r">
        {PARTNERS_DATA.map((partner, idx) => (
          <motion.div
            key={partner.code}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: (idx % 3) * 0.04, ease: EDITORIAL_EASE }}
            className="group flex flex-col justify-between gap-6 p-6 transition-colors hover:bg-muted/45 sm:p-7"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-muted-foreground">{partner.code}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-border transition-colors duration-200 group-hover:bg-primary" />
            </div>
            <div>
              <h3 className="text-[15.5px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                {partner.name}
              </h3>
              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                {partner.domain}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionFrame>
  );
};
