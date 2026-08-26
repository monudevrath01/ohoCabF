'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { getTickets, resolveTicket } from 'Api/Support/page';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
    {label}
  </span>
);

const priorityColor = (p: string) => p === 'High' ? '#E23B3B' : p === 'Medium' ? '#E7A115' : '#9ca3af';
const statusColor = (s: string) => s === 'Open' ? '#2E86DE' : s === 'In-progress' ? '#E7A115' : s === 'Resolved' ? '#1AC96D' : '#9ca3af';

export default function SupportPage() {
  const [ticketsList, setTicketsList] = useState<any[]>([]);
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

  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [ticketPage, setTicketPage] = useState(1);
  const [totalTickets, setTotalTickets] = useState(0);
  const [resolutionInput, setResolutionInput] = useState('');

  const limit = 10;

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await getTickets({
        status: statusFilter === 'All' ? undefined : statusFilter,
        page: ticketPage,
        limit
      });
      if (response && response.data) {
        setTicketsList(response.data);
        setTotalTickets(response.total || 0);
        if (selectedTicket) {
          const updated = response.data.find((t: any) => t.id === selectedTicket.id);
          if (updated) setSelectedTicket(updated);
        }
      }
    } catch (err: any) {
      console.error('Error fetching tickets:', err);
      showToast('Failed to fetch support tickets', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, ticketPage]);

  const handleResolveTicket = async (targetStatus: string) => {
    if (!selectedTicket) return;
    try {
      const response = await resolveTicket({
        id: selectedTicket.id,
        status: targetStatus,
        resolution: resolutionInput || undefined
      });
      if (response) {
        showToast(`Ticket status updated to ${targetStatus}`, 'success');
        setResolutionInput('');
        await fetchTickets();
      }
    } catch (err: any) {
      console.error('Error updating ticket:', err);
      showToast('Failed to update ticket status', 'error');
    }
  };

  const totalTicketPages = Math.ceil(totalTickets / limit);

  return (
    <div className="pt-2">
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Open', value: ticketsList.filter(t => t.status === 'Open').length, color: '#2E86DE' },
          { label: 'In-Progress', value: ticketsList.filter(t => t.status === 'In-progress').length, color: '#E7A115' },
          { label: 'Resolved', value: ticketsList.filter(t => t.status === 'Resolved').length, color: '#1AC96D' },
        ].map(s => (
          <Card key={s.label} extra="!p-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="flex gap-5">
        <div className={selectedTicket ? 'flex-1 min-w-0' : 'w-full'}>
          <div className="mb-3 flex gap-2">
            {['All', 'Open', 'In-progress', 'Resolved', 'Closed'].map(f => (
              <button key={f} onClick={() => setStatusFilter(f)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{ backgroundColor: statusFilter === f ? '#060D08' : '#f0f0f0', color: statusFilter === f ? 'white' : '#555' }}>
                {f}
              </button>
            ))}
          </div>
          <Card extra="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faf9' }}>
                    {['Ticket ID', 'User', 'Topic', 'Priority', 'Status', 'Created', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading support tickets...</td>
                    </tr>
                  ) : ticketsList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-400">No support tickets found.</td>
                    </tr>
                  ) : (
                    ticketsList.map((t, i) => (
                      <tr key={i} className={`border-t border-gray-50 hover:bg-green-50 cursor-pointer transition-colors ${selectedTicket?.id === t.id ? 'bg-green-50' : ''}`}
                        onClick={() => setSelectedTicket(t)}>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-700 dark:text-white">{t.id}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-navy-700 dark:text-white">{t.user}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{t.topic}</td>
                        <td className="px-4 py-3"><StatusPill label={t.priority} color={priorityColor(t.priority)} /></td>
                        <td className="px-4 py-3"><StatusPill label={t.status} color={statusColor(t.status)} /></td>
                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{t.created}</td>
                        <td className="px-4 py-3">
                          <button className="rounded-lg px-2 py-1 text-xs font-semibold text-white" style={{ backgroundColor: '#1AC96D' }}>Open</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Tickets Pagination */}
            {totalTickets > limit && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
                <p className="text-xs text-gray-400">Page {ticketPage} of {totalTicketPages || 1}</p>
                <div className="flex gap-2">
                  <button
                    disabled={ticketPage === 1 || loading}
                    onClick={() => setTicketPage(p => Math.max(p - 1, 1))}
                    className="rounded px-3 py-1 text-xs text-gray-500 border border-gray-200 disabled:opacity-50"
                  >
                    ← Prev
                  </button>
                  <button
                    disabled={ticketPage === totalTicketPages || totalTicketPages === 0 || loading}
                    onClick={() => setTicketPage(p => Math.min(p + 1, totalTicketPages))}
                    className="rounded px-3 py-1 text-xs text-white disabled:opacity-50"
                    style={{ backgroundColor: ticketPage === totalTicketPages || totalTicketPages === 0 ? '#9ca3af' : '#1AC96D' }}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>

        {selectedTicket && (
          <div className="w-80 flex-shrink-0">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">{selectedTicket.id}</h3>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
              </div>

              <div className="flex gap-2 mb-4 flex-wrap">
                <StatusPill label={selectedTicket.status} color={statusColor(selectedTicket.status)} />
                <StatusPill label={selectedTicket.priority} color={priorityColor(selectedTicket.priority)} />
              </div>

              <div className="space-y-1 text-sm mb-4">
                <div className="flex justify-between"><span className="text-gray-400">User</span><span className="font-semibold">{selectedTicket.user}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Topic</span><span className="font-semibold">{selectedTicket.topic}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Date</span><span className="font-semibold">{selectedTicket.created}</span></div>
              </div>

              {selectedTicket.messages && selectedTicket.messages.length > 0 && (
                <div className="rounded-xl bg-gray-50 p-3 mb-4 max-h-32 overflow-y-auto">
                  <p className="text-xs font-semibold text-gray-400 mb-1">User Thread</p>
                  <p className="text-xs text-gray-700">{selectedTicket.messages[0]?.body || selectedTicket.messages[0] || 'Inquiry details...'}</p>
                </div>
              )}

              <textarea
                value={resolutionInput}
                onChange={(e) => setResolutionInput(e.target.value)}
                placeholder="Type response / resolution notes..."
                className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none resize-none h-20 mb-3 bg-white"
              />

              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => handleResolveTicket('In-progress')} className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: '#E7A115' }}>Mark In-Progress</button>
                <button onClick={() => handleResolveTicket('Resolved')} className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: '#13A557' }}>Resolve</button>
                <button onClick={() => handleResolveTicket('Closed')} className="col-span-2 rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: '#6b7280' }}>Close Ticket</button>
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
