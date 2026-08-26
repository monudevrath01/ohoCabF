'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { searchBookings, cancelBooking } from 'Api/Booking/Pages';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
    {label}
  </span>
);

const statusColor = (s: string) => {
  const normalized = s.toLowerCase();
  if (normalized === 'confirmed') return '#1AC96D';
  if (normalized === 'completed') return '#13A557';
  if (normalized === 'requested') return '#2E86DE';
  if (normalized === 'cancelled') return '#E23B3B';
  if (normalized === 'noshow' || normalized === 'no_show') return '#E7A115';
  return '#9ca3af';
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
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
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalBookings, setTotalBookings] = useState(0);
  const [selectedReason, setSelectedReason] = useState('');
  const limit = 10;

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset page when search/filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, typeFilter, statusFilter]);

  // Fetch bookings list
  const fetchBookingsList = async () => {
    setLoading(true);
    try {
      const response = await searchBookings({
        q: debouncedSearch || undefined,
        type: typeFilter === 'All' ? undefined : typeFilter,
        status: statusFilter === 'All' ? undefined : statusFilter,
        page: currentPage,
        limit,
      });

      if (response && response.data) {
        setBookings(response.data);
        setTotalBookings(response.total || 0);

        // If selected booking is in the list, update its state
        if (selected) {
          const updatedSelected = response.data.find((b: any) => b.id === selected.id);
          if (updatedSelected) {
            setSelected(updatedSelected);
          }
        }
      }
    } catch (err: any) {
      console.error('Error fetching bookings:', err);
      showToast('Failed to fetch bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingsList();
  }, [currentPage, typeFilter, statusFilter, debouncedSearch]);

  const handleCancelBooking = async () => {
    if (!selected) return;
    if (!selectedReason || selectedReason === 'Select reason...') {
      showToast('Please select a cancellation reason', 'error');
      return;
    }

    try {
      const response = await cancelBooking({
        id: selected.id,
        reason: selectedReason,
      });

      if (response && response.ok) {
        showToast('Booking cancelled successfully', 'success');
        setSelectedReason('');
        await fetchBookingsList();
      } else {
        showToast('Failed to cancel booking', 'error');
      }
    } catch (err: any) {
      console.error('Error cancelling booking:', err);
      showToast(err.response?.data?.message || 'Error cancelling booking', 'error');
    }
  };

  const totalPages = Math.ceil(totalBookings / limit);

  const formatBookedAt = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const dateObj = new Date(dateStr);
      const formattedDate = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      const formattedTime = dateObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
      return `${formattedDate}, ${formattedTime}`;
    } catch {
      return dateStr;
    }
  };

  const capitalize = (str?: string) => {
    if (!str) return 'N/A';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  return (
    <div className="pt-2">
      <Card extra="!p-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search booking ID, passenger, or segment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-green-400"
            style={{ minWidth: 200 }}
          />
          <div className="flex gap-2">
            {['All', 'Seat', 'Parcel'].map((f) => (
              <button
                key={f}
                onClick={() => setTypeFilter(f)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: typeFilter === f ? '#060D08' : '#f0f0f0',
                  color: typeFilter === f ? 'white' : '#555',
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            {['All', 'Requested', 'Confirmed', 'Completed', 'Cancelled', 'NoShow'].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: statusFilter === f ? '#1AC96D' : '#f0f0f0',
                  color: statusFilter === f ? 'white' : '#555',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex gap-5">
        <div className={selected ? 'flex-1 min-w-0' : 'w-full'}>
          <Card extra="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faf9' }}>
                    {['Booking ID', 'Type', 'Passenger', 'Ride / Driver', 'Segment', 'Seats', 'Agreed Fare', 'Status', 'Booked At', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-gray-400">
                        Loading bookings...
                      </td>
                    </tr>
                  ) : bookings.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-gray-400">
                        No bookings found.
                      </td>
                    </tr>
                  ) : (
                    bookings.map((b, i) => {
                      const routeStr = b.origin_label && b.destination_label ? `${b.origin_label} → ${b.destination_label}` : 'N/A';
                      return (
                        <tr
                          key={i}
                          className={`border-t border-gray-50 hover:bg-green-50 cursor-pointer transition-colors ${
                            selected?.id === b.id ? 'bg-green-50' : ''
                          }`}
                          onClick={() => setSelected(b)}
                        >
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-700 dark:text-white">
                            {b.id}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                b.type === 'Seat' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
                              }`}
                            >
                              {b.type}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-navy-700 dark:text-white">{b.passenger_name || 'N/A'}</p>
                            <p className="text-xs text-gray-400">{b.passenger_id}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-mono text-xs text-gray-500">{b.ride_id}</p>
                            <p className="text-xs text-gray-600">{b.driver_name || 'N/A'}</p>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{routeStr}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{b.type === 'Seat' ? b.seats : '—'}</td>
                          <td className="px-4 py-3 font-semibold text-navy-700 dark:text-white">₹{b.fare}</td>
                          <td className="px-4 py-3">
                            <StatusPill label={b.status} color={statusColor(b.status)} />
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{formatBookedAt(b.created_at)}</td>
                          <td className="px-4 py-3">
                            <button
                              className="rounded-lg px-2 py-1 text-xs font-semibold text-white"
                              style={{ backgroundColor: '#1AC96D' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(b);
                              }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">{totalBookings} bookings found · Fares are agreed prices</p>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1 || loading}
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  className="rounded px-3 py-1 text-xs text-gray-500 border border-gray-200 disabled:opacity-50"
                >
                  ← Prev
                </button>
                <span className="text-xs text-gray-600 flex items-center px-1">
                  Page {currentPage} of {totalPages || 1}
                </span>
                <button
                  disabled={currentPage === totalPages || totalPages === 0 || loading}
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  className="rounded px-3 py-1 text-xs text-white disabled:opacity-50"
                  style={{
                    backgroundColor: currentPage === totalPages || totalPages === 0 || loading ? '#9ca3af' : '#1AC96D',
                  }}
                >
                  Next →
                </button>
              </div>
            </div>
          </Card>
        </div>

        {selected && (
          <div className="w-72 flex-shrink-0">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">Booking Detail</h3>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-lg">
                  ×
                </button>
              </div>
              <div className="mb-4">
                <StatusPill label={selected.status} color={statusColor(selected.status)} />
              </div>

              <div className="space-y-2 text-sm">
                {[
                  { k: 'Booking ID', v: selected.id },
                  { k: 'Type', v: selected.type },
                  { k: 'Passenger Name', v: selected.passenger_name || 'N/A' },
                  { k: 'Passenger ID', v: selected.passenger_id },
                  { k: 'Ride ID', v: selected.ride_id },
                  { k: 'Driver Name', v: selected.driver_name || 'N/A' },
                  { k: 'Origin', v: selected.origin_label || 'N/A' },
                  { k: 'Destination', v: selected.destination_label || 'N/A' },
                  { k: 'Seats Booked', v: selected.type === 'Seat' ? selected.seats : 'N/A' },
                  { k: 'Agreed Fare', v: `₹${selected.fare}` },
                  { k: 'Booked At', v: formatBookedAt(selected.created_at) },
                ].map(({ k, v }) => (
                  <div key={k} className="flex justify-between border-b border-gray-50 pb-1.5">
                    <span className="text-gray-400">{k}</span>
                    <span className="font-semibold text-navy-700 dark:text-white text-right break-all ml-2">{v}</span>
                  </div>
                ))}
              </div>

              {selected.status.toLowerCase() !== 'cancelled' && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Admin Actions</p>
                  <select
                    value={selectedReason}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none bg-white mb-2"
                  >
                    <option value="">Select reason...</option>
                    <option value="Dispute resolution">Dispute resolution</option>
                    <option value="Driver request">Driver request</option>
                    <option value="Safety concern">Safety concern</option>
                    <option value="Other">Other</option>
                  </select>
                  <button
                    onClick={handleCancelBooking}
                    className="w-full rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#E23B3B' }}
                  >
                    Cancel Booking
                  </button>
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
