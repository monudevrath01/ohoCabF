'use client';
import React, { useState } from 'react';
import Card from 'components/card';
import { downloadReportCSV } from 'Api/Reports/page';

const reports = [
  { id: 'User Growth', dataset: 'users', description: 'New & active users over time by city', rows: 1240, lastRun: 'Today', category: 'Users' },
  { id: 'Ride & Passenger Volume', dataset: 'rides', description: 'Rides and passengers by period and corridor', rows: 3820, lastRun: 'Today', category: 'Operations' },
  { id: 'Booking Reservations', dataset: 'bookings', description: 'Seat and parcel reservations detailed log', rows: 2450, lastRun: 'Today', category: 'Operations' },
];

const summaryData = [
  { label: 'New Users (30d)', value: '1,842', delta: '+12.4%', positive: true },
  { label: 'Total Rides (30d)', value: '8,420', delta: '+18.1%', positive: true },
  { label: 'Verification Rate', value: '71%', delta: '+2.3%', positive: true },
  { label: 'Cancellation Rate', value: '3.7%', delta: '-0.4%', positive: true },
  { label: 'SOS Events (30d)', value: '12', delta: '-2', positive: true },
  { label: 'CO₂ Saved (kg)', value: '48,240', delta: '+22.8%', positive: true },
];

const catColor = (c: string) => {
  if (c === 'Users') return '#2E86DE';
  if (c === 'Operations') return '#1AC96D';
  if (c === 'Verification') return '#E7A115';
  if (c === 'Safety') return '#E23B3B';
  return '#6b7280';
};

export default function ReportsPage() {
  const [period, setPeriod] = useState('30d');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [downloading, setDownloading] = useState<string | null>(null);

  const filtered = reports.filter(r => selectedCategory === 'All' || r.category === selectedCategory);

  const handleDownload = async (datasetKey: string, reportName: string) => {
    setDownloading(datasetKey);
    try {
      const blob = await downloadReportCSV(datasetKey);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${datasetKey}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err: any) {
      console.error('Error downloading CSV report:', err);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="pt-2">
      <div className="mb-4 flex justify-end">
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold transition-all"
              style={{ backgroundColor: period === p ? '#1AC96D' : '#f0f0f0', color: period === p ? 'white' : '#555' }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 mb-5 sm:grid-cols-3 lg:grid-cols-6">
        {summaryData.map(s => (
          <Card key={s.label} extra="!p-4 text-center">
            <p className="text-xs text-gray-400 font-medium">{s.label}</p>
            <p className="text-xl font-bold text-navy-700 dark:text-white mt-1">{s.value}</p>
            <p className={`text-xs font-semibold ${s.positive ? 'text-green-500' : 'text-red-500'}`}>{s.delta}</p>
          </Card>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {['All', 'Users', 'Operations', 'Verification', 'Safety', 'Impact'].map(c => (
          <button key={c} onClick={() => setSelectedCategory(c)}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
            style={{ backgroundColor: selectedCategory === c ? '#060D08' : '#f0f0f0', color: selectedCategory === c ? 'white' : '#555' }}>
            {c}
          </button>
        ))}
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <Card key={r.id} extra="!p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: catColor(r.category) }}>{r.category}</span>
              <span className="text-xs text-gray-400">{r.rows.toLocaleString()} rows</span>
            </div>
            <h4 className="font-bold text-navy-700 dark:text-white mb-1">{r.id}</h4>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">{r.description}</p>
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-400">Last run: {r.lastRun}</p>
              <div className="flex gap-2">
                <button
                  disabled={downloading === r.dataset}
                  onClick={() => handleDownload(r.dataset, r.id)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: '#2E86DE' }}
                >
                  {downloading === r.dataset ? 'Downloading...' : 'Export CSV'}
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Note */}
      <div className="mt-5 rounded-2xl p-4" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
        <p className="text-xs text-green-700">
          <strong>Note:</strong> All fare data in reports represents agreed prices recorded on bookings. No financial transactions are processed on the platform (Phase 1). Reports are consistent with dashboard definitions.
        </p>
      </div>
    </div>
  );
}
