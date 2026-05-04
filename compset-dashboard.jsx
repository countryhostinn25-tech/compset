import React, { useState, useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, Minus, Star, Bed, DollarSign, BarChart3, Calendar, Plus, Edit3, Trash2, Save, X, Hotel, MapPin, Phone } from 'lucide-react';

const STORAGE_KEY = 'chf_compset_data_v1';

// Default seed data based on real Franklin/Courtland properties
const DEFAULT_HOTELS = [
  {
    id: 'chi',
    name: 'Country Host Inn',
    isYou: true,
    address: '1467 Carrsville Hwy, Franklin, VA',
    phone: '(757) 562-4770',
    rooms: 48,
    rating: 3.0,
    reviews: 126,
  },
  {
    id: 'qi',
    name: 'Quality Inn & Suites',
    isYou: false,
    address: '1620 Armory Dr, Franklin, VA',
    phone: '(757) 304-0994',
    rooms: 77,
    rating: 3.6,
    reviews: 420,
  },
  {
    id: 's8',
    name: 'Super 8 by Wyndham',
    isYou: false,
    address: '1599 Armory Dr, Franklin, VA',
    phone: '(757) 562-2888',
    rooms: 50,
    rating: 3.4,
    reviews: 283,
  },
  {
    id: 'el',
    name: 'EconoLodge',
    isYou: false,
    address: '1660 Armory Dr, Franklin, VA',
    phone: '(757) 562-2225',
    rooms: 50,
    rating: 3.5,
    reviews: 195,
  },
  {
    id: 'ci',
    name: 'Courtland Inn',
    isYou: false,
    address: '23615 Jerusalem Rd, Courtland, VA',
    phone: '(757) 257-1857',
    rooms: 30,
    rating: 3.5,
    reviews: 76,
  },
];

// Seed with last 7 days of plausible rate data
const seedDailyData = () => {
  const data = {};
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    data[key] = {
      chi: { rate: 65 + Math.floor(Math.random() * 15), occupancy: 55 + Math.floor(Math.random() * 25) },
      qi: { rate: 95 + Math.floor(Math.random() * 25), occupancy: 65 + Math.floor(Math.random() * 25) },
      s8: { rate: 75 + Math.floor(Math.random() * 20), occupancy: 60 + Math.floor(Math.random() * 25) },
      el: { rate: 70 + Math.floor(Math.random() * 18), occupancy: 50 + Math.floor(Math.random() * 30) },
      ci: { rate: 60 + Math.floor(Math.random() * 15), occupancy: 45 + Math.floor(Math.random() * 30) },
    };
  }
  return data;
};

export default function CompsetDashboard() {
  const [hotels, setHotels] = useState(DEFAULT_HOTELS);
  const [dailyData, setDailyData] = useState(() => seedDailyData());
  const [view, setView] = useState('overview'); // overview | rates | reviews | occupancy
  const [editingDate, setEditingDate] = useState(null);
  const [editValues, setEditValues] = useState({});

  // Load persisted data
  useEffect(() => {
    (async () => {
      try {
        if (window.storage) {
          const result = await window.storage.get(STORAGE_KEY);
          if (result?.value) {
            const saved = JSON.parse(result.value);
            if (saved.hotels) setHotels(saved.hotels);
            if (saved.dailyData) setDailyData(saved.dailyData);
          }
        }
      } catch (e) { /* first load, ignore */ }
    })();
  }, []);

  // Persist changes
  useEffect(() => {
    (async () => {
      try {
        if (window.storage) {
          await window.storage.set(STORAGE_KEY, JSON.stringify({ hotels, dailyData }));
        }
      } catch (e) { /* ignore */ }
    })();
  }, [hotels, dailyData]);

  const today = new Date().toISOString().split('T')[0];
  const sortedDates = Object.keys(dailyData).sort();
  const latestDate = sortedDates[sortedDates.length - 1] || today;
  const latest = dailyData[latestDate] || {};

  const you = hotels.find(h => h.isYou);
  const competitors = hotels.filter(h => !h.isYou);

  // Market metrics
  const compRates = competitors.map(h => latest[h.id]?.rate).filter(Boolean);
  const compOcc = competitors.map(h => latest[h.id]?.occupancy).filter(Boolean);
  const marketADR = compRates.length ? compRates.reduce((a,b)=>a+b,0) / compRates.length : 0;
  const marketOcc = compOcc.length ? compOcc.reduce((a,b)=>a+b,0) / compOcc.length : 0;
  const yourRate = latest[you?.id]?.rate || 0;
  const yourOcc = latest[you?.id]?.occupancy || 0;
  const rateIndex = marketADR ? (yourRate / marketADR) * 100 : 100;
  const occIndex = marketOcc ? (yourOcc / marketOcc) * 100 : 100;
  const yourRevPAR = (yourRate * yourOcc) / 100;
  const marketRevPAR = (marketADR * marketOcc) / 100;
  const revparIndex = marketRevPAR ? (yourRevPAR / marketRevPAR) * 100 : 100;

  const startEdit = (date) => {
    setEditingDate(date);
    const day = dailyData[date] || {};
    const values = {};
    hotels.forEach(h => {
      values[h.id] = {
        rate: day[h.id]?.rate || '',
        occupancy: day[h.id]?.occupancy || '',
      };
    });
    setEditValues(values);
  };

  const saveEdit = () => {
    const newDay = {};
    Object.keys(editValues).forEach(id => {
      const r = parseFloat(editValues[id].rate);
      const o = parseFloat(editValues[id].occupancy);
      newDay[id] = {
        rate: isNaN(r) ? 0 : r,
        occupancy: isNaN(o) ? 0 : Math.min(100, Math.max(0, o)),
      };
    });
    setDailyData({ ...dailyData, [editingDate]: newDay });
    setEditingDate(null);
  };

  const addToday = () => {
    if (!dailyData[today]) {
      const blank = {};
      hotels.forEach(h => { blank[h.id] = { rate: 0, occupancy: 0 }; });
      setDailyData({ ...dailyData, [today]: blank });
    }
    startEdit(today);
  };

  // ---------- UI ----------
  const Tab = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setView(id)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
        view === id
          ? 'bg-stone-900 text-amber-50 shadow-md'
          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
      }`}
    >
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );

  const indexBadge = (val) => {
    if (val >= 105) return { color: 'text-emerald-700 bg-emerald-50 border-emerald-200', icon: TrendingUp, label: 'Above Market' };
    if (val <= 95) return { color: 'text-red-700 bg-red-50 border-red-200', icon: TrendingDown, label: 'Below Market' };
    return { color: 'text-amber-800 bg-amber-50 border-amber-200', icon: Minus, label: 'At Market' };
  };

  return (
    <div className="min-h-screen bg-stone-50" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700;9..144,900&family=Inter:wght@400;500;600;700&display=swap');
        .display-font { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; }
        .num-font { font-family: 'Fraunces', Georgia, serif; font-feature-settings: "tnum"; }
      `}</style>

      {/* Header */}
      <header className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 text-amber-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex items-center gap-3 mb-3 sm:mb-4">
            <div className="w-9 h-9 rounded-md bg-amber-50 text-stone-900 flex items-center justify-center">
              <Hotel size={18} />
            </div>
            <div className="text-xs uppercase tracking-[0.2em] text-amber-200/80">Compset Intelligence</div>
          </div>
          <h1 className="display-font text-3xl sm:text-5xl font-700 leading-tight mb-1.5" style={{ fontWeight: 600 }}>
            Country Host Inn
          </h1>
          <div className="flex items-center gap-2 text-amber-200/70 text-sm">
            <MapPin size={13} />
            <span>Franklin, Virginia · 23851</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 sm:mb-8">
          <Tab id="overview" label="Overview" icon={BarChart3} />
          <Tab id="rates" label="Rates" icon={DollarSign} />
          <Tab id="occupancy" label="Occupancy" icon={Bed} />
          <Tab id="reviews" label="Reviews" icon={Star} />
        </div>

        {/* OVERVIEW */}
        {view === 'overview' && (
          <div className="space-y-6">
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Rate Index (MPI)', val: rateIndex, sub: `Your $${yourRate} vs Market $${marketADR.toFixed(0)}` },
                { label: 'Occupancy Index', val: occIndex, sub: `${yourOcc}% vs ${marketOcc.toFixed(0)}% market` },
                { label: 'RevPAR Index (RGI)', val: revparIndex, sub: `$${yourRevPAR.toFixed(0)} vs $${marketRevPAR.toFixed(0)}` },
              ].map((kpi, i) => {
                const b = indexBadge(kpi.val);
                const Icon = b.icon;
                return (
                  <div key={i} className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6">
                    <div className="text-xs uppercase tracking-widest text-stone-500 mb-2">{kpi.label}</div>
                    <div className="flex items-baseline gap-2 mb-3">
                      <div className="num-font text-4xl sm:text-5xl font-bold text-stone-900">{kpi.val.toFixed(1)}</div>
                      <div className="text-stone-400 text-sm">/ 100</div>
                    </div>
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${b.color}`}>
                      <Icon size={12} />
                      {b.label}
                    </div>
                    <div className="text-xs text-stone-500 mt-3">{kpi.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* Today snapshot */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs uppercase tracking-widest text-stone-500">Latest Snapshot</div>
                  <div className="display-font text-xl text-stone-900">{new Date(latestDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                </div>
                <button
                  onClick={addToday}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-amber-50 text-sm font-medium hover:bg-stone-800"
                >
                  <Plus size={14} />
                  Log Today
                </button>
              </div>
              <div className="divide-y divide-stone-100">
                {hotels.map(h => {
                  const d = latest[h.id] || {};
                  const revpar = (d.rate || 0) * (d.occupancy || 0) / 100;
                  return (
                    <div key={h.id} className={`px-5 sm:px-6 py-4 ${h.isYou ? 'bg-amber-50/50' : ''}`}>
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-3">
                          {h.isYou && <span className="text-amber-700 text-xs font-bold uppercase tracking-wider">You</span>}
                          <div>
                            <div className="font-semibold text-stone-900">{h.name}</div>
                            <div className="text-xs text-stone-500">{h.rooms} rooms · ★ {h.rating}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-5 sm:gap-8">
                          <div className="text-right">
                            <div className="text-[10px] uppercase tracking-wider text-stone-500">Rate</div>
                            <div className="num-font text-lg font-bold text-stone-900">${d.rate || '—'}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] uppercase tracking-wider text-stone-500">Occ</div>
                            <div className="num-font text-lg font-bold text-stone-900">{d.occupancy || '—'}%</div>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] uppercase tracking-wider text-stone-500">RevPAR</div>
                            <div className="num-font text-lg font-bold text-stone-900">${revpar.toFixed(0)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* RATES */}
        {view === 'rates' && (
          <RateOccTable
            metric="rate"
            label="Rate"
            prefix="$"
            hotels={hotels}
            dailyData={dailyData}
            sortedDates={sortedDates}
            startEdit={startEdit}
            addToday={addToday}
          />
        )}

        {/* OCCUPANCY */}
        {view === 'occupancy' && (
          <RateOccTable
            metric="occupancy"
            label="Occupancy"
            suffix="%"
            hotels={hotels}
            dailyData={dailyData}
            sortedDates={sortedDates}
            startEdit={startEdit}
            addToday={addToday}
          />
        )}

        {/* REVIEWS */}
        {view === 'reviews' && (
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-stone-200">
              <div className="text-xs uppercase tracking-widest text-stone-500">Reputation</div>
              <div className="display-font text-xl text-stone-900">Rating Comparison</div>
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              {[...hotels].sort((a,b) => b.rating - a.rating).map(h => {
                const pct = (h.rating / 5) * 100;
                return (
                  <div key={h.id} className={h.isYou ? 'p-4 -m-1 rounded-xl bg-amber-50/50 border border-amber-200' : ''}>
                    <div className="flex items-baseline justify-between mb-2 flex-wrap gap-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold ${h.isYou ? 'text-amber-900' : 'text-stone-900'}`}>{h.name}</span>
                        {h.isYou && <span className="text-amber-700 text-xs font-bold uppercase tracking-wider">You</span>}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="num-font text-xl font-bold text-stone-900">{h.rating.toFixed(1)}</span>
                        <span className="text-xs text-stone-500">({h.reviews} reviews)</span>
                      </div>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${h.isYou ? 'bg-amber-600' : 'bg-stone-700'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="px-5 sm:px-6 py-4 border-t border-stone-200 bg-stone-50">
              <div className="text-xs text-stone-600 leading-relaxed">
                <strong className="text-stone-900">Insight:</strong> Country Host Inn has the lowest rating in the compset.
                Quality Inn & Suites leads at {Math.max(...hotels.map(h=>h.rating))}. Closing this gap is your highest-leverage
                lever — a 0.5★ improvement typically supports a 5–8% ADR lift.
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {editingDate && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-widest text-stone-500">Log Data</div>
                <div className="display-font text-xl text-stone-900">{new Date(editingDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
              </div>
              <button onClick={() => setEditingDate(null)} className="p-2 rounded-full hover:bg-stone-100">
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-4">
              {hotels.map(h => (
                <div key={h.id} className={`p-4 rounded-xl border ${h.isYou ? 'border-amber-300 bg-amber-50/50' : 'border-stone-200'}`}>
                  <div className="font-semibold text-stone-900 mb-3 flex items-center gap-2">
                    {h.name}
                    {h.isYou && <span className="text-amber-700 text-xs font-bold uppercase tracking-wider">You</span>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-xs text-stone-500 uppercase tracking-wider">Rate ($)</span>
                      <input
                        type="number"
                        value={editValues[h.id]?.rate ?? ''}
                        onChange={e => setEditValues({ ...editValues, [h.id]: { ...editValues[h.id], rate: e.target.value } })}
                        className="w-full mt-1 px-3 py-2 border border-stone-300 rounded-lg num-font text-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-stone-500 uppercase tracking-wider">Occ (%)</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={editValues[h.id]?.occupancy ?? ''}
                        onChange={e => setEditValues({ ...editValues, [h.id]: { ...editValues[h.id], occupancy: e.target.value } })}
                        className="w-full mt-1 px-3 py-2 border border-stone-300 rounded-lg num-font text-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 border-t border-stone-200 flex gap-3">
              <button
                onClick={() => setEditingDate(null)}
                className="flex-1 px-4 py-3 rounded-full bg-stone-100 text-stone-700 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="flex-1 px-4 py-3 rounded-full bg-stone-900 text-amber-50 font-medium flex items-center justify-center gap-2"
              >
                <Save size={16} />
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RateOccTable({ metric, label, prefix = '', suffix = '', hotels, dailyData, sortedDates, startEdit, addToday }) {
  const recent = sortedDates.slice(-7);
  const you = hotels.find(h => h.isYou);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-stone-500">7-Day History</div>
            <div className="display-font text-xl text-stone-900">{label} Tracker</div>
          </div>
          <button
            onClick={addToday}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-amber-50 text-sm font-medium hover:bg-stone-800"
          >
            <Plus size={14} />
            Log Today
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-stone-600 text-xs uppercase tracking-wider">Date</th>
                {hotels.map(h => (
                  <th key={h.id} className={`text-right px-3 py-3 font-medium text-xs uppercase tracking-wider ${h.isYou ? 'text-amber-800' : 'text-stone-600'}`}>
                    {h.isYou ? 'You' : h.name.split(' ')[0]}
                  </th>
                ))}
                <th className="text-right px-3 py-3 font-medium text-stone-600 text-xs uppercase tracking-wider">Mkt Avg</th>
                <th className="px-2"></th>
              </tr>
            </thead>
            <tbody>
              {recent.map(date => {
                const day = dailyData[date] || {};
                const compVals = hotels.filter(h => !h.isYou).map(h => day[h.id]?.[metric]).filter(Boolean);
                const avg = compVals.length ? compVals.reduce((a,b)=>a+b,0) / compVals.length : 0;
                const yourVal = day[you?.id]?.[metric] || 0;
                return (
                  <tr key={date} className="border-b border-stone-100 hover:bg-stone-50">
                    <td className="px-4 py-3 text-stone-700">
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </td>
                    {hotels.map(h => {
                      const v = day[h.id]?.[metric];
                      return (
                        <td key={h.id} className={`text-right px-3 py-3 num-font ${h.isYou ? 'text-amber-900 font-bold bg-amber-50/30' : 'text-stone-800'}`}>
                          {v ? `${prefix}${v}${suffix}` : '—'}
                        </td>
                      );
                    })}
                    <td className="text-right px-3 py-3 num-font text-stone-600">
                      {avg ? `${prefix}${avg.toFixed(0)}${suffix}` : '—'}
                    </td>
                    <td className="px-2 py-3">
                      <button
                        onClick={() => startEdit(date)}
                        className="p-1.5 rounded-md hover:bg-stone-200 text-stone-500"
                      >
                        <Edit3 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trend mini chart */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6">
        <div className="text-xs uppercase tracking-widest text-stone-500 mb-1">Visual Trend</div>
        <div className="display-font text-xl text-stone-900 mb-4">You vs Market Average</div>
        <MiniChart
          metric={metric}
          hotels={hotels}
          dailyData={dailyData}
          sortedDates={recent}
          prefix={prefix}
          suffix={suffix}
        />
      </div>
    </div>
  );
}

function MiniChart({ metric, hotels, dailyData, sortedDates, prefix, suffix }) {
  const you = hotels.find(h => h.isYou);
  const points = sortedDates.map(date => {
    const day = dailyData[date] || {};
    const compVals = hotels.filter(h => !h.isYou).map(h => day[h.id]?.[metric]).filter(Boolean);
    const avg = compVals.length ? compVals.reduce((a,b)=>a+b,0) / compVals.length : 0;
    return {
      date,
      you: day[you?.id]?.[metric] || 0,
      market: avg,
    };
  });
  if (!points.length) return <div className="text-stone-400 text-sm">No data yet</div>;
  const allVals = points.flatMap(p => [p.you, p.market]).filter(Boolean);
  const max = Math.max(...allVals) * 1.1;
  const min = Math.min(...allVals) * 0.9;
  const w = 100;
  const h = 100;
  const xStep = w / Math.max(1, points.length - 1);
  const norm = (v) => h - ((v - min) / (max - min)) * h;

  const youPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * xStep} ${norm(p.you)}`).join(' ');
  const mktPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * xStep} ${norm(p.market)}`).join(' ');

  return (
    <div>
      <svg viewBox={`-2 -5 ${w + 4} ${h + 10}`} className="w-full h-48" preserveAspectRatio="none">
        <path d={mktPath} fill="none" stroke="#78716c" strokeWidth="0.8" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
        <path d={youPath} fill="none" stroke="#b45309" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={i * xStep} cy={norm(p.you)} r="1.2" fill="#b45309" vectorEffect="non-scaling-stroke" />
            <circle cx={i * xStep} cy={norm(p.market)} r="1" fill="#78716c" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>
      <div className="flex items-center gap-5 mt-3 text-xs">
        <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-amber-700"></div><span className="text-stone-700">You</span></div>
        <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-stone-500" style={{ borderTop: '1px dashed' }}></div><span className="text-stone-700">Market Avg</span></div>
      </div>
    </div>
  );
}
