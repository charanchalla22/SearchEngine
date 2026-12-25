'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy } from 'lucide-react';
import {
  DEPLOYMENT_INTEREST_OPTIONS,
  WAITLIST_SECTION_CONTENT,
} from '@/data/capabilities';
import { BorderGlow } from '@/components/ui/BorderGlow';
import StarBorder from '@/components/ui/StarBorder';
import { LoadingButtonContent } from '@/components/ui/LoadingButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { setupFocusRevealSection } from '@/lib/motion/focusReveal';
import {
  WAITLIST_ROLES,
  WAITLIST_USE_CASES,
  waitlistRegistrationSchema,
  type EmailPreferences,
} from '@/types/leedscout';
import type { z } from 'zod';
import { cn } from '@/lib/utils';

type FormValues = z.infer<typeof waitlistRegistrationSchema>;

const FIELD_EASE = [0.22, 1, 0.36, 1] as const;

export function WaitlistScene() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const stepContentRef = useRef<HTMLDivElement>(null);

  const glowColors: [string, string, string] = isLight
    ? ['#1d4ed8', '#312e81', '#4f46e5']
    : ['#3b82f6', '#38bdf8', '#818cf8'];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    let mounted = true;
    let cleanup: (() => void) | undefined;

    setupFocusRevealSection(el, [
      { selector: '.waitlist-head', y: 20, scale: 0.97, blur: 5 },
      { selector: '.waitlist-form-reveal', y: 24, scale: 0.96, blur: 6, duration: 0.85 },
    ]).then((fn) => {
      if (mounted) cleanup = fn;
      else fn();
    });

    return () => {
      mounted = false;
      cleanup?.();
    };
  }, [reducedMotion]);

  const [step, setStep] = useState<1 | 2>(1);
  const [stepHeight, setStepHeight] = useState<number | 'auto'>('auto');
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [deploymentInterest, setDeploymentInterest] =
    useState<(typeof DEPLOYMENT_INTEREST_OPTIONS)[number]>('Cloud');
  const [honeypot, setHoneypot] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    applicantId: string;
    referenceId: string;
    email: string;
    fullName: string;
    emailPreferences: EmailPreferences;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const {
    register,
    trigger,
    getValues,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(waitlistRegistrationSchema),
    shouldUnregister: false,
    defaultValues: {
      fullName: '',
      email: '',
      organization: '',
      role: undefined,
      useCase: undefined,
      message: '',
      consent: undefined,
    },
  });

  // Smoothly track active step content height so container transitions cleanly (450–600ms)
  useLayoutEffect(() => {
    const inner = stepContentRef.current;
    if (!inner || confirmed) return;

    const measure = () => {
      const h = inner.offsetHeight;
      if (h > 0) setStepHeight(h);
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [step, confirmed, errors, step1Error, serverError]);

  const handleContinueStep = async () => {
    setStep1Error(null);
    const valid = await trigger('email');
    if (!valid) {
      setStep1Error('Enter a valid email address, like you@company.com.');
      return;
    }
    setStep(2);
  };

  const onSubmit = async (data: FormValues) => {
    setServerError(null);
    if (honeypot) return;

    const cleanNotes = data.message?.trim() ?? '';
    const messageWithDeploy = cleanNotes
      ? `[Deployment: ${deploymentInterest}] ${cleanNotes}`
      : `[Deployment: ${deploymentInterest}]`;

    try {
      const { registerWaitlistApplicant } = await import('@/lib/services/waitlist.service');
      const result = await registerWaitlistApplicant({
        fullName: data.fullName,
        email: data.email,
        organization: data.organization,
        role: data.role,
        useCase: data.useCase,
        message: messageWithDeploy,
        consent: data.consent,
        registrationSource: 'landing-waitlist',
      });

      fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'waitlist_confirmation',
          subject: 'Welcome to the SearchEngine Waitlist',
          bodyText:
            'Thank you for joining the SearchEngine early access waitlist. Your registration is currently Pending review. Keep your Reference ID safe to check your status anytime.',
          recipients: [
            {
              id: result.applicantId,
              email: data.email,
              fullName: data.fullName,
              referenceId: result.referenceId,
            },
          ],
          includeUnsubscribe: true,
        }),
      }).catch(() => {});

      setConfirmed({
        applicantId: result.applicantId,
        referenceId: result.referenceId,
        email: data.email,
        fullName: data.fullName,
        emailPreferences: result.emailPreferences,
      });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to complete registration. Please check your details and try again.'
      );
    }
  };

  const handleCopyRef = () => {
    if (!confirmed) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(confirmed.referenceId).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handlePreferenceToggle = async (key: 'roadmap' | 'announcements', val: boolean) => {
    if (!confirmed) return;
    const nextPrefs: EmailPreferences = {
      ...confirmed.emailPreferences,
      [key]: val,
    };
    setConfirmed({ ...confirmed, emailPreferences: nextPrefs });
    setSavingPrefs(true);
    try {
      const { updateWaitlistEmailPreferences } = await import('@/lib/services/waitlist.service');
      await updateWaitlistEmailPreferences(confirmed.applicantId, nextPrefs);
    } catch {
      // Keep UI optimistic
    } finally {
      setSavingPrefs(false);
    }
  };

  const capturedEmail = getValues('email');
  const inputBaseClass =
    'w-full rounded-xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-3 font-body text-[15.5px] text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-all duration-200 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none';

  return (
    <section
      id="waitlist"
      ref={sectionRef}
      aria-label="Early Access Waitlist"
      className="relative z-10 scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--ambient-glow) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="waitlist-head mb-10 text-center sm:mb-12">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {WAITLIST_SECTION_CONTENT.heading}
          </h2>
          <p className="mt-4 mx-auto max-w-[54ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {WAITLIST_SECTION_CONTENT.subhead}
          </p>
        </div>

        {!confirmed ? (
          <BorderGlow
            edgeSensitivity={30}
            glowColor="217 91 60"
            borderRadius={28}
            glowRadius={40}
            glowIntensity={0.95}
            coneSpread={25}
            animated={false}
            colors={glowColors}
            className="waitlist-form-reveal"
          >
            <div className="glass-optical relative rounded-[28px] p-6 sm:p-9 lg:p-10">
              {/* Clean Animated Progress Header */}
              <div className="mb-7">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 font-body text-[14.5px]">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full font-mono text-[12.5px] font-medium transition-colors duration-300',
                          step === 1
                            ? 'bg-[var(--accent)] text-white shadow-[0_0_12px_var(--ambient-glow)]'
                            : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        )}
                      >
                        {step === 2 ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : '1'}
                      </span>
                      <span
                        className={cn(
                          'transition-colors duration-300',
                          step === 1
                            ? 'font-medium text-[var(--foreground)]'
                            : 'text-[var(--foreground-secondary)]'
                        )}
                      >
                        Email
                      </span>
                    </div>

                    <span className="h-px w-6 bg-[var(--border)]" aria-hidden="true" />

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full font-mono text-[12.5px] font-medium transition-colors duration-300',
                          step === 2
                            ? 'bg-[var(--accent)] text-white shadow-[0_0_12px_var(--ambient-glow)]'
                            : 'border border-[var(--border)] text-[var(--foreground-muted)]'
                        )}
                      >
                        2
                      </span>
                      <span
                        className={cn(
                          'transition-colors duration-300',
                          step === 2
                            ? 'font-medium text-[var(--foreground)]'
                            : 'text-[var(--foreground-muted)]'
                        )}
                      >
                        Profile &amp; Use Case
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 font-mono text-[13px] text-[var(--foreground-muted)]">
                    {step} / 2
                  </span>
                </div>

                {/* Continuous animated step progress track */}
                <div
                  aria-hidden="true"
                  className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-[var(--border)]"
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleX: step === 1 ? 0.5 : 1 }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.52, ease: FIELD_EASE }
                    }
                    className="h-full origin-left rounded-full bg-[var(--accent)]"
                  />
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* Smooth height-transitioning container (keeps overflow visible so StarBorder glow is never clipped) */}
                <motion.div
                  ref={contentWrapRef}
                  animate={
                    reducedMotion || stepHeight === 'auto'
                      ? undefined
                      : { height: stepHeight }
                  }
                  transition={{ duration: 0.52, ease: FIELD_EASE }}
                  className="overflow-visible"
                >
                  <div ref={stepContentRef}>
                    <AnimatePresence mode="wait" initial={false}>
                      {step === 1 ? (
                        <motion.div
                          key="waitlist-step-1"
                          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
                          transition={{ duration: 0.32, ease: FIELD_EASE }}
                          className="flex flex-col gap-5 pb-1"
                        >
                          <label className="flex flex-col gap-2.5">
                            <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                              Work or personal email address *
                            </span>
                            <div className="flex flex-col gap-3 sm:flex-row">
                              <input
                                type="email"
                                placeholder="you@company.com"
                                autoComplete="email"
                                {...register('email')}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    void handleContinueStep();
                                  }
                                }}
                                className="flex-1 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-3.5 font-body text-[16px] text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-all duration-200 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                              />
                              <StarBorder
                                type="button"
                                onClick={handleContinueStep}
                                theme={isLight ? 'light' : 'dark'}
                                color="#ffffff"
                                trailColor={isLight ? '#2563eb' : '#38bdf8'}
                                outerGlowColor={isLight ? '#1d4ed8' : '#3b82f6'}
                                backgroundColor={
                                  isLight
                                    ? 'linear-gradient(165deg, #2563eb 0%, #1d4ed8 52%, #1e3a8a 100%)'
                                    : 'linear-gradient(165deg, #4b8dff 0%, #3b82f6 50%, #2563eb 100%)'
                                }
                                textColor="#ffffff"
                                borderColor={
                                  isLight ? 'rgba(30, 58, 138, 0.36)' : 'rgba(147, 197, 253, 0.28)'
                                }
                                duration={5.5}
                                trailLength={0.22}
                                thickness={1.75}
                                radius={16}
                                glow={0.9}
                                hover="brighten"
                                clickPulse
                                className="group/btn shrink-0 px-7 py-3.5 font-body text-[15.5px] font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                              >
                                <span>Continue</span>
                                <ArrowRight
                                  className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </StarBorder>
                            </div>
                            {(step1Error || errors.email) && (
                              <span role="alert" className="text-[14px] text-[var(--error)]">
                                {step1Error || errors.email?.message}
                              </span>
                            )}
                          </label>

                          <p className="font-body text-[14.5px] leading-[1.6] text-[var(--foreground-muted)]">
                            {WAITLIST_SECTION_CONTENT.privacyNote}
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="waitlist-step-2"
                          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                          transition={{ duration: 0.42, ease: FIELD_EASE }}
                          className="flex flex-col gap-5 pb-1"
                        >
                          {/* Confirmed Email Recap Strip */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.34, delay: 0.04, ease: FIELD_EASE }}
                            className="glass-subtle flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="font-body text-[13.5px] text-[var(--foreground-muted)]">
                                Email:
                              </span>
                              <span className="truncate font-body text-[15px] font-medium text-[var(--foreground)]">
                                {capturedEmail}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-body text-[13.5px] font-medium text-[var(--accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                          </motion.div>

                          {/* Row 1: Name & Organization */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.08, ease: FIELD_EASE }}
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
                          >
                            <label className="flex flex-col gap-2">
                              <span className="font-body text-[14.5px] font-medium text-[var(--foreground)]">
                                Full Name *
                              </span>
                              <input
                                type="text"
                                placeholder="Elena Vance"
                                autoComplete="name"
                                {...register('fullName')}
                                className={inputBaseClass}
                              />
                              {errors.fullName && (
                                <span role="alert" className="text-[13.5px] text-[var(--error)]">
                                  {errors.fullName.message}
                                </span>
                              )}
                            </label>

                            <label className="flex flex-col gap-2">
                              <span className="font-body text-[14.5px] font-medium text-[var(--foreground)]">
                                Company / Organization{' '}
                                <span className="font-normal text-[var(--foreground-muted)]">
                                  (Optional)
                                </span>
                              </span>
                              <input
                                type="text"
                                placeholder="Vance AI Labs"
                                autoComplete="organization"
                                {...register('organization')}
                                className={inputBaseClass}
                              />
                            </label>
                          </motion.div>

                          {/* Row 2: Role & Primary Use Case */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.13, ease: FIELD_EASE }}
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
                          >
                            <label className="flex flex-col gap-2">
                              <span className="font-body text-[14.5px] font-medium text-[var(--foreground)]">
                                Role *
                              </span>
                              <select
                                {...register('role')}
                                defaultValue=""
                                className={cn(inputBaseClass, 'bg-[var(--surface)]')}
                              >
                                <option value="" disabled>
                                  Select your role
                                </option>
                                {WAITLIST_ROLES.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                              {errors.role && (
                                <span role="alert" className="text-[13.5px] text-[var(--error)]">
                                  {errors.role.message}
                                </span>
                              )}
                            </label>

                            <label className="flex flex-col gap-2">
                              <span className="font-body text-[14.5px] font-medium text-[var(--foreground)]">
                                Primary Use Case *
                              </span>
                              <select
                                {...register('useCase')}
                                defaultValue=""
                                className={cn(inputBaseClass, 'bg-[var(--surface)]')}
                              >
                                <option value="" disabled>
                                  Select primary use case
                                </option>
                                {WAITLIST_USE_CASES.map((uc) => (
                                  <option key={uc} value={uc}>
                                    {uc}
                                  </option>
                                ))}
                              </select>
                              {errors.useCase && (
                                <span role="alert" className="text-[13.5px] text-[var(--error)]">
                                  {errors.useCase.message}
                                </span>
                              )}
                            </label>
                          </motion.div>

                          {/* Row 3: Deployment Preference */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.18, ease: FIELD_EASE }}
                            className="flex flex-col gap-2"
                          >
                            <span className="font-body text-[14.5px] font-medium text-[var(--foreground)]">
                              Deployment Interest
                            </span>
                            <div
                              role="radiogroup"
                              aria-label="Deployment interest"
                              className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                            >
                              {DEPLOYMENT_INTEREST_OPTIONS.map((opt) => {
                                const selected = deploymentInterest === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => setDeploymentInterest(opt)}
                                    className={cn(
                                      'cursor-pointer rounded-xl border px-3.5 py-2.5 font-body text-[14.5px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                                      selected
                                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                                        : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)] hover:border-[var(--glass-border)] hover:text-[var(--foreground)]'
                                    )}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>

                          {/* Row 4: Message Textarea */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.22, ease: FIELD_EASE }}
                          >
                            <label className="flex flex-col gap-2">
                              <span className="font-body text-[14.5px] font-medium text-[var(--foreground)]">
                                What do you want to build or solve?{' '}
                                <span className="font-normal text-[var(--foreground-muted)]">
                                  (Optional)
                                </span>
                              </span>
                              <textarea
                                rows={3}
                                placeholder="A support assistant that cites live sources, a research workflow…"
                                {...register('message')}
                                className={cn(inputBaseClass, 'resize-y min-h-[86px]')}
                              />
                            </label>
                          </motion.div>

                          <input
                            type="text"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                            className="hidden"
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                          />

                          {/* Consent Checkbox */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.34, delay: 0.26, ease: FIELD_EASE }}
                          >
                            <label className="flex cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                {...register('consent')}
                                className="mt-1 h-4 w-4 shrink-0 rounded border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--accent)] focus:ring-[var(--accent)]"
                              />
                              <span className="font-body text-[14.5px] leading-[1.58] text-[var(--foreground-secondary)]">
                                I agree to the{' '}
                                <Link
                                  href="/privacy"
                                  prefetch={false}
                                  className="text-[var(--accent)] hover:underline"
                                >
                                  Privacy Policy
                                </Link>{' '}
                                and consent to receiving waitlist status updates and early-access
                                announcements.
                              </span>
                            </label>
                            {errors.consent && (
                              <span role="alert" className="mt-1.5 block text-[13.5px] text-[var(--error)]">
                                {errors.consent.message}
                              </span>
                            )}
                          </motion.div>

                          {serverError && (
                            <div
                              role="alert"
                              className="rounded-xl border border-[var(--error)]/40 bg-[var(--error)]/10 px-4 py-3 font-body text-[14px] text-[var(--error)]"
                            >
                              {serverError}
                            </div>
                          )}

                          {/* Final Submission CTA with React Bits StarBorder (exclusive use) */}
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.3, ease: FIELD_EASE }}
                            className="pt-1"
                          >
                            <StarBorder
                              type="submit"
                              disabled={isSubmitting}
                              aria-busy={isSubmitting || undefined}
                              color="#ffffff"
                              trailColor={isLight ? '#2563eb' : '#38bdf8'}
                              outerGlowColor={isLight ? '#1d4ed8' : '#3b82f6'}
                              backgroundColor={
                                isLight
                                  ? 'linear-gradient(165deg, #2563eb 0%, #1d4ed8 52%, #1e3a8a 100%)'
                                  : 'linear-gradient(165deg, #4b8dff 0%, #3b82f6 50%, #2563eb 100%)'
                              }
                              textColor="#ffffff"
                              borderColor={
                                isLight ? 'rgba(30, 58, 138, 0.36)' : 'rgba(147, 197, 253, 0.28)'
                              }
                              duration={5.5}
                              direction="clockwise"
                              stars={1}
                              trailLength={0.22}
                              thickness={1.75}
                              radius={14}
                              glow={0.92}
                              hover="brighten"
                              sparkle={false}
                              clickPulse
                              theme={isLight ? 'light' : 'dark'}
                              style={{
                                boxShadow: isLight
                                  ? '0 10px 28px -10px rgba(29, 78, 216, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.32)'
                                  : '0 10px 28px -8px rgba(59, 130, 246, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
                              }}
                              className="w-full py-3.5 text-[15.5px] font-medium transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.985]"
                            >
                              <LoadingButtonContent
                                loading={isSubmitting}
                                loadingLabel="Joining the waitlist..."
                              >
                                <span>{WAITLIST_SECTION_CONTENT.ctaLabel}</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </LoadingButtonContent>
                            </StarBorder>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>

                <div className="mt-7 flex flex-col items-center justify-center gap-3 border-t border-[var(--border)] pt-6 text-center sm:flex-row sm:justify-between sm:text-left">
                  <Link
                    href="/waitlist/status"
                    prefetch={false}
                    className="editorial-link font-body text-[14.5px] font-medium text-[var(--accent)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                  >
                    <span>Already joined? Check your position</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-4 font-body text-[14px] text-[var(--foreground-secondary)]">
                    <Link
                      href="/login"
                      prefetch={false}
                      className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                    >
                      Sign in
                    </Link>
                    <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
                    <Link
                      href="/signup"
                      prefetch={false}
                      className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                    >
                      Create account
                    </Link>
                  </div>
                </div>
              </form>
            </div>
          </BorderGlow>
        ) : (
          <BorderGlow
            edgeSensitivity={30}
            glowColor="217 91 60"
            borderRadius={28}
            glowRadius={40}
            glowIntensity={0.85}
            coneSpread={25}
            animated={false}
            colors={glowColors}
          >
            <div
              role="status"
              aria-live="polite"
              className="glass-optical flex flex-col items-center gap-6 rounded-[28px] p-8 text-center sm:p-10"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--success)]/40 bg-[var(--success)]/15 text-[var(--success)]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-display text-3xl font-normal text-[var(--foreground)]">
                  You&apos;re on the list!
                </h3>
                <p className="max-w-lg font-body text-[16px] text-[var(--foreground-secondary)]">
                  Thank you for joining the SearchEngine waitlist. Your registration is saved with
                  status <strong className="text-[var(--foreground)]">Pending</strong> for review.
                </p>
              </div>

              <div className="glass-subtle flex w-full flex-col items-center justify-between gap-3 rounded-xl p-4 sm:flex-row">
                <div className="flex flex-col items-start">
                  <span className="font-body text-[14px] text-[var(--foreground-muted)]">
                    Waitlist Reference ID
                  </span>
                  <span className="font-mono text-[16px] text-[var(--accent-amber)] tabular-nums">
                    {confirmed.referenceId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--glass-border)] bg-[var(--surface)] px-4 py-2 font-body text-[14px] text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy ID'}</span>
                </button>
              </div>

              <div className="glass-subtle flex w-full flex-col gap-3 rounded-xl p-5 text-left">
                <div className="flex items-center justify-between">
                  <h4 className="font-title text-[16px] font-medium text-[var(--foreground)]">
                    Email Communication Preferences
                  </h4>
                  {savingPrefs && (
                    <span className="font-body text-[14px] text-[var(--accent)]">Saving...</span>
                  )}
                </div>

                <label className="flex cursor-pointer items-center justify-between">
                  <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                    Early Access Invitations (Essential)
                  </span>
                  <input
                    type="checkbox"
                    checked
                    disabled
                    className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between">
                  <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                    Development Progress &amp; Roadmap Updates
                  </span>
                  <input
                    type="checkbox"
                    checked={confirmed.emailPreferences.roadmap}
                    onChange={(e) => handlePreferenceToggle('roadmap', e.target.checked)}
                    className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between">
                  <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                    Beta Launch Announcements
                  </span>
                  <input
                    type="checkbox"
                    checked={confirmed.emailPreferences.announcements}
                    onChange={(e) => handlePreferenceToggle('announcements', e.target.checked)}
                    className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] focus:ring-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/waitlist/status"
                  prefetch={false}
                  className="glass-frosted rounded-xl px-5 py-2.5 font-body text-[15px] font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
                >
                  Check Your Position
                </Link>
              </div>
            </div>
          </BorderGlow>
        )}

        <p className="mt-8 font-body text-[14.5px] leading-[1.65] text-[var(--foreground-secondary)]">
          <strong className="font-medium text-[var(--foreground)]">What to expect.</strong>{' '}
          {WAITLIST_SECTION_CONTENT.expectationNote}
        </p>
      </div>
    </section>
  );
}
