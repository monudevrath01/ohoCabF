'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { searchUsers, getUserProfile, suspendUser, forceReVerifyUser } from 'Api/Users/pages';
import { blockUserPublishing } from 'Api/Verification/Pages';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: color }}>
    {label}
  </span>
);

const verColor = (v: string) => {
  const norm = (v || '').toLowerCase();
  if (norm === 'verified') return '#1AC96D';
  if (norm === 'submitted' || norm === 'manual_review' || norm === 'pending') return '#E7A115';
  if (norm === 'rejected') return '#E23B3B';
  if (norm === 'blocked') return '#A855F7'; // purple for blocked
  return '#6b7280';
};

const getVerLabel = (v: string) => {
  const norm = (v || '').toLowerCase();
  if (norm === 'verified') return 'Verified';
  if (norm === 'submitted' || norm === 'manual_review') return 'Pending';
  if (norm === 'rejected') return 'Rejected';
  if (norm === 'blocked') return 'Blocked';
  return 'Unverified';
};

const statusColor = (s: string) => {
  const norm = (s || '').toLowerCase();
  if (norm === 'active') return '#1AC96D';
  if (norm === 'suspended') return '#E7A115';
  return '#E23B3B';
};

const getStatusLabel = (s: string) => {
  const norm = (s || '').toLowerCase();
  if (norm === 'active') return 'Active';
  if (norm === 'suspended') return 'Suspended';
  return s || 'N/A';
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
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
  const [filter, setFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState('Overview');
  const [actionReason, setActionReason] = useState('');
  const [userNotes, setUserNotes] = useState<Record<string, string>>({});
  
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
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
    setPage(1);
  }, [debouncedSearch, filter]);

  // Fetch users from backend
  const fetchData = async () => {
    setLoading(true);
    try {
      let status: string | undefined = undefined;
      let verification: string | undefined = undefined;

      if (filter === 'Active') status = 'active';
      else if (filter === 'Suspended') status = 'suspended';
      else if (filter === 'Blocked') verification = 'blocked';
      else if (filter === 'Verified') verification = 'verified';
      else if (filter === 'Pending') verification = 'submitted';

      const response = await searchUsers({
        q: debouncedSearch || undefined,
        status,
        verification,
        page,
        limit
      });

      if (response && response.data) {
        setUsers(response.data);
        setTotal(response.total || 0);
      }
    } catch (err) {
      console.error("Error searching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, filter, debouncedSearch]);

  const handleSelectUser = async (u: any) => {
    setSelectedUser(u);
    setLoadingProfile(true);
    setActiveTab('Overview');
    setActionReason('');
    try {
      const fullProfile = await getUserProfile(u.id);
      setSelectedUser(fullProfile);
    } catch (err) {
      console.error("Error fetching user profile:", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleSuspendToggle = async () => {
    const userObj = selectedUser?.user || selectedUser;
    if (!userObj) return;
    const currentStatus = userObj.status || 'active';
    const action = currentStatus === 'suspended' ? 'unsuspend' : 'suspend';
    try {
      const res = await suspendUser({ id: userObj.id, action, reason: actionReason });
      const updatedStatus = res.status;

      setSelectedUser((prev: any) => {
        if (!prev) return null;
        if (prev.user) {
          return { ...prev, user: { ...prev.user, status: updatedStatus } };
        }
        return { ...prev, status: updatedStatus };
      });

      setUsers(prev => prev.map(u => u.id === userObj.id ? { ...u, status: updatedStatus } : u));
      setActionReason('');
      showToast(`User status successfully updated to ${updatedStatus}`);
    } catch (err: any) {
      showToast(`Failed to update user status: ${err?.response?.data?.message || err.message}`, 'error');
    }
  };

  const handleBlockPublishing = async () => {
    const userObj = selectedUser?.user || selectedUser;
    if (!userObj) return;
    try {
      await blockUserPublishing(userObj.id, actionReason);

      setSelectedUser((prev: any) => {
        if (!prev) return null;
        if (prev.user) {
          return {
            ...prev,
            user: { ...prev.user, publishing_blocked: true, verification_state: 'blocked' }
          };
        }
        return { ...prev, publishing_blocked: true, verification_state: 'blocked' };
      });

      setUsers(prev => prev.map(u => u.id === userObj.id ? { ...u, publishing_blocked: true, verification_state: 'blocked' } : u));
      setActionReason('');
      showToast(`User publishing successfully blocked`);
    } catch (err: any) {
      showToast(`Failed to block user publishing: ${err?.response?.data?.message || err.message}`, 'error');
    }
  };

  const handleForceReVerify = async () => {
    const userObj = selectedUser?.user || selectedUser;
    if (!userObj) return;
    try {
      const res = await forceReVerifyUser(userObj.id);
      const updatedState = res.verificationState;

      setSelectedUser((prev: any) => {
        if (!prev) return null;
        if (prev.user) {
          return {
            ...prev,
            user: { ...prev.user, verification_state: updatedState }
          };
        }
        return { ...prev, verification_state: updatedState };
      });

      setUsers(prev => prev.map(u => u.id === userObj.id ? { ...u, verification_state: updatedState } : u));
      showToast("User forced to re-verify documents successfully!");
    } catch (err: any) {
      showToast(`Failed to trigger re-verification: ${err?.response?.data?.message || err.message}`, 'error');
    }
  };

  const userObj = selectedUser ? (selectedUser.user || selectedUser) : null;

  return (
    <div className="pt-2">
      <div className="mb-4 flex justify-end">
        <button className="rounded-xl px-4 py-2 text-sm font-bold text-white" style={{ backgroundColor: '#2E86DE' }}>Export Selected</button>
      </div>

      {/* Filter Bar */}
      <Card extra="!p-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-green-400 flex-1"
            style={{ minWidth: 200 }}
          />
          <div className="flex gap-2 flex-wrap">
            {['All', 'Active', 'Suspended', 'Blocked', 'Verified', 'Pending'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{ backgroundColor: filter === f ? '#060D08' : '#f0f0f0', color: filter === f ? 'white' : '#555' }}>
                {f}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex gap-5">
        {/* Table */}
        <div className={selectedUser ? 'flex-1 min-w-0' : 'w-full'}>
          <Card extra="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faf9' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">User</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Verification</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Roles</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Rides</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Bookings</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Rating</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-400">Loading users...</td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-400">No users found.</td>
                    </tr>
                  ) : (
                    users.map((u, i) => (
                      <tr key={i} className={`border-t border-gray-50 hover:bg-green-50 cursor-pointer transition-colors ${userObj?.id === u.id ? 'bg-green-50' : ''}`}
                        onClick={() => handleSelectUser(u)}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: '#1AC96D' }}>
                              {u.name ? u.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'U'}
                            </div>
                            <div>
                              <p className="font-semibold text-navy-700 dark:text-white whitespace-nowrap">{u.name}</p>
                              <p className="text-xs text-gray-400">{u.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs text-gray-600">{u.phone}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </td>
                        <td className="px-4 py-3"><StatusPill label={getVerLabel(u.verification_state)} color={verColor(u.verification_state)} /></td>
                        <td className="px-4 py-3 text-xs text-gray-600">{u.trips_count > 0 ? 'Driver & Rider' : 'Rider'}</td>
                        <td className="px-4 py-3 text-right text-gray-700">{u.trips_count}</td>
                        <td className="px-4 py-3 text-right text-gray-400">—</td>
                        <td className="px-4 py-3 text-right">
                          {u.rating_avg > 0 ? <span className="font-semibold text-navy-700">⭐ {Number(u.rating_avg).toFixed(1)}</span> : <span className="text-gray-300">—</span>}
                        </td>
                        <td className="px-4 py-3"><StatusPill label={getStatusLabel(u.status)} color={statusColor(u.status)} /></td>
                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{formatDate(u.created_at)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">{total} users found</p>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage(p => Math.max(p - 1, 1))}
                  className={`rounded px-3 py-1 text-xs border border-gray-200 ${page <= 1 ? 'opacity-50 cursor-not-allowed text-gray-300' : 'text-gray-500 hover:bg-gray-50'}`}>
                  ← Prev
                </button>
                <span className="text-xs text-gray-600 flex items-center px-1">Page {page} of {Math.ceil(total / limit) || 1}</span>
                <button
                  disabled={page * limit >= total || loading}
                  onClick={() => setPage(p => p + 1)}
                  className={`rounded px-3 py-1 text-xs text-white ${page * limit >= total ? 'opacity-50 cursor-not-allowed' : ''}`}
                  style={{ backgroundColor: page * limit >= total ? '#9ca3af' : '#1AC96D' }}>
                  Next →
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* User Detail Drawer */}
        {selectedUser && userObj && (
          <div className="w-72 flex-shrink-0">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">User Profile</h3>
                <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
              </div>

              {loadingProfile && (
                <div className="text-xs text-blue-500 animate-pulse font-semibold mb-2">Loading full details...</div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full text-white font-bold text-lg" style={{ backgroundColor: '#1AC96D' }}>
                  {userObj.name ? userObj.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2) : 'U'}
                </div>
                <div>
                  <p className="font-bold text-navy-700 dark:text-white">{userObj.name}</p>
                  <p className="text-xs text-gray-400">{userObj.id} · {userObj.gender || 'N/A'}</p>
                  <StatusPill label={getStatusLabel(userObj.status)} color={statusColor(userObj.status)} />
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 mb-4 border-b border-gray-100">
                {['Overview', 'Rides', 'Bookings', 'Notes'].map(t => (
                  <button key={t} onClick={() => setActiveTab(t)}
                    className="px-3 py-1.5 text-xs font-semibold border-b-2 -mb-px transition-all"
                    style={{ borderColor: activeTab === t ? '#1AC96D' : 'transparent', color: activeTab === t ? '#1AC96D' : '#9ca3af' }}>
                    {t}
                  </button>
                ))}
              </div>

              {activeTab === 'Overview' && (
                <div className="space-y-2 text-sm">
                  {[
                    { k: 'Phone', v: userObj.phone },
                    { k: 'Email', v: userObj.email },
                    { k: 'Verification', v: getVerLabel(userObj.verification_state) },
                    { k: 'Roles', v: userObj.trips_count > 0 ? 'Driver & Rider' : 'Rider' },
                    { k: 'Rides Published', v: userObj.trips_count },
                    { k: 'Bookings Made', v: selectedUser.bookings ? selectedUser.bookings.length : '—' },
                    { k: 'Rating', v: userObj.rating_avg > 0 ? `⭐ ${Number(userObj.rating_avg).toFixed(1)}` : 'N/A' },
                    { k: 'Joined', v: formatDate(userObj.created_at) },
                  ].map(({ k, v }) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-400">{k}</span>
                      <span className="font-semibold text-navy-700 dark:text-white text-right whitespace-normal break-all max-w-[170px]">{v}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Rides' && (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {selectedUser.rides && selectedUser.rides.length > 0 ? (
                    selectedUser.rides.map((ride: any) => (
                      <div key={ride.id} className="rounded-lg border border-gray-100 p-2.5 hover:bg-gray-50 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span className="text-gray-700">ID: {ride.id}</span>
                          <span style={{ color: ride.status === 'completed' ? '#1AC96D' : '#E7A115' }}>{ride.status.toUpperCase()}</span>
                        </div>
                        <div className="flex justify-between mt-1 text-gray-500">
                          <span>Price: ₹{ride.full_price}</span>
                          <span>{formatDate(ride.created_at)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 py-4 text-center">No rides available for this user.</div>
                  )}
                </div>
              )}

              {activeTab === 'Bookings' && (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {selectedUser.bookings && selectedUser.bookings.length > 0 ? (
                    selectedUser.bookings.map((booking: any) => (
                      <div key={booking.id} className="rounded-lg border border-gray-100 p-2.5 hover:bg-gray-50 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span className="text-gray-700">ID: {booking.id}</span>
                          <span style={{ color: booking.status === 'confirmed' ? '#1AC96D' : booking.status === 'requested' ? '#E7A115' : '#E23B3B' }}>{booking.status.toUpperCase()}</span>
                        </div>
                        <div className="flex justify-between mt-1 text-gray-500">
                          <span>Agreed: ₹{booking.price_agreed}</span>
                          <span>{formatDate(booking.created_at)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 py-4 text-center">No bookings available for this user.</div>
                  )}
                </div>
              )}

              {activeTab === 'Notes' && (
                <textarea
                  placeholder="Add internal note..."
                  value={userNotes[userObj.id] || ''}
                  onChange={e => setUserNotes(prev => ({ ...prev, [userObj.id]: e.target.value }))}
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none resize-none h-24"
                />
              )}

              <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Moderation Actions</p>
                
                <input
                  type="text"
                  placeholder="Reason for suspension or blocking..."
                  value={actionReason}
                  onChange={e => setActionReason(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs outline-none focus:border-green-400 mb-2"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSuspendToggle}
                    className="rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#E7A115' }}>
                    {userObj.status === 'suspended' ? 'Unsuspend' : 'Suspend'}
                  </button>
                  <button
                    disabled={userObj.publishing_blocked || userObj.verification_state === 'blocked'}
                    onClick={handleBlockPublishing}
                    className={`rounded-xl py-2 text-xs font-bold text-white transition-opacity ${userObj.publishing_blocked || userObj.verification_state === 'blocked' ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
                    style={{ backgroundColor: '#E23B3B' }}>
                    {userObj.publishing_blocked || userObj.verification_state === 'blocked' ? 'Blocked' : 'Block'}
                  </button>
                  <button
                    onClick={handleForceReVerify}
                    className="rounded-xl py-2 text-xs font-bold text-white col-span-2 transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#1AC96D' }}>
                    Force Re-Verification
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
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
          }}>
          <span>{toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
