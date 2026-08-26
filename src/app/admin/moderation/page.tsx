'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { getFlaggedItems, applyModerationAction } from 'Api/Moderation/Page';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
    {label}
  </span>
);

const statusColor = (s: string) => s === 'Pending' ? '#E7A115' : s === 'Actioned' ? '#1AC96D' : '#9ca3af';

export default function ModerationPage() {
  const [moderationItems, setModerationItems] = useState<any[]>([]);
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

  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<any>(null);
  const [actionReason, setActionReason] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const fetchModerationQueue = async () => {
    setLoading(true);
    try {
      const response = await getFlaggedItems();
      if (response) {
        const items = Array.isArray(response) ? response : response.data || [];
        setModerationItems(items);

        if (selected) {
          const updated = items.find((m: any) => m.id === selected.id);
          if (updated) {
            setSelected(updated);
          }
        }
      }
    } catch (err: any) {
      console.error('Error fetching moderation queue:', err);
      showToast('Failed to fetch moderation queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModerationQueue();
  }, []);

  const handleAction = async (actionType: string) => {
    if (!selected) return;
    try {
      const response = await applyModerationAction({
        id: selected.id,
        action: actionType,
        reason: actionReason || undefined,
      });

      if (response) {
        showToast(`Moderation action '${actionType}' applied`, 'success');
        setActionReason('');
        await fetchModerationQueue();
      }
    } catch (err: any) {
      console.error('Error applying moderation action:', err);
      showToast('Failed to apply moderation action', 'error');
    }
  };

  const filtered = moderationItems.filter(
    (m) => filter === 'All' || m.status === filter || m.type === filter
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const totalPages = Math.ceil(filtered.length / limit);
  const paginatedModeration = filtered.slice((currentPage - 1) * limit, currentPage * limit);

  return (
    <div className="pt-2">
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Pending Review', value: moderationItems.filter((m) => m.status === 'Pending').length, color: '#E7A115' },
          { label: 'Actioned', value: moderationItems.filter((m) => m.status === 'Actioned').length, color: '#1AC96D' },
          { label: 'Dismissed', value: moderationItems.filter((m) => m.status === 'Dismissed').length, color: '#9ca3af' },
        ].map((s) => (
          <Card key={s.label} extra="!p-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>
              {s.value}
            </p>
          </Card>
        ))}
      </div>

      <Card extra="!p-4 mb-5">
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Actioned', 'Dismissed', 'Review', 'Message'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
              style={{
                backgroundColor: filter === f ? '#060D08' : '#f0f0f0',
                color: filter === f ? 'white' : '#555',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </Card>

      <div className="flex gap-5">
        <div className={selected ? 'flex-1 min-w-0' : 'w-full'}>
          <Card extra="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faf9' }}>
                    {['Type', 'Content Excerpt', 'Author → Target', 'Reason Flagged', 'Reported By', 'Status', 'Created', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        Loading moderation items...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        No moderation items found.
                      </td>
                    </tr>
                  ) : (
                    paginatedModeration.map((m, i) => (
                      <tr
                        key={i}
                        className={`border-t border-gray-50 hover:bg-yellow-50 cursor-pointer transition-colors ${
                          selected?.id === m.id ? 'bg-yellow-50' : ''
                        }`}
                        onClick={() => setSelected(m)}
                      >
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              m.type === 'Review' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'
                            }`}
                          >
                            {m.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <p className="text-xs text-gray-600 line-clamp-2 italic">"{m.excerpt}"</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="text-gray-700 font-semibold">{m.author}</p>
                          <p className="text-gray-400">→ {m.target}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-600">{m.reason}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{m.reportedBy}</td>
                        <td className="px-4 py-3">
                          <StatusPill label={m.status} color={statusColor(m.status)} />
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{m.created}</td>
                        <td className="px-4 py-3">
                          <button className="rounded-lg px-2 py-1 text-xs font-semibold text-white" style={{ backgroundColor: '#E7A115' }}>
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filtered.length > limit && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
                <p className="text-xs text-gray-400">
                  Page {currentPage} of {totalPages || 1}
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={currentPage === 1 || loading}
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    className="rounded px-3 py-1 text-xs text-gray-500 border border-gray-200 disabled:opacity-50"
                  >
                    ← Prev
                  </button>
                  <button
                    disabled={currentPage === totalPages || totalPages === 0 || loading}
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    className="rounded px-3 py-1 text-xs text-white disabled:opacity-50"
                    style={{ backgroundColor: currentPage === totalPages || totalPages === 0 || loading ? '#9ca3af' : '#E7A115' }}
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
                <h3 className="font-bold text-navy-700 dark:text-white">Moderate Item</h3>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-lg">
                  ×
                </button>
              </div>

              <div className="mb-4 rounded-xl p-3 bg-gray-50 border border-gray-200">
                <p className="text-xs text-gray-500 italic">"{selected.excerpt}"</p>
              </div>

              <div className="space-y-1.5 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Type</span>
                  <span className="font-semibold">{selected.type}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-400 text-xs">Author</span>
                  <span className="font-semibold text-xs">{selected.author}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-400 text-xs">Target</span>
                  <span className="font-semibold text-xs">{selected.target}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Reason</span>
                  <span className="font-semibold text-xs text-right">{selected.reason}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Reported By</span>
                  <span className="font-semibold text-xs text-right">{selected.reportedBy}</span>
                </div>
              </div>

              <div className="mb-3">
                <label className="text-xs text-gray-500 block mb-1">Action Reason</label>
                <textarea
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="Type reason..."
                  className="w-full rounded-xl border border-gray-200 p-2 text-xs outline-none resize-none h-16 bg-white"
                />
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleAction('Remove')}
                  className="w-full rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#E23B3B' }}
                >
                  Remove Content
                </button>
                <button
                  onClick={() => handleAction('Hide')}
                  className="w-full rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#E7A115' }}
                >
                  Hide Content
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleAction('Warn')}
                    className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#6b7280' }}
                  >
                    Warn Author
                  </button>
                  <button
                    onClick={() => handleAction('Dismiss')}
                    className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#1AC96D' }}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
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
