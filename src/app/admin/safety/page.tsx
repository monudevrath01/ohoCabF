'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { MdSecurity, MdLocationOn, MdPeople } from 'react-icons/md';
import { getSosIncidents, updateSosIncidentState } from 'Api/Safety/page';
import { searchRides } from 'Api/Ride/page';

const stateColor = (s: string) => {
  const norm = s.toLowerCase();
  if (norm === 'open') return '#E23B3B';
  if (norm === 'acknowledged') return '#E7A115';
  if (norm === 'in-progress' || norm === 'in_progress') return '#2E86DE';
  if (norm === 'resolved') return '#1AC96D';
  return '#9ca3af';
};

export default function SafetyPage() {
  const [sosEvents, setSosEvents] = useState<any[]>([]);
  const [liveTrips, setLiveTrips] = useState<any[]>([]);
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

  const [selected, setSelected] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('SOS Events');
  const [sosPage, setSosPage] = useState(1);
  const [livePage, setLivePage] = useState(1);
  const [totalSos, setTotalSos] = useState(0);
  const [openSosCount, setOpenSosCount] = useState(0);
  const [totalLive, setTotalLive] = useState(0);

  const [notesInput, setNotesInput] = useState('');
  const limit = 10;

  // Reset pages when changing tabs
  useEffect(() => {
    setSosPage(1);
    setLivePage(1);
  }, [activeTab]);

  // Fetch live SOS events
  const fetchSosIncidentsList = async () => {
    setLoading(true);
    try {
      const response = await getSosIncidents({ page: sosPage, limit });
      if (response && response.data) {
        setSosEvents(response.data);
        setTotalSos(response.total || 0);
        setOpenSosCount(response.openCount || 0);
        
        // Auto-select first item if none selected, or update selected item
        if (response.data.length > 0) {
          if (!selected) {
            setSelected(response.data[0]);
            setNotesInput(response.data[0].notes || '');
          } else {
            const updatedSelected = response.data.find((item: any) => item.id === selected.id);
            if (updatedSelected) {
              setSelected(updatedSelected);
              setNotesInput(updatedSelected.notes || '');
            }
          }
        } else {
          setSelected(null);
        }
      }
    } catch (err: any) {
      console.error('Error fetching safety incidents:', err);
      showToast('Failed to fetch safety incidents', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch live active trips
  const fetchLiveTripsList = async () => {
    setLoading(true);
    try {
      const response = await searchRides({
        status: 'In-progress',
        page: livePage,
        limit
      });
      if (response && response.data) {
        setLiveTrips(response.data);
        setTotalLive(response.total || 0);
      }
    } catch (err: any) {
      console.error('Error fetching live trips:', err);
      showToast('Failed to fetch live trips', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'SOS Events') {
      fetchSosIncidentsList();
    } else {
      fetchLiveTripsList();
    }
  }, [activeTab, sosPage, livePage]);

  const handleUpdateState = async (newState: string) => {
    if (!selected) return;
    try {
      const response = await updateSosIncidentState({
        id: selected.id,
        state: newState,
        notes: notesInput
      });
      if (response && response.ok) {
        showToast(`Incident state updated to ${newState}`, 'success');
        await fetchSosIncidentsList();
      } else {
        showToast('Failed to update state', 'error');
      }
    } catch (err: any) {
      console.error('Error updating safety state:', err);
      showToast('Error updating state', 'error');
    }
  };

  const handleSelectEvent = (event: any) => {
    setSelected(event);
    setNotesInput(event.notes || '');
  };

  const totalSosPages = Math.ceil(totalSos / limit);
  const totalLivePages = Math.ceil(totalLive / limit);

  return (
    <div className="pt-2">
      <div className="mb-4 flex justify-end">
        <div className="flex items-center gap-2 rounded-xl px-4 py-2" style={{ backgroundColor: '#fef2f2', border: '1.5px solid #E23B3B' }}>
          <span className="animate-pulse inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
          <span className="text-sm font-bold text-red-600">{openSosCount} Open SOS Events</span>
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        {['SOS Events', 'Live Trips'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="rounded-xl px-4 py-2 text-sm font-semibold transition-all"
            style={{ backgroundColor: activeTab === tab ? '#E23B3B' : '#f0f0f0', color: activeTab === tab ? 'white' : '#555' }}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'SOS Events' && (
        <div className="flex gap-5">
          {/* SOS List */}
          <div className="flex-1 min-w-0 space-y-4">
            {loading ? (
              <div className="text-center py-8 text-gray-400">Loading safety incidents...</div>
            ) : sosEvents.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No SOS events found.</div>
            ) : (
              sosEvents.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelectEvent(s)}
                  className="cursor-pointer rounded-2xl p-5 transition-all hover:shadow-md"
                  style={{
                    border: `2px solid ${selected?.id === s.id ? stateColor(s.state) : '#e5e7eb'}`,
                    backgroundColor: s.state === 'Open' ? '#fef2f2' : s.state === 'Acknowledged' ? '#fffbeb' : 'white',
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: stateColor(s.state) }}>
                        <MdSecurity className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-navy-700 dark:text-white">{s.user}</p>
                          <span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: stateColor(s.state) }}>{s.state}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{s.trip}</p>
                        <p className="text-xs text-gray-400">{s.time} · {s.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400 flex items-center gap-1 justify-end"><MdLocationOn className="h-3 w-3" />{s.location}</p>
                      <p className="text-xs text-gray-400 mt-1">{s.vehicle}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {/* SOS Events Pagination */}
            {totalSos > limit && (
              <div className="flex items-center justify-between px-4 py-3 border border-gray-200 rounded-2xl bg-white">
                <p className="text-xs text-gray-400">Page {sosPage} of {totalSosPages || 1}</p>
                <div className="flex gap-2">
                  <button
                    disabled={sosPage === 1 || loading}
                    onClick={() => setSosPage(p => Math.max(p - 1, 1))}
                    className="rounded px-3 py-1 text-xs text-gray-500 border border-gray-200 disabled:opacity-50"
                  >
                    ← Prev
                  </button>
                  <button
                    disabled={sosPage === totalSosPages || totalSosPages === 0 || loading}
                    onClick={() => setSosPage(p => Math.min(p + 1, totalSosPages))}
                    className="rounded px-3 py-1 text-xs text-white disabled:opacity-50"
                    style={{ backgroundColor: '#E23B3B' }}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Incident Detail */}
          {selected && (
            <div className="w-80 flex-shrink-0">
              <Card extra="!p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-navy-700 dark:text-white">Incident · {selected.id}</h3>
                  <span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: stateColor(selected.state) }}>{selected.state}</span>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  {[
                    { k: 'User', v: `${selected.user} (${selected.userId})` },
                    { k: 'Trip', v: selected.trip },
                    { k: 'Driver', v: selected.driver },
                    { k: 'Vehicle', v: selected.vehicle },
                    { k: 'Location', v: selected.location },
                    { k: 'Trusted Contact', v: selected.trusted },
                    { k: 'Handler', v: selected.handler || 'Unassigned' },
                  ].map(({ k, v }) => (
                    <div key={k} className="flex flex-col border-b border-gray-50 pb-1.5">
                      <span className="text-xs text-gray-400">{k}</span>
                      <span className="font-semibold text-navy-700 dark:text-white text-sm break-all">{v}</span>
                    </div>
                  ))}
                </div>

                <div className="mb-4">
                  <label className="text-xs text-gray-500 block mb-1">Incident Notes</label>
                  <textarea
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Add incident notes..."
                    className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none resize-none h-20 bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Update State</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleUpdateState('Acknowledged')}
                      className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                      style={{ backgroundColor: '#E7A115' }}
                    >
                      Acknowledge
                    </button>
                    <button
                      onClick={() => handleUpdateState('In-progress')}
                      className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                      style={{ backgroundColor: '#2E86DE' }}
                    >
                      In-Progress
                    </button>
                    <button
                      onClick={() => handleUpdateState('Resolved')}
                      className="col-span-2 rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                      style={{ backgroundColor: '#1AC96D' }}
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Live Trips' && (
        <div>
          <div className="mb-4 rounded-xl p-3 bg-blue-50 border border-blue-200">
            <p className="text-xs text-blue-600 font-semibold">⚠️ Location access is audited. Access only when necessary for safety purposes.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {loading ? (
              <div className="col-span-2 text-center py-8 text-gray-400">Loading active trips...</div>
            ) : liveTrips.length === 0 ? (
              <div className="col-span-2 text-center py-8 text-gray-400">No live active trips at this moment.</div>
            ) : (
              liveTrips.map((t) => {
                const bookedSeats = t.seats_total - t.available_seats;
                const progressPercentage = 45; // simulated/mocked progress for aesthetic UI representation
                const etaStr = '1h 35m'; // simulated ETA
                return (
                  <Card key={t.id} extra="!p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-navy-700 dark:text-white">{t.origin_label} → {t.destination_label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">rd_{t.id} · {t.driver_name || 'Driver'}</p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <MdPeople className="h-4 w-4" />
                        <span>{bookedSeats} pax</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>ETA: {etaStr}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-gray-100">
                        <div className="h-2 rounded-full transition-all" style={{ width: `${progressPercentage}%`, backgroundColor: '#1AC96D' }} />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{progressPercentage}% complete</p>
                    </div>
                    <button className="mt-3 w-full rounded-xl py-2 text-xs font-bold text-white flex items-center justify-center gap-2" style={{ backgroundColor: '#2E86DE' }}>
                      <MdLocationOn className="h-4 w-4" /> View Live Track
                    </button>
                  </Card>
                );
              })
            )}
          </div>
          
          {/* Live Trips Pagination */}
          {totalLive > limit && (
            <div className="flex items-center justify-between px-4 py-3 mt-4 border border-gray-200 rounded-2xl bg-white">
              <p className="text-xs text-gray-400">Page {livePage} of {totalLivePages || 1}</p>
              <div className="flex gap-2">
                <button
                  disabled={livePage === 1 || loading}
                  onClick={() => setLivePage(p => Math.max(p - 1, 1))}
                  className="rounded px-3 py-1 text-xs text-gray-500 border border-gray-200 disabled:opacity-50"
                >
                  ← Prev
                </button>
                <button
                  disabled={livePage === totalLivePages || totalLivePages === 0 || loading}
                  onClick={() => setLivePage(p => Math.min(p + 1, totalLivePages))}
                  className="rounded px-3 py-1 text-xs text-white disabled:opacity-50"
                  style={{ backgroundColor: '#E23B3B' }}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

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
