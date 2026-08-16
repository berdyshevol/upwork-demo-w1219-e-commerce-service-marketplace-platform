'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { localized, money, translator } from '@/lib/i18n';
import { indicativeTotal, isAnswered, missingAnswers, stepperValue } from '@/lib/pricing';
import { sortedQuestions } from '@/lib/seed';
import { selectionQuery } from '@/lib/state';
import type { Answers, Lang, Question, Service } from '@/lib/types';

/**
 * One renderer for every service. It switches on `question.type` from the
 * seeded config and nothing else — there is no per-service branch anywhere,
 * which is what makes "add a service" a JSON edit.
 */

function withDefaults(questions: Question[], initial: Answers): Answers {
  const answers: Answers = { ...initial };
  for (const q of questions) {
    if (answers[q.id] !== undefined && answers[q.id] !== '') continue;
    if (q.type === 'stepper') answers[q.id] = String(q.default ?? q.min ?? 1);
    if (q.type === 'toggle') answers[q.id] = 'no';
  }
  return answers;
}

export function QuestionForm({
  service,
  lang,
  initialAnswers,
}: {
  service: Service;
  lang: Lang;
  initialAnswers: Answers;
}) {
  const t = translator(lang);
  const router = useRouter();
  const questions = useMemo(() => sortedQuestions(service), [service]);
  const [answers, setAnswers] = useState<Answers>(() => withDefaults(questions, initialAnswers));
  const [showErrors, setShowErrors] = useState(false);

  // The in-progress selection belongs in the URL: it makes the screen
  // refresh-safe and the link shareable without any server-side session.
  useEffect(() => {
    const qs = selectionQuery({ answers });
    window.history.replaceState(null, '', `${window.location.pathname}${qs}`);
  }, [answers]);

  const set = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const missing = missingAnswers(service, answers);

  const onContinue = () => {
    if (missing.length > 0) {
      setShowErrors(true);
      return;
    }
    router.push(`/service/${service.slug}/when${selectionQuery({ answers })}`);
  };

  return (
    <div className="space-y-4">
      <ol className="space-y-4">
        {questions.map((q, index) => {
          const unanswered = showErrors && q.required && !isAnswered(q, answers);
          return (
            <li
              key={q.id}
              data-testid={`question-${q.id}`}
              data-qtype={q.type}
              className={`card space-y-3 p-5 ${unanswered ? 'border-red-400' : ''}`}
            >
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-brand-600">
                  {t('questions.step', { n: index + 1, m: questions.length })}
                </p>
                <h2 className="text-lg font-semibold">
                  {localized(q, 'label', lang)}
                  {q.required ? <span className="ms-1 text-red-500">*</span> : null}
                </h2>
                {q.hint_en ? (
                  <p className="text-sm text-ink-500">{localized(q, 'hint', lang)}</p>
                ) : null}
              </div>

              {q.type === 'select' ? (
                <div className="flex flex-wrap gap-2">
                  {(q.options ?? []).map((opt) => {
                    const selected = answers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        data-testid={`option-${q.id}-${opt.value}`}
                        data-selected={selected ? 'true' : 'false'}
                        aria-pressed={selected}
                        onClick={() => set(q.id, opt.value)}
                        className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                          selected
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-[#d7dee4] text-ink-700 hover:border-brand-500'
                        }`}
                      >
                        {localized(opt, 'label', lang)}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {q.type === 'stepper' ? (
                <div
                  data-testid={`stepper-${q.id}`}
                  className="flex w-fit items-center gap-4 rounded-xl border border-[#d7dee4] px-3 py-2"
                >
                  <button
                    type="button"
                    data-testid={`stepper-${q.id}-dec`}
                    aria-label="-"
                    onClick={() => set(q.id, String(stepperValue(q, answers) - 1))}
                    disabled={stepperValue(q, answers) <= (q.min ?? 1)}
                    className="h-8 w-8 rounded-lg border border-[#d7dee4] text-lg leading-none disabled:opacity-40"
                  >
                    −
                  </button>
                  <span
                    data-testid={`stepper-${q.id}-value`}
                    className="min-w-6 text-center text-lg font-semibold tabular-nums"
                  >
                    {stepperValue(q, answers)}
                  </span>
                  <button
                    type="button"
                    data-testid={`stepper-${q.id}-inc`}
                    aria-label="+"
                    onClick={() => set(q.id, String(stepperValue(q, answers) + 1))}
                    disabled={stepperValue(q, answers) >= (q.max ?? 99)}
                    className="h-8 w-8 rounded-lg border border-[#d7dee4] text-lg leading-none disabled:opacity-40"
                  >
                    +
                  </button>
                  <span className="text-sm text-ink-500">
                    +{money(q.unitDelta ?? 0, lang)} / {localized(q, 'unitLabel', lang)}
                  </span>
                </div>
              ) : null}

              {q.type === 'toggle' ? (
                <button
                  type="button"
                  role="switch"
                  data-testid={`toggle-${q.id}`}
                  aria-checked={answers[q.id] === 'yes'}
                  onClick={() => set(q.id, answers[q.id] === 'yes' ? 'no' : 'yes')}
                  className="flex items-center gap-3"
                >
                  <span
                    aria-hidden
                    className={`relative h-6 w-11 rounded-full transition ${
                      answers[q.id] === 'yes' ? 'bg-brand-500' : 'bg-[#cfd7dd]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        answers[q.id] === 'yes' ? 'start-5.5' : 'start-0.5'
                      }`}
                    />
                  </span>
                  <span className="text-sm font-medium text-ink-700">
                    {answers[q.id] === 'yes' ? t('toggle.on') : t('toggle.off')} · +
                    {money(q.priceDelta ?? 0, lang)}
                  </span>
                </button>
              ) : null}

              {unanswered ? (
                <p data-testid={`required-${q.id}`} className="text-sm font-medium text-red-600">
                  {t('questions.required')}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {showErrors && missing.length > 0 ? (
        <p
          data-testid="questions-error"
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {t('questions.error')}
        </p>
      ) : null}

      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-sm text-ink-500">{t('questions.running')}</p>
          <p data-testid="running-price" className="text-2xl font-semibold">
            {money(indicativeTotal(service, answers), lang)}
          </p>
          <p className="text-xs text-ink-500">{t('questions.runningNote')}</p>
        </div>
        <button
          type="button"
          data-testid="questions-continue"
          onClick={onContinue}
          className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700"
        >
          {t('questions.continue')}
          <span aria-hidden data-testid="cta-arrow" className="flip-rtl">
            →
          </span>
        </button>
      </div>
    </div>
  );
}
