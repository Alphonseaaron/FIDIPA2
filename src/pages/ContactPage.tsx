import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MaskedReveal } from '../components/ui/MotionPrimitives';
import { SectionFrame } from '../components/ui/SectionFrame';
import { ContactSection } from '../components/ContactSection';

export const ContactPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { topic?: string } | null;
  const [initialTopic, setInitialTopic] = useState<string | undefined>(state?.topic);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (state?.topic) {
      setInitialTopic(state.topic);
      navigate('/contact', { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main>
      <SectionFrame>
        <div className="border-b border-border px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Overview / Contact</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-16">
          <div className="lg:col-span-7">
            <MaskedReveal immediate>
              <h1 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[1] tracking-[-0.025em] text-foreground">
                Let&apos;s build <span className="italic">resilient</span> communities together
                <span className="text-primary">.</span>
              </h1>
            </MaskedReveal>
          </div>
          <p className="text-[14.5px] leading-[1.7] text-muted-foreground lg:col-span-5">
            Reach our offices in Kisumu and Nairobi for grant partnerships, institutional
            coalitions, community legal guidance, or grassroots collaboration.
          </p>
        </div>
      </SectionFrame>

      <ContactSection initialTopic={initialTopic} standalone />
    </main>
  );
};
