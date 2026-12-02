import { Check, CircleMinus, CloudOff, Frown, Meh, Minus, Smile, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { comfortLabels, formatDate, improvementLabels, isComplete, routineEntries, selectGuidance } from './compass';
import type { Answers, Routine } from './compass';
import { getProduct } from './products';
import { GuidanceCard, PageHeading } from './ui';

type Option<T> = { value: T; label: string; icon: LucideIcon; detail?: string };

function Choices<T extends string | boolean>({ title, name, value, options, onChange }: {
  title: string; name: string; value?: T; options: Option<T>[]; onChange: (value: T) => void;
}) {
  return <fieldset className="question">
    <legend>{title}</legend>
    <div className={`choices choices-${options.length}`}>
      {options.map(({ value: option, label, icon: Icon, detail }) => <label className={`choice ${value === option ? 'selected' : ''}`} key={String(option)}>
        <input name={name} type="radio" checked={value === option} onChange={() => onChange(option)} />
        <Icon size={22} strokeWidth={1.75} />
        <span>{label}</span>
        {detail && <small>{detail}</small>}
      </label>)}
    </div>
  </fieldset>;
}

export function CheckInPage({ routine, today, onAnswer, saved, demo }: {
  routine: Routine; today: string; onAnswer: (answer: Answers) => void; saved: boolean; demo: boolean;
}) {
  const entries = routineEntries(routine, today);
  const entry: Answers = entries.find(({ date }) => date === today) ?? {};
  const complete = isComplete(entry);
  const answers = [entry.used, entry.comfort, entry.improvement].filter((value) => value !== undefined).length;

  return <>
    <PageHeading label="DAILY CHECK-IN" title="How’s your routine feeling?">{getProduct(routine.productId).name} · {formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</PageHeading>
    <div className="checkin-layout">
      <section className="panel checkin-panel" aria-label="Today’s check-in">
        <div className="checkin-status">
          <span className="checkin-count">{answers} of 3 answered</span>
          <span className="save-status" role="status">{!saved ? <><CloudOff size={15} /> Saving unavailable</> : answers > 0 ? <><Check size={15} /> {complete ? 'Check-in saved' : 'Answers saved'}</> : 'Saves automatically'}</span>
        </div>
        <progress className="answer-progress" max={3} value={answers} aria-label="Questions answered" />
        <Choices title="Did you use your product today?" name="used" value={entry.used}
          options={[{ value: true, label: 'Yes, I used it', icon: Check }, { value: false, label: 'No, I skipped it', icon: CircleMinus }]}
          onChange={(used) => onAnswer({ used })} />
        <Choices title="How comfortable does your skin or scalp feel?" name="comfort" value={entry.comfort}
          options={[
            { value: 'comfortable', label: comfortLabels.comfortable, icon: Smile, detail: 'Feels normal' },
            { value: 'mild', label: comfortLabels.mild, icon: Meh, detail: 'Some tightness or stinging' },
            { value: 'irritated', label: comfortLabels.irritated, icon: Frown, detail: 'Burning, itching or a rash' },
          ]} onChange={(comfort) => onAnswer({ comfort })} />
        <Choices title="Have you noticed any improvement?" name="improvement" value={entry.improvement}
          options={[
            { value: 'worse', label: improvementLabels.worse, icon: TrendingDown },
            { value: 'same', label: improvementLabels.same, icon: Minus },
            { value: 'some', label: improvementLabels.some, icon: TrendingUp },
            { value: 'clear', label: improvementLabels.clear, icon: Sparkles },
          ]} onChange={(improvement) => onAnswer({ improvement })} />
        <Link to={demo ? '/demo/progress' : '/progress'} className="button primary">View my progress</Link>
      </section>
      <GuidanceCard guidance={selectGuidance(entries, today)} compact />
    </div>
  </>;
}
