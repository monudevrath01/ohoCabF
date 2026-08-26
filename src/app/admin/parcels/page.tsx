'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { searchParcels } from 'Api/Parcels/page';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
    {label}
  </span>
);

const statusColor = (s: string) => s === 'Confirmed' ? '#1AC96D' : s === 'Completed' ? '#13A557' : s === 'Cancelled' ? '#E23B3B' : '#9ca3af';

export default function ParcelsPage() {
  const [parcelsList, setParcelsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showFlaggedOnly, setShowFlaggedOnly] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalParcels, setTotalParcels] = useState(0);
  const limit = 10;

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset page when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, showFlaggedOnly]);

  // Fetch parcels list
  const fetchParcels = async () => {
    setLoading(true);
    try {
      const response = await searchParcels({
        flagged: showFlaggedOnly ? true : undefined,
        page: currentPage,
        limit,
      });

      if (response && response.data) {
        setParcelsList(response.data);
        setTotalParcels(response.total || 0);

        // Update selected parcel if it's in the list
        if (selected) {
          const updated = response.data.find((p: any) => p.id === selected.id);
          if (updated) {
            setSelected(updated);
          }
        }
      }
    } catch (err: any) {
      console.error('Error fetching parcels:', err);
      showToast('Failed to fetch parcels', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParcels();
  }, [currentPage, showFlaggedOnly]);

  const filteredParcels = parcelsList.filter(p =>
    p.sender.toLowerCase().includes(debouncedSearch.toLowerCase()) || p.id.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const totalPages = Math.ceil(totalParcels / limit);

  return (
    <div className="pt-2">

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-5 sm:grid-cols-4">
        {[
          { label: 'Total Parcels', value: totalParcels, color: '#1AC96D' },
          { label: 'Flagged', value: parcelsList.filter(p => p.flagged).length, color: '#E23B3B' },
          { label: 'Confirmed', value: parcelsList.filter(p => p.status === 'Confirmed').length, color: '#2E86DE' },
          { label: 'Completed', value: parcelsList.filter(p => p.status === 'Completed').length, color: '#13A557' },
        ].map(s => (
          <Card key={s.label} extra="!p-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </Card>
        ))}
      </div>

      <Card extra="!p-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <input type="text" placeholder="Search parcel ID or sender..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-green-400" style={{ minWidth: 200 }} />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showFlaggedOnly} onChange={e => setShowFlaggedOnly(e.target.checked)} className="rounded" />
            <span className="text-sm font-semibold text-red-500">🚩 Show flagged only</span>
          </label>
        </div>
      </Card>

      <div className="flex gap-5">
        <div className={selected ? 'flex-1 min-w-0' : 'w-full'}>
          <Card extra="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faf9' }}>
                    {['Parcel ID', 'Sender', 'Route', 'Size / Weight', 'Contents', 'Charge', 'Disclaimer', 'Status', 'Flag', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-gray-400">
                        Loading parcels...
                      </td>
                    </tr>
                  ) : filteredParcels.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-gray-400">
                        No parcels found.
                      </td>
                    </tr>
                  ) : (
                    filteredParcels.map((p, i) => (
                      <tr key={i} className={`border-t border-gray-50 cursor-pointer transition-colors hover:bg-green-50 ${p.flagged ? 'bg-red-50/40' : ''} ${selected?.id === p.id ? 'bg-green-50' : ''}`}
                        onClick={() => setSelected(p)}>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-700 dark:text-white">{p.id}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-navy-700 dark:text-white">{p.sender}</p>
                          <p className="text-xs text-gray-400">{p.sId}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{p.route}</td>
                        <td className="px-4 py-3 text-xs text-gray-600">{p.size} · {p.weight}</td>
                        <td className="px-4 py-3 text-xs text-gray-600">{p.contents}</td>
                        <td className="px-4 py-3 font-semibold text-navy-700 dark:text-white">{p.charge}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{p.disclaimer}</td>
                        <td className="px-4 py-3"><StatusPill label={p.status} color={statusColor(p.status)} /></td>
                        <td className="px-4 py-3 text-center">{p.flagged ? <span className="text-red-500 font-bold">🚩</span> : <span className="text-gray-300">—</span>}</td>
                        <td className="px-4 py-3">
                          <button className="rounded-lg px-2 py-1 text-xs font-semibold text-white" style={{ backgroundColor: '#1AC96D' }}>View</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination controls */}
            {totalParcels > limit && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
                <p className="text-xs text-gray-400">Page {currentPage} of {totalPages || 1}</p>
                <div className="flex gap-2">
                  <button
                    disabled={currentPage === 1 || loading}
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    className="rounded px-3 py-1 text-xs text-gray-500 border border-gray-200 disabled:opacity-50"
                  >
                    ← Prev
                  </button>
                  <button
                    disabled={currentPage === totalPages || totalPages === 0 || loading}
                    onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                    className="rounded px-3 py-1 text-xs text-white disabled:opacity-50"
                    style={{ backgroundColor: currentPage === totalPages || totalPages === 0 || loading ? '#9ca3af' : '#1AC96D' }}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>

        {selected && (
          <div className="w-72 flex-shrink-0">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">Parcel Detail</h3>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
              </div>

              {selected.flagged && (
                <div className="mb-4 rounded-xl p-3 bg-red-50 border border-red-200">
                  <p className="text-xs font-semibold text-red-600">🚩 Prohibited Item Report</p>
                  <p className="text-xs text-red-500 mt-1">This parcel has been flagged for suspicious contents. Review and take action.</p>
                </div>
              )}

              <div className="space-y-2 text-sm">
                {[
                  { k: 'Parcel ID', v: selected.id },
                  { k: 'Booking', v: selected.bookingId },
                  { k: 'Sender', v: selected.sender },
                  { k: 'Route', v: selected.route },
                  { k: 'Size', v: selected.size },
                  { k: 'Weight', v: selected.weight },
                  { k: 'Contents', v: selected.contents },
                  { k: 'Charge', v: selected.charge },
                  { k: 'Disclaimer', v: selected.disclaimer },
                ].map(({ k, v }) => (
                  <div key={k} className="flex justify-between border-b border-gray-50 pb-1.5">
                    <span className="text-gray-400">{k}</span>
                    <span className="font-semibold text-navy-700 dark:text-white text-right break-all ml-2">{v}</span>
                  </div>
                ))}
              </div>

              {selected.flagged && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Actions</p>
                  <button className="w-full rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: '#E23B3B' }}>Cancel Booking</button>
                  <button className="w-full rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: '#E7A115' }}>Warn Sender</button>
                  <button className="w-full rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: '#6b7280' }}>Restrict Parcel Service</button>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
      
      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-white text-sm font-semibold shadow-xl transition-all duration-300 flex items-center gap-2 animate-bounce"
          style={{
            backgroundColor: toast.type === 'success' ? '#1AC96D' : toast.type === 'error' ? '#E23B3B' : '#E7A115',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
          }}
        >
          <span>{toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
