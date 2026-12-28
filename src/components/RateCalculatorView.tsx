import { useState } from 'react';
import type { FxRates } from '../types';

interface RateCalculatorViewProps {
  fxRates: FxRates;
  onUpdateFxRates: (rates: FxRates) => void;
}

export function RateCalculatorView({ fxRates, onUpdateFxRates }: RateCalculatorViewProps) {
  const [hourlyUsd, setHourlyUsd] = useState(30);
  const [hoursPerWeek, setHoursPerWeek] = useState(35);
  const [weeksPerMonth, setWeeksPerMonth] = useState(4.33);

  const dailyUsd = hourlyUsd * 8;
  const monthlyUsd = hourlyUsd * hoursPerWeek * weeksPerMonth;
  const annualUsd = monthlyUsd * 12;

  const toGbp = (usd: number) => usd / fxRates.GBP_TO_USD;
  const toEur = (usd: number) => usd / fxRates.EUR_TO_USD;
  const toNgn = (usd: number) => usd * fxRates.USD_TO_NGN;

  const fmt = (val: number, symbol: string, decimals = 0) =>
    `${symbol}${val.toLocaleString('en-US', { maximumFractionDigits: decimals })}`;

  const presets = [
    { label: 'Lagos / Local Contract', usd: 12 },
    { label: 'Africa / EMEA Startup', usd: 22 },
    { label: 'Global Seed / Early SaaS', usd: 35 },
    { label: 'US / UK Specialist Sprint', usd: 50 },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Contract Rate &amp; Currency Helper</h1>
          <p className="page-subtitle">
            Compare hourly, daily, monthly &amp; annual contract offers cleanly across USD, GBP, EUR, and NGN.
          </p>
        </div>
      </div>

      <div className="two-col">
        <div className="card card-pad stack-md">
          <h3>Quote Parameters</h3>

          <div className="row-wrap">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                className={`btn btn-sm ${hourlyUsd === p.usd ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setHourlyUsd(p.usd)}
              >
                {p.label} (${p.usd}/hr)
              </button>
            ))}
          </div>

          <div className="three-col">
            <div className="field">
              <label htmlFor="rate-hourly">Hourly Rate (USD)</label>
              <input
                id="rate-hourly"
                type="number"
                min={1}
                className="input mono"
                value={hourlyUsd}
                onChange={(e) => setHourlyUsd(Math.max(1, Number(e.target.value) || 0))}
              />
            </div>
            <div className="field">
              <label htmlFor="rate-hours">Hours / Week</label>
              <input
                id="rate-hours"
                type="number"
                min={1}
                max={80}
                className="input mono"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Math.max(1, Number(e.target.value) || 0))}
              />
            </div>
            <div className="field">
              <label htmlFor="rate-weeks">Weeks / Month</label>
              <input
                id="rate-weeks"
                type="number"
                step="0.01"
                min={1}
                max={5}
                className="input mono"
                value={weeksPerMonth}
                onChange={(e) => setWeeksPerMonth(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>USD ($)</th>
                  <th>GBP (£)</th>
                  <th>EUR (€)</th>
                  <th>NGN (₦)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Hourly</strong></td>
                  <td className="mono">{fmt(hourlyUsd, '$', 2)}</td>
                  <td className="mono">{fmt(toGbp(hourlyUsd), '£', 2)}</td>
                  <td className="mono">{fmt(toEur(hourlyUsd), '€', 2)}</td>
                  <td className="mono">{fmt(toNgn(hourlyUsd), '₦')}</td>
                </tr>
                <tr>
                  <td><strong>Daily (8h)</strong></td>
                  <td className="mono">{fmt(dailyUsd, '$')}</td>
                  <td className="mono">{fmt(toGbp(dailyUsd), '£')}</td>
                  <td className="mono">{fmt(toEur(dailyUsd), '€')}</td>
                  <td className="mono">{fmt(toNgn(dailyUsd), '₦')}</td>
                </tr>
                <tr>
                  <td><strong>Monthly Retainer</strong></td>
                  <td className="mono"><strong>{fmt(monthlyUsd, '$')}</strong></td>
                  <td className="mono">{fmt(toGbp(monthlyUsd), '£')}</td>
                  <td className="mono">{fmt(toEur(monthlyUsd), '€')}</td>
                  <td className="mono"><strong>{fmt(toNgn(monthlyUsd), '₦')}</strong></td>
                </tr>
                <tr>
                  <td><strong>Annualized (12m)</strong></td>
                  <td className="mono">{fmt(annualUsd, '$')}</td>
                  <td className="mono">{fmt(toGbp(annualUsd), '£')}</td>
                  <td className="mono">{fmt(toEur(annualUsd), '€')}</td>
                  <td className="mono">{fmt(toNgn(annualUsd), '₦')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-pad stack-md" style={{ alignSelf: 'start' }}>
          <h3>Editable FX Rates</h3>
          <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            Update these anytime to match your bank, Wise, Payoneer, or Deel conversion rates.
          </p>
          <div className="field">
            <label>1 USD → NGN</label>
            <input
              type="number"
              className="input mono"
              value={fxRates.USD_TO_NGN}
              onChange={(e) => onUpdateFxRates({ ...fxRates, USD_TO_NGN: Number(e.target.value) || 1 })}
            />
          </div>
          <div className="field">
            <label>1 GBP → USD</label>
            <input
              type="number"
              step="0.01"
              className="input mono"
              value={fxRates.GBP_TO_USD}
              onChange={(e) => onUpdateFxRates({ ...fxRates, GBP_TO_USD: Number(e.target.value) || 1 })}
            />
          </div>
          <div className="field">
            <label>1 EUR → USD</label>
            <input
              type="number"
              step="0.01"
              className="input mono"
              value={fxRates.EUR_TO_USD}
              onChange={(e) => onUpdateFxRates({ ...fxRates, EUR_TO_USD: Number(e.target.value) || 1 })}
            />
          </div>
          <div className="callout">
            <span style={{ fontSize: 12.5 }}>
              <strong>Tip:</strong> For short 2–6 week mobile contract sprints (e.g. shipping a Flutter feature or fixing performance), quote a <strong>fixed milestone</strong> or 20% higher hourly rate than long-term retainers.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
