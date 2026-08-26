'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { searchRides, cancelRide } from 'Api/Ride/page';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
    {label}
  </span>
);

const statusColor = (s: string) => {
  const normalized = s.toLowerCase();
  if (normalized === 'published' || normalized === 'active') return '#1AC96D';
  if (normalized === 'in-progress' || normalized === 'scheduled') return '#2E86DE';
  if (normalized === 'completed') return '#13A557';
  if (normalized === 'cancelled') return '#E23B3B';
  if (normalized === 'full') return '#6b7280';
  return '#9ca3af';
};

const verColor = (v: string) => {
  const normalized = v.toLowerCase();
  if (normalized === 'verified') return '#1AC96D';
  if (normalized === 'pending' || normalized === 'submitted' || normalized === 'manual_review') return '#E7A115';
  return '#E23B3B';
};

const formatVerState = (v?: string) => {
  if (!v) return 'Unverified';
  const normalized = v.toLowerCase();
  if (normalized === 'verified') return 'Verified';
  if (normalized === 'submitted' || normalized === 'manual_review') return 'Pending';
  return 'Unverified';
};

export default function RidesPage() {
  const [rides, setRides] = useState<any[]>([]);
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
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRides, setTotalRides] = useState(0);
  const [selectedReason, setSelectedReason] = useState('');
  const limit = 10;

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset page when filters/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, typeFilter]);

  // Fetch rides from backend
  const fetchRidesList = async () => {
    setLoading(true);
    try {
      const response = await searchRides({
        q: debouncedSearch || undefined,
        status: statusFilter === 'All' ? undefined : statusFilter,
        type: typeFilter === 'All' ? undefined : typeFilter,
        page: currentPage,
        limit,
      });

      if (response && response.data) {
        setRides(response.data);
        setTotalRides(response.total || 0);
        
        // If selected ride is in the list, update its state
        if (selected) {
          const updatedSelected = response.data.find((r: any) => r.id === selected.id);
          if (updatedSelected) {
            setSelected(updatedSelected);
          }
        }
      }
    } catch (err: any) {
      console.error('Error fetching rides:', err);
      showToast('Failed to fetch rides', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRidesList();
  }, [currentPage, statusFilter, typeFilter, debouncedSearch]);

  const handleCancelRide = async () => {
    if (!selected) return;
    if (!selectedReason || selectedReason === 'Select reason...') {
      showToast('Please select a cancellation reason', 'error');
      return;
    }

    try {
      const response = await cancelRide({
        id: selected.id,
        reason: selectedReason,
      });

      if (response && response.ok) {
        showToast('Ride cancelled successfully', 'success');
        setSelectedReason('');
        await fetchRidesList();
      } else {
        showToast('Failed to cancel ride', 'error');
      }
    } catch (err: any) {
      console.error('Error cancelling ride:', err);
      showToast(err.response?.data?.message || 'Error cancelling ride', 'error');
    }
  };

  const totalPages = Math.ceil(totalRides / limit);

  const formatSchedule = (departureTime?: string) => {
    if (!departureTime) return 'N/A';
    try {
      const dateObj = new Date(departureTime);
      const formattedDate = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      const formattedTime = dateObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
      return `${formattedDate}, ${formattedTime}`;
    } catch {
      return departureTime;
    }
  };

  const capitalize = (str?: string) => {
    if (!str) return 'N/A';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  return (
    <div className="pt-2">
      <Card extra="!p-4 mb-5">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-1 items-center gap-3 min-w-[300px]">
            <input
              type="text"
              placeholder="Search ride ID, driver, or route..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-green-400"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-green-400 bg-white"
            >
              <option value="All">All Types</option>
              <option value="One-off">One-off</option>
              <option value="Recurring">Recurring</option>
            </select>
          </div>
          <div className="flex gap-2 flex-wrap">
            {['All', 'Published', 'In-progress', 'Completed', 'Cancelled'].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: statusFilter === f ? '#060D08' : '#f0f0f0',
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
                    {['Ride ID', 'Driver', 'Route', 'Schedule', 'Type', 'Service', 'Seats', 'Fare', 'Status', ''].map((h) => (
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
                        Loading rides...
                      </td>
                    </tr>
                  ) : rides.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-gray-400">
                        No rides found.
                      </td>
                    </tr>
                  ) : (
                    rides.map((r, i) => {
                      const verState = formatVerState(r.driver_verification_state);
                      const routeStr = r.origin_label && r.destination_label ? `${r.origin_label} → ${r.destination_label}` : 'N/A';
                      const intermediateStops = Math.max(0, (r.total_stops || 2) - 2);
                      const isRec = r.is_recurring ? 'Recurring' : 'One-off';
                      const serviceStr = Array.isArray(r.service_types)
                        ? r.service_types.map(capitalize).join(', ')
                        : typeof r.service_types === 'string'
                        ? capitalize(r.service_types)
                        : 'Pooling';

                      return (
                        <tr
                          key={i}
                          className={`border-t border-gray-50 hover:bg-green-50 cursor-pointer transition-colors ${
                            selected?.id === r.id ? 'bg-green-50' : ''
                          }`}
                          onClick={() => setSelected(r)}
                        >
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-700 dark:text-white">
                            rd_{String(r.id).substring(0, 8)}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-navy-700 dark:text-white whitespace-nowrap">{r.driver_name || 'N/A'}</p>
                            <StatusPill label={verState} color={verColor(verState)} />
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-navy-700 dark:text-white whitespace-nowrap">{routeStr}</p>
                            {intermediateStops > 0 && <p className="text-xs text-gray-400">{intermediateStops} stops</p>}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{formatSchedule(r.departure_time)}</td>
                          <td className="px-4 py-3">
                            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{isRec}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-600">{serviceStr}</td>
                          <td className="px-4 py-3 font-semibold text-navy-700 dark:text-white">{r.seats_total} seats</td>
                          <td className="px-4 py-3 font-semibold text-navy-700 dark:text-white">₹{r.full_price}</td>
                          <td className="px-4 py-3">
                            <StatusPill label={capitalize(r.status)} color={statusColor(r.status)} />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              className="rounded-lg px-2 py-1 text-xs font-semibold text-white"
                              style={{ backgroundColor: '#1AC96D' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(r);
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
              <p className="text-xs text-gray-400">{totalRides} rides found</p>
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

        {/* Ride Detail Drawer */}
        {selected && (
          <div className="w-72 flex-shrink-0">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">Ride Detail</h3>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-lg">
                  ×
                </button>
              </div>

              <div className="mb-4">
                <StatusPill label={capitalize(selected.status)} color={statusColor(selected.status)} />
              </div>

              <div className="space-y-2 text-sm">
                {[
                  { k: 'Ride ID', v: `rd_${String(selected.id).substring(0, 8)}` },
                  { k: 'Driver ID', v: selected.driver_id ? `usr_${String(selected.driver_id).substring(0, 8)}` : 'N/A' },
                  { k: 'Driver Name', v: selected.driver_name || 'N/A' },
                  { k: 'Origin', v: selected.origin_label || 'N/A' },
                  { k: 'Destination', v: selected.destination_label || 'N/A' },
                  { k: 'Stops', v: Math.max(0, (selected.total_stops || 2) - 2) },
                  { k: 'Schedule', v: formatSchedule(selected.departure_time) },
                  { k: 'Type', v: selected.is_recurring ? 'Recurring' : 'One-off' },
                  {
                    k: 'Service',
                    v: Array.isArray(selected.service_types)
                      ? selected.service_types.map(capitalize).join(', ')
                      : typeof selected.service_types === 'string'
                      ? capitalize(selected.service_types)
                      : 'Pooling',
                  },
                  { k: 'Seats Total', v: selected.seats_total },
                  { k: 'Full-route Fare', v: `₹${selected.full_price}` },
                  { k: 'Parcel Fare', v: selected.parcel_price ? `₹${selected.parcel_price}` : 'N/A' },
                  { k: 'Booking Mode', v: capitalize(selected.booking_mode) },
                ].map(({ k, v }) => (
                  <div key={k} className="flex justify-between border-b border-gray-50 pb-1.5">
                    <span className="text-gray-400">{k}</span>
                    <span className="font-semibold text-navy-700 dark:text-white text-right break-all ml-2">{v}</span>
                  </div>
                ))}
              </div>

              {selected.status !== 'cancelled' && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Admin Actions</p>
                  <div className="mb-2">
                    <select
                      value={selectedReason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none bg-white"
                    >
                      <option value="">Select reason...</option>
                      <option value="Safety concern">Safety concern</option>
                      <option value="Policy violation">Policy violation</option>
                      <option value="User complaint">User complaint</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <button
                    onClick={handleCancelRide}
                    className="w-full rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#E23B3B' }}
                  >
                    Cancel Ride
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
