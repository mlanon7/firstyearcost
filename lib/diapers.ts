// First-year diaper + wipes cost model. Pure function over the CSV-backed
// assumptions so the calculator result and every summary figure on the page
// come from one place.

import {
  diaperUsageByMonth,
  diaperCostPerUnit,
  wipesCostPerWipe,
  clothDiaperUpfront,
  clothDiaperWashing,
} from '@/data/assumptions';

export type DiaperBrand = 'budget' | 'mainstream' | 'premium';
export type DiaperPlan = 'disposable' | 'cloth' | 'mix';

export type DiaperInputs = {
  plan: DiaperPlan;
  brand: DiaperBrand;
  wipesPerChange: number;
  bulkBuy: boolean;
  perDayOverride?: number | null;
};

const DAYS_PER_MONTH = 30.4;
// In the "mix" plan, the share of changes that use disposables, and the share
// of a full cloth kit + laundry the family still carries.
const MIX_DISPOSABLE_SHARE = 0.6;
const MIX_CLOTH_KIT_SHARE = 0.7;
const MIX_CLOTH_WASH_SHARE = 0.6;

function monthCost(
  plan: DiaperPlan,
  numDiapers: number,
  unit: number,
  kit: number,
  wash: number,
) {
  if (plan === 'disposable') return { disp: numDiapers * unit, cloth: 0 };
  if (plan === 'cloth') return { disp: 0, cloth: kit / 12 + wash };
  return {
    disp: numDiapers * MIX_DISPOSABLE_SHARE * unit,
    cloth: (kit * MIX_CLOTH_KIT_SHARE) / 12 + wash * MIX_CLOTH_WASH_SHARE,
  };
}

export function diaperCost({ plan, brand, wipesPerChange, bulkBuy, perDayOverride = null }: DiaperInputs) {
  const c = diaperCostPerUnit[brand];
  // Typical price: bulk buyers land near the tier's low; drugstore buyers near its high.
  const unitCost = bulkBuy ? c.low * 1.05 : c.high * 0.95;
  const washMid = (clothDiaperWashing.perMonthLow + clothDiaperWashing.perMonthHigh) / 2;
  const wipeRate = wipesCostPerWipe[brand];

  const monthly = diaperUsageByMonth.map((m) => {
    const perDay = perDayOverride ?? m.perDay;
    const numDiapers = perDay * DAYS_PER_MONTH;
    const { disp, cloth } = monthCost(plan, numDiapers, unitCost, clothDiaperUpfront.mid, washMid);
    const wipeCost = numDiapers * wipesPerChange * wipeRate;
    return {
      month: m.month,
      perDay,
      numDiapers: Math.round(numDiapers),
      dispCost: disp,
      clothCost: cloth,
      wipeCost,
      monthCost: disp + cloth + wipeCost,
    };
  });

  const totalDiapers = monthly.reduce((a, m) => a + m.numDiapers, 0);
  const annual = monthly.reduce((a, m) => a + m.monthCost, 0);

  // Planning band: the same usage priced at the low and high end of each CSV
  // range (per-diaper price for the tier, cloth kit, washing). Wipes are held
  // at the chosen tier's rate in both bounds.
  const bound = (unit: number, kit: number, wash: number) =>
    monthly.reduce((a, m) => {
      const n = m.perDay * DAYS_PER_MONTH;
      const { disp, cloth } = monthCost(plan, n, unit, kit, wash);
      return a + disp + cloth + m.wipeCost;
    }, 0);
  const low = Math.min(annual, bound(c.low, clothDiaperUpfront.low, clothDiaperWashing.perMonthLow));
  const high = Math.max(annual, bound(c.high, clothDiaperUpfront.high, clothDiaperWashing.perMonthHigh));

  return { monthly, totalDiapers, annual, monthlyAvg: annual / 12, low, high };
}
