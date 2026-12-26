import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { CORE_VALUES } from '../data/fidipaData';
import { HairlineDraw, MaskedReveal } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

export const AboutSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <SectionFrame id="about" crosshairs>
      <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left Editorial Column: Heritage & Vision */}
        <div className="px-5 py-10 sm:px-8 lg:col-span-5 lg:py-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            01 / About FIDIPA
          </p>
          <MaskedReveal>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Rooted in dignity, guided by <span className="italic">human rights.</span>
            </h2>
          </MaskedReveal>

          <p className="mt-6 text-[14.5px] leading-[1.78] text-muted-foreground">
            Registered in Kenya in 2007 under the NGO Coordination Act,{' '}
            <span className="font-medium text-foreground">FIDIPA</span> is a grassroots,
            faith-based organization fostering unity, participation, and cooperation with
            marginalized rural and urban populations. Guided by a human rights-based approach
            (HRBA), our work is inspired by the holistic mission of{' '}
            <span className="italic text-foreground">“abundant life in Jesus Christ”</span>{' '}
            (John 10:10).
          </p>

          {/* Vision Pull-Quote with Crisp 2px FIDIPA Brand-Green Rule */}
          <div className="mt-10 border-l-2 border-primary pl-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Our Vision
            </p>
            <blockquote className="mt-2 font-serif text-[1.75rem] leading-[1.2] text-foreground">
              “A holistic, peaceful, and democratic society with justice for all.”
            </blockquote>
          </div>
        </div>

        {/* Right Editorial Column: Mission + shadcn Hairline Accordion for Core Values */}
        <div className="flex flex-col divide-y divide-border lg:col-span-7">
          <div className="px-5 py-10 sm:px-8 lg:py-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Our Mission
            </p>
            <h3 className="mt-2.5 text-[1.25rem] font-semibold leading-snug tracking-[-0.02em] text-foreground">
              Empowering underprivileged rural and urban populations to challenge oppressive
              structures and lead sustainable change.
            </h3>
            <p className="mt-3.5 text-[14.5px] leading-[1.75] text-muted-foreground">
              We accompany rights-holders to access justice and lead in promoting gender equity,
              peacebuilding, good governance, food security, environmental sustainability, and
              dignified livelihoods across seven Kenyan counties.
            </p>
          </div>

          {/* Interactive shadcn Core Values Accordion */}
          <div className="px-5 py-10 sm:px-8 lg:py-12">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Five Core Values
              </p>
              <span className="font-mono text-[11px] text-muted-foreground">01 — 05</span>
            </div>
            <HairlineDraw />

            <div className="divide-y divide-border border-y border-border">
              {CORE_VALUES.map((val, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={val.num}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-foreground"
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`font-mono text-xs ${
                            isOpen ? 'text-brand-ink font-semibold' : 'text-muted-foreground'
                          }`}
                        >
                          {val.num}
                        </span>
                        <span className="text-[14.5px] font-medium text-foreground">
                          {val.title}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-foreground' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-4 pl-9 pr-6 text-[13.5px] leading-[1.7] text-muted-foreground">
                            {val.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
};
