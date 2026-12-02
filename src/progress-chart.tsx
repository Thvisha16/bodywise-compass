import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { addDays, comfortLabels, formatDate, improvementLabels } from './compass';
import type { CheckIn } from './compass';

const comfortPoints = { irritated: 1, mild: 2, comfortable: 3 };
const improvementPoints = { worse: 0, same: 1, some: 2, clear: 3 };

export default function ProgressChart({ entries, today }: { entries: CheckIn[]; today: string }) {
  const [range, setRange] = useState(7);
  const chartEnd = entries.some(({ date, comfort, improvement }) => date === today && (comfort || improvement))
    ? today : addDays(today, -1);
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const data = Array.from({ length: range }, (_, index) => {
    const date = addDays(chartEnd, index + 1 - range);
    const entry = byDate.get(date);
    return {
      day: formatDate(date),
      comfort: entry?.comfort === undefined ? null : comfortPoints[entry.comfort],
      improvement: entry?.improvement === undefined ? null : improvementPoints[entry.improvement],
    };
  });
  const labels = {
    Comfort: [null, comfortLabels.irritated, comfortLabels.mild, comfortLabels.comfortable],
    Improvement: [improvementLabels.worse, improvementLabels.same, improvementLabels.some, improvementLabels.clear],
  };
  const dot = { r: 3.5, fill: 'var(--color-white)', strokeWidth: 2 };

  return <section className="panel chart-panel" aria-labelledby="chart-heading">
    <div className="chart-header">
      <div><h2 id="chart-heading">Weekly progress</h2><p>How you felt and what changed over time.</p></div>
      <div className="range-switch" role="group" aria-label="Chart range">
        {[7, 14].map((days) => <button key={days} type="button" aria-pressed={range === days} onClick={() => setRange(days)}>{days} days</button>)}
      </div>
    </div>
    <div className="chart-legend"><span><i /> Comfort</span><span><i /> Improvement</span></div>
    {data.some((item) => item.comfort !== null || item.improvement !== null) ?
      <div className="chart-plot">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart data={data} margin={{ left: 12, right: 22, top: 12, bottom: 2 }}>
            <CartesianGrid vertical={false} stroke="#e0e8ee" strokeDasharray="3 4" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={24} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickMargin={12} />
            <YAxis hide domain={[0, 3.25]} ticks={[0, 1, 2, 3]} />
            <Tooltip formatter={(value, name) => [
              typeof value === 'number' && (name === 'Comfort' || name === 'Improvement') ? labels[name][value] : value,
              name,
            ]} contentStyle={{ borderRadius: 12, borderColor: 'var(--line)' }} />
            <Line isAnimationActive={false} name="Comfort" dataKey="comfort" type="monotone" stroke="var(--color-primary)" strokeWidth={2.7} dot={dot} activeDot={{ r: 6 }} />
            <Line isAnimationActive={false} name="Improvement" dataKey="improvement" type="monotone" stroke="var(--chart-improvement)" strokeDasharray="7 4" strokeWidth={2.7} dot={dot} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div> : <div className="chart-empty">Log how you feel and what you notice to start seeing a trend.</div>}
    <p className="chart-foot">Each line shows your own reports. Gaps indicate days without a response.</p>
  </section>;
}
