'use client';

import { useState, useEffect } from 'react';
import {
  BarChart3, DollarSign, Bed, Star, Calendar, FileSpreadsheet,
  CalendarDays, TrendingUp, MessageSquare, Webhook,
} from 'lucide-react';
import { Header } from './components/Header';
import { Tabs, ViewKey } from './components/Tabs';
import { Overview } from './components/Overview';
import { MetricTable } from './components/MetricTable';
import { Reviews } from './components/Reviews';
import { RatePlan } from './components/RatePlan';
import { STRPanel } from './components/STRPanel';
import { Events } from './components/Events';
import { Forecast } from './components/Forecast';
import { Strategy } from './components/Strategy';
import { WebhookDocs } from './components/WebhookDocs';
import { EditModal } from './components/EditModal';
import { HOTELS, DailyData, RatePlanDay, RegionalEvent, StrategyNote, STRReport } from '@/lib/types';
import { loadJSON, saveJSON } from '@/lib/storage';
import { todayISO } from '@/lib/utils';

const TABS: { id: ViewKey; label: string; icon: any }[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'rates', label: 'Rates', icon: DollarSign },
  { id: 'occupancy', label: 'Occupancy', icon: Bed },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'rateplan', label: 'Rate Plan', icon: CalendarDays },
  { id: 'forecast', label: 'Forecast', icon: TrendingUp },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'str', label: 'STR Report', icon: FileSpreadsheet },
  { id: 'strategy', label: 'Strategy', icon: MessageSquare },
  { id: 'webhook', label: 'Webhook / API', icon: Webhook },
];

export default function Page() {
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<ViewKey>('overview');

  const [dailyData, setDailyData] = useState<DailyData>({});
  const [baseRate, setBaseRate] = useState<number>(75);
  const [ratePlan, setRatePlan] = useState<Record<string, RatePlanDay>>({});
  const [events, setEvents] = useState<RegionalEvent[]>([]);
  const [notes, setNotes] = useState<StrategyNote[]>([]);
  const [strReports, setStrReports] = useState<STRReport[]>([]);

  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, { rate: string; occupancy: string }>>({});

  // Load on mount
  useEffect(() => {
    setDailyData(loadJSON('dailyData', {}));
    setBaseRate(loadJSON('baseRate', 75));
    setRatePlan(loadJSON('ratePlan', {}));
    setEvents(loadJSON('events', []));
    setNotes(loadJSON('notes', []));
    setStrReports(loadJSON('strReports', []));
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) saveJSON('dailyData', dailyData); }, [dailyData, hydrated]);
  useEffect(() => { if (hydrated) saveJSON('baseRate', baseRate); }, [baseRate, hydrated]);
  useEffect(() => { if (hydrated) saveJSON('ratePlan', ratePlan); }, [ratePlan, hydrated]);
  useEffect(() => { if (hydrated) saveJSON('events', events); }, [events, hydrated]);
  useEffect(() => { if (hydrated) saveJSON('notes', notes); }, [notes, hydrated]);
  useEffect(() => { if (hydrated) saveJSON('strReports', strReports); }, [strReports, hydrated]);

  const startEdit = (date: string) => {
    setEditingDate(date);
    const day = dailyData[date] || {};
    const values: Record<string, { rate: string; occupancy: string }> = {};
    HOTELS.forEach(h => {
      values[h.id] = {
        rate: day[h.id]?.rate ? String(day[h.id].rate) : '',
        occupancy: day[h.id]?.occupancy ? String(day[h.id].occupancy) : '',
      };
    });
    setEditValues(values);
  };

  const saveEdit = () => {
    if (!editingDate) return;
    const newDay: any = {};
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
    const today = todayISO();
    if (!dailyData[today]) {
      const blank: any = {};
      HOTELS.forEach(h => { blank[h.id] = { rate: 0, occupancy: 0 }; });
      setDailyData({ ...dailyData, [today]: blank });
    }
    startEdit(today);
  };

  const lastSync = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center text-stone-500">
        <div className="display-font text-2xl">Loading dashboard…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header lastSync={lastSync} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Tabs view={view} setView={setView} tabs={TABS} />
        {view === 'overview' && <Overview hotels={HOTELS} dailyData={dailyData} onLogToday={addToday} />}
        {view === 'rates' && <MetricTable metric="rate" label="Rate" prefix="$" hotels={HOTELS} dailyData={dailyData} startEdit={startEdit} addToday={addToday} />}
        {view === 'occupancy' && <MetricTable metric="occupancy" label="Occupancy" suffix="%" hotels={HOTELS} dailyData={dailyData} startEdit={startEdit} addToday={addToday} />}
        {view === 'reviews' && <Reviews hotels={HOTELS} />}
        {view === 'rateplan' && <RatePlan baseRate={baseRate} setBaseRate={setBaseRate} ratePlan={ratePlan} setRatePlan={setRatePlan} />}
        {view === 'forecast' && <Forecast dailyData={dailyData} hotelId="chi" />}
        {view === 'events' && <Events events={events} setEvents={setEvents} />}
        {view === 'str' && <STRPanel reports={strReports} setReports={setStrReports} />}
        {view === 'strategy' && <Strategy notes={notes} setNotes={setNotes} />}
        {view === 'webhook' && <WebhookDocs />}
      </main>

      {editingDate && (
        <EditModal
          date={editingDate}
          hotels={HOTELS}
          values={editValues}
          setValues={setEditValues}
          onSave={saveEdit}
          onClose={() => setEditingDate(null)}
        />
      )}
    </div>
  );
}
