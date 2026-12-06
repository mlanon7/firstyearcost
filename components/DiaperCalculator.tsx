'use client';

import { useMemo, useState } from 'react';
import { Segmented } from './Segmented';
import { tipsDiapers, tipsDiaperBrand, tipsBulkBuy } from '@/content/optionTips';
import { Slider } from './Slider';
import { Disclaimer } from './Disclaimer';
import { wipesPerChange as defaultWipesPerChange } from '@/data/assumptions';
import { diaperCost, type DiaperBrand, type DiaperPlan } from '@/lib/diapers';
import { formatUSD } from '@/lib/format';

type Brand = DiaperBrand;
type Plan = DiaperPlan;

// Comparison box: three common setups at the default wipes rate, priced by
// the same model as the calculator.
const COMPARE = [
  { label: 'Disposable, mainstream, bulk', r: diaperCost({ plan: 'disposable', brand: 'mainstream', bulkBuy: true, wipesPerChange: defaultWipesPerChange }) },
  { label: 'Disposable, premium', r: diaperCost({ plan: 'disposable', brand: 'premium', bulkBuy: true, wipesPerChange: defaultWipesPerChange }) },
  { label: 'Cloth (incl. upfront + wash)', r: diaperCost({ plan: 'cloth', brand: 'mainstream', bulkBuy: true, wipesPerChange: defaultWipesPerChange }) },
];

export function DiaperCalculator() {
  const [plan, setPlan] = useState<Plan>('disposable');
  const [brand, setBrand] = useState<Brand>('mainstream');
  const [wipesPerChange, setWipesPerChange] = useState(defaultWipesPerChange);
  const [bulkBuy, setBulkBuy] = useState(true);
  const [perDayOverride, setPerDayOverride] = useState<number | null>(null);

  const result = useMemo(
    () => diaperCost({ plan, brand, wipesPerChange, bulkBuy, perDayOverride }),
    [plan, brand, wipesPerChange, bulkBuy, perDayOverride],
  );

  return (
    <div className="grid lg:grid-cols-[1fr_minmax(0,420px)] gap-6">
      <div className="card p-6 lg:p-8 space-y-6">
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <Segmented
              label="Diaper plan"
              value={plan}
              onChange={setPlan}
              options={[
                { value: 'disposable', label: 'Disposable', info: tipsDiapers.disposable },
                { value: 'cloth',      label: 'Cloth',      info: tipsDiapers.cloth      },
                { value: 'mix',        label: 'Mix',        info: tipsDiapers.mix        },
              ]}
            />
          </div>
          <div>
            <Segmented
              label="Brand tier"
              value={brand}
              onChange={setBrand}
              options={[
                { value: 'budget',     label: 'Store / budget',    info: tipsDiaperBrand.budget     },
                { value: 'mainstream', label: 'Pampers / Huggies', info: tipsDiaperBrand.mainstream },
                { value: 'premium',    label: 'Honest / Coterie',  info: tipsDiaperBrand.premium    },
              ]}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="label">Wipes per change</label>
            <Slider min={1} max={5} step={0.5} value={wipesPerChange} onChange={setWipesPerChange} />
          </div>
          <div>
            <Segmented
              label="Buy in bulk?"
              value={bulkBuy ? 'yes' : 'no'}
              onChange={(v) => setBulkBuy(v === 'yes')}
              options={[
                { value: 'yes', label: 'Yes (Costco / subscribe)', info: tipsBulkBuy.yes },
                { value: 'no',  label: 'No (drugstore)',           info: tipsBulkBuy.no  },
              ]}
            />
          </div>
        </div>

        <div className="rounded-xl bg-ink-50/40 border border-ink-100 p-4">
          <h4 className="font-semibold text-ink-900 mb-3 text-sm">Monthly diaper usage by age</h4>
          <div className="overflow-x-auto -mx-4 px-4">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="text-left text-ink-500">
                  <th className="font-medium py-1.5">Month</th>
                  <th className="font-medium py-1.5">Per day</th>
                  <th className="font-medium py-1.5">Per month</th>
                  <th className="font-medium py-1.5 text-right">Cost (mid)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {result.monthly.map((m) => (
                  <tr key={m.month}>
                    <td className="py-1.5 text-ink-700">M{m.month}</td>
                    <td className="py-1.5 text-ink-700 tabular-nums">{m.perDay}</td>
                    <td className="py-1.5 text-ink-700 tabular-nums">{m.numDiapers}</td>
                    <td className="py-1.5 text-ink-900 font-medium text-right tabular-nums">{formatUSD(m.monthCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl bg-coral-50/50 border border-coral-200 p-4 text-sm text-coral-900">
          <strong>Stock-up tip:</strong> Newborns often outgrow size N and 1 quickly — don't bulk-buy too far ahead.
          A baby's growth pattern can shift sizes in weeks. Many parents do well with one big size-N pack and one
          size-1 pack, then size up as needed.
        </div>
      </div>

      <aside className="lg:sticky lg:top-20 self-start space-y-5 print:static">
        <div className="card p-6 bg-gradient-to-br from-white to-coral-50/40 border-coral-200">
          <p className="pill pill-coral mb-2">Estimated first-year cost</p>
          <p className="text-4xl font-extrabold tracking-tight text-ink-900 tabular-nums">
            {formatUSD(result.annual)}
          </p>
          <p className="mt-1.5 text-base font-semibold text-ink-800 tabular-nums">
            Range {formatUSD(result.low)} – {formatUSD(result.high)}
          </p>
          <p className="mt-1 text-sm text-ink-600 tabular-nums">
            ~{result.totalDiapers.toLocaleString()} diapers · {formatUSD(result.monthlyAvg)}/mo avg
          </p>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-ink-900 mb-3">Disposable vs. cloth — first year</h3>
          <ul className="text-sm text-ink-700 space-y-2">
            {COMPARE.map(({ label, r }) => (
              <li key={label} className="flex justify-between gap-3">
                <span>{label}</span>
                <span className="font-semibold tabular-nums">{formatUSD(r.low)}–{formatUSD(r.high)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-500 leading-relaxed">
            Cloth saves more in years two and beyond — especially if reused for a sibling.
          </p>
        </div>

        <Disclaimer />
      </aside>
    </div>
  );
}
