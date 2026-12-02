import { Activity, CalendarDays, ChevronDown, ClipboardList, IndianRupee, Plus, Smile, Sparkles } from 'lucide-react';
import { lazy, Suspense } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { comfortLabels, dayCount, formatDate, improvementLabels, isComplete, routineEntries, selectGuidance } from './compass';
import type { Routine } from './compass';
import { getProduct } from './products';
import { GuidanceCard, PageHeading } from './ui';

const ProgressChart = lazy(() => import('./progress-chart'));

function Stat({ icon: Icon, label, value, detail }: { icon: LucideIcon; label: string; value: string; detail: string }) {
  return <div className="panel stat">
    <span className="stat-icon"><Icon size={18} strokeWidth={1.75} /></span>
    <p>{label}</p><strong>{value}</strong><small>{detail}</small>
  </div>;
}

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export function Dashboard({ routine, today, demo }: { routine: Routine; today: string; demo: boolean }) {
  const product = getProduct(routine.productId);
  const entries = routineEntries(routine, today);
  const answeredUsage = entries.filter(({ used }) => used !== undefined);
  const used = answeredUsage.filter((entry) => entry.used).length;
  const latestComfort = [...entries].reverse().find((entry) => entry.comfort !== undefined);
  const latestImprovement = [...entries].reverse().find((entry) => entry.improvement !== undefined);
  const todayEntry = entries.find((entry) => entry.date === today);
  const elapsed = Math.max(0, dayCount(routine.startDate, today));

  return <>
    <div className="dashboard-heading">
      <PageHeading label="MY PROGRESS" title="Your routine at a glance.">See how your routine is going and what to do next.</PageHeading>
      <Link className="button primary" to={demo ? '/demo/check-in' : '/check-in'}><Plus size={18} /> {todayEntry && isComplete(todayEntry) ? 'Edit today’s check-in' : 'Check in today'}</Link>
    </div>
    <section className="routine-strip" aria-label="Active routine">
      <img src={product.image} alt="" />
      <div><p className="eyebrow">{product.concern}</p><h2>{product.name}</h2></div>
      {!demo && <Link to="/setup" className="button button-outline compact">Edit routine</Link>}
    </section>
    <div className="stats-grid">
      <Stat icon={CalendarDays} label="Routine duration" value={elapsed === 0 ? 'Started today' : `${elapsed} ${elapsed === 1 ? 'day' : 'days'}`} detail={`Since ${formatDate(routine.startDate)}`} />
      <Stat icon={Activity} label="Usage consistency" value={answeredUsage.length ? `${Math.round(used / answeredUsage.length * 100)}%` : '—'} detail={answeredUsage.length ? `Used on ${used} of ${answeredUsage.length} reported days` : 'Log use to see your consistency'} />
      <Stat icon={Smile} label="Skin or scalp comfort" value={latestComfort?.comfort ? comfortLabels[latestComfort.comfort] : '—'} detail={latestComfort ? `Last reported ${formatDate(latestComfort.date)}` : 'Waiting for your first report'} />
      <Stat icon={Sparkles} label="Self-reported improvement" value={latestImprovement?.improvement ? improvementLabels[latestImprovement.improvement] : '—'} detail={latestImprovement ? `Last reported ${formatDate(latestImprovement.date)}` : 'Waiting for your first report'} />
    </div>
    <div className="dashboard-grid">
      <Suspense fallback={<section className="panel chart-panel"><h2>Weekly progress</h2><p>Loading chart…</p></section>}>
        <ProgressChart entries={entries} today={today} />
      </Suspense>
      <GuidanceCard guidance={selectGuidance(entries, today)} observation={product.observation} />
    </div>
    <section className="panel history" aria-labelledby="history-title">
      <div className="history-heading">
        <div><h2 id="history-title">Check-in history</h2><p>{entries.length === 0 ? 'Your entries will appear here after your first check-in.' : `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} in this routine`}</p></div>
        {routine.price !== undefined && <div className="price-stat"><IndianRupee size={16} /><div><span>Product expenditure</span><strong>{currency.format(routine.price)}</strong></div></div>}
      </div>
      {entries.length > 0 && <div className="history-list">
        {[...entries].reverse().slice(0, 5).map((entry) => <HistoryRow entry={entry} today={today} key={entry.date} />)}
        {entries.length > 5 && <details className="history-more">
          <summary>Show earlier check-ins <ChevronDown size={16} /></summary>
          {[...entries].reverse().slice(5).map((entry) => <HistoryRow entry={entry} today={today} key={entry.date} />)}
        </details>}
      </div>}
    </section>
  </>;
}

function HistoryRow({ entry, today }: { entry: ReturnType<typeof routineEntries>[number]; today: string }) {
  return <div className="history-row">
    <strong><ClipboardList size={16} /> {entry.date === today ? 'Today' : formatDate(entry.date)}</strong>
    <span>{entry.used === undefined ? 'Use unreported' : entry.used ? 'Used product' : 'Skipped product'}</span>
    <span>{entry.comfort ? comfortLabels[entry.comfort] : 'Comfort unreported'}</span>
    <span>{entry.improvement ? improvementLabels[entry.improvement] : 'Progress unreported'}</span>
  </div>;
}

export function EmptyRoutine({ checkIn }: { checkIn: boolean }) {
  return <>
    <PageHeading label={checkIn ? 'DAILY CHECK-IN' : 'MY PROGRESS'} title={checkIn ? 'Your daily check-in.' : 'Your progress.'} />
    <section className="panel empty-panel">
      <span className="guidance-icon"><ClipboardList size={24} /></span>
      <h2>Start with a routine.</h2>
      <p>Choose the product you’re using to record comfort, progress and the days you use it.</p>
      <div><Link className="button primary" to="/setup">Start my routine</Link><Link className="button button-outline" to="/demo/progress">Explore live demo</Link></div>
    </section>
  </>;
}
