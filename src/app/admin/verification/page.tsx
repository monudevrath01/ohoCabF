'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Card from 'components/card';
import {
  getVerificationQueue,
  getVerificationCase,
  approveVerification,
  rejectVerification,
  blockUserPublishing,
} from 'Api/Verification/Pages';

const StatusPill = ({ label, color }: { label: string; color: string }) => (
  <span
    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
    style={{ backgroundColor: color }}
  >
    {label}
  </span>
);

const getStatusColor = (status: string) => {
  const s = (status || '').toLowerCase();
  if (s.includes('auto-verified') || s === 'approved') return '#1AC96D';
  if (s.includes('manual_review') || s.includes('review')) return '#E7A115';
  if (s.includes('rejected') || s.includes('auto-rejected')) return '#E23B3B';
  if (s.includes('blocked')) return '#6b7280';
  return '#9ca3af';
};

const tabs = ['Needs Review', 'Auto-Verified', 'Auto-Rejected', 'Blocked', 'All'];

const tabToStatusMap: Record<string, string> = {
  'Needs Review': 'manual_review',
  'Auto-Verified': 'auto_verified',
  'Auto-Rejected': 'auto_rejected',
  Blocked: 'blocked',
  All: 'all',
};

export default function VerificationPage() {
  const [activeTab, setActiveTab] = useState('Needs Review');
  const [cases, setCases] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [caseDetail, setCaseDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [selectedReason, setSelectedReason] = useState('Name mismatch');
  const [noteText, setNoteText] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch Verification Queue from Database API
  const fetchQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getVerificationQueue('all');
      if (res && Array.isArray(res.data)) {
        setCases(res.data);
      } else if (Array.isArray(res)) {
        setCases(res);
      } else {
        setCases([]);
      }
    } catch (err) {
      console.error('Error fetching verification queue:', err);
      setCases([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  // Fetch single case detail when selected
  const handleSelectCase = async (item: any) => {
    setSelectedUser(item);
    setCaseDetail(null);
    setDetailLoading(true);
    try {
      const caseId = item.caseId || item.id;
      const res = await getVerificationCase(caseId);
      setCaseDetail(res || item);
    } catch (err) {
      console.warn('Could not fetch single case detail, using item:', err);
      setCaseDetail(item);
    } finally {
      setDetailLoading(false);
    }
  };

  // 1. Approve
  const handleApprove = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    setMessage(null);
    try {
      const caseId = selectedUser.caseId || selectedUser.id;
      await approveVerification(caseId, selectedReason);
      setMessage({ type: 'success', text: `Case ${caseId} approved successfully!` });
      setSelectedUser(null);
      fetchQueue();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Failed to approve verification case' });
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Reject
  const handleReject = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    setMessage(null);
    try {
      const caseId = selectedUser.caseId || selectedUser.id;
      await rejectVerification(caseId, selectedReason, noteText);
      setMessage({ type: 'success', text: `Case ${caseId} rejected successfully!` });
      setSelectedUser(null);
      fetchQueue();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Failed to reject verification case' });
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Block Publishing
  const handleBlockPublishing = async () => {
    if (!selectedUser) return;
    const userId = selectedUser.userId || selectedUser.id;
    setActionLoading(true);
    setMessage(null);
    try {
      await blockUserPublishing(userId, selectedReason);
      setMessage({ type: 'success', text: `User ${userId} publishing blocked!` });
      setSelectedUser(null);
      fetchQueue();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.message || 'Failed to block user publishing' });
    } finally {
      setActionLoading(false);
    }
  };

  const counts = {
    'Needs Review': cases.filter((u) => ['manual_review', 'submitted', 'manual', 'unverified'].includes((u.status || '').toLowerCase())).length,
    'Auto-Verified': cases.filter((u) => (u.status || '').toLowerCase() === 'verified').length,
    'Auto-Rejected': cases.filter((u) => (u.status || '').toLowerCase() === 'rejected').length,
    Blocked: cases.filter((u) => (u.status || '').toLowerCase() === 'blocked' || u.publishingBlocked).length,
    All: cases.length,
  };

  const getFilteredCases = () => {
    switch (activeTab) {
      case 'Needs Review':
        return cases.filter((u) => ['manual_review', 'submitted', 'manual', 'unverified'].includes((u.status || '').toLowerCase()));
      case 'Auto-Verified':
        return cases.filter((u) => (u.status || '').toLowerCase() === 'verified');
      case 'Auto-Rejected':
        return cases.filter((u) => (u.status || '').toLowerCase() === 'rejected');
      case 'Blocked':
        return cases.filter((u) => (u.status || '').toLowerCase() === 'blocked' || u.publishingBlocked);
      case 'All':
      default:
        return cases;
    }
  };
  const filteredCases = getFilteredCases();

  return (
    <div className="pt-2">
      {/* Alert Banner */}
      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm font-medium ${
            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 mb-5 sm:grid-cols-4">
        {[
          { label: 'Manual Review', value: counts['Needs Review'], color: '#E7A115' },
          { label: 'Auto-Verified', value: counts['Auto-Verified'], color: '#1AC96D' },
          { label: 'Auto-Rejected', value: counts['Auto-Rejected'], color: '#E23B3B' },
          { label: 'Total Queue', value: counts['All'], color: '#6b7280' },
        ].map((s) => (
          <Card key={s.label} extra="!p-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>
              {s.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-1 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSelectedUser(null);
              setCurrentPage(1);
            }}
            className="px-4 py-2 text-sm font-semibold transition-all border-b-2 -mb-px"
            style={{
              borderColor: activeTab === tab ? '#1AC96D' : 'transparent',
              color: activeTab === tab ? '#1AC96D' : '#6b7280',
            }}
          >
            {tab}
            <span
              className="ml-1.5 rounded-full px-1.5 py-0.5 text-xs"
              style={{
                backgroundColor: activeTab === tab ? '#dcfce7' : '#f3f4f6',
                color: activeTab === tab ? '#15803d' : '#6b7280',
              }}
            >
              {counts[tab as keyof typeof counts]}
            </span>
          </button>
        ))}
      </div>

      <div className="flex gap-5">
        {/* Main Table */}
        <div className={selectedUser ? 'flex-1' : 'w-full'}>
          <Card extra="!p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f8faf9' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      User
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Submitted
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      AI Result
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Confidence
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Docs
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Rejections
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        Loading Verification Queue...
                      </td>
                    </tr>
                  ) : filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        No verification cases in queue.
                      </td>
                    </tr>
                  ) : (
                    filteredCases.slice((currentPage - 1) * 10, currentPage * 10).map((u, i) => {
                      const name = u.name || u.userName || u.user?.name || `User #${u.id || u.caseId}`;
                      const confidence = u.confidence ?? u.score ?? 0.7;
                      const docs = Array.isArray(u.docs) ? u.docs : ['DL', 'Aadhaar'];
                      const rejections = u.rejections ?? u.rejectionCount ?? 0;
                      const status = u.status || u.aiStatus || 'Manual Review';
 
                      return (
                        <tr
                          key={u.id || u.caseId || i}
                          className={`border-t border-gray-50 hover:bg-green-50 cursor-pointer transition-colors ${
                            selectedUser?.id === u.id || selectedUser?.caseId === u.caseId ? 'bg-green-50' : ''
                          }`}
                          onClick={() => handleSelectCase(u)}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div
                                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                                style={{ backgroundColor: '#1AC96D' }}
                              >
                                {name
                                  .split(' ')
                                  .map((n: string) => n[0])
                                  .join('')
                                  .slice(0, 2)}
                              </div>
                              <div>
                                <p className="font-semibold text-navy-700 dark:text-white">{name}</p>
                                <p className="text-xs text-gray-400">{u.id || u.caseId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-500">{u.submitted || u.createdAt || 'Recent'}</td>
                          <td className="px-4 py-3">
                            <StatusPill label={status} color={getStatusColor(status)} />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 rounded-full bg-gray-100">
                                <div
                                  className="h-1.5 rounded-full"
                                  style={{
                                    width: `${Math.min(100, Math.round(confidence * 100))}%`,
                                    backgroundColor:
                                      confidence > 0.8 ? '#1AC96D' : confidence > 0.6 ? '#E7A115' : '#E23B3B',
                                  }}
                                  />
                              </div>
                              <span className="text-xs text-gray-500">{Math.round(confidence * 100)}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1 flex-wrap">
                              {docs.map((d: string) => (
                                <span key={d} className="rounded-md bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                                  {d}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span
                              className={`font-semibold ${
                                rejections >= 3 ? 'text-red-500' : rejections > 0 ? 'text-yellow-500' : 'text-gray-500'
                              }`}
                            >
                              {rejections}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <StatusPill label={status} color={getStatusColor(status)} />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectCase(u);
                              }}
                              className="rounded-lg px-2 py-1 text-xs font-semibold text-white"
                              style={{ backgroundColor: '#1AC96D' }}
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination Controls */}
            {filteredCases.length > 10 && (
              <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 bg-white">
                <div className="flex flex-1 justify-between sm:hidden">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredCases.length / 10)))}
                    disabled={currentPage === Math.ceil(filteredCases.length / 10)}
                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-gray-700">
                      Showing <span className="font-semibold">{(currentPage - 1) * 10 + 1}</span> to{" "}
                      <span className="font-semibold">{Math.min(currentPage * 10, filteredCases.length)}</span> of{" "}
                      <span className="font-semibold">{filteredCases.length}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center rounded-l-md px-2 py-1 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
                      >
                        &larr;
                      </button>
                      {Array.from({ length: Math.ceil(filteredCases.length / 10) }, (_, idx) => idx + 1)
                        .filter(p => Math.abs(p - currentPage) <= 2 || p === 1 || p === Math.ceil(filteredCases.length / 10))
                        .map((page, idx, arr) => {
                          const elements = [];
                          if (idx > 0 && page - arr[idx - 1] > 1) {
                            elements.push(
                              <span key={`dots-${page}`} className="relative inline-flex items-center px-3 py-1 text-xs text-gray-500">
                                ...
                              </span>
                            );
                          }
                          elements.push(
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`relative inline-flex items-center px-3 py-1 text-xs font-semibold focus:z-20 ${
                                currentPage === page
                                  ? "z-10 bg-[#1AC96D] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1AC96D]"
                                  : "text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                              }`}
                            >
                              {page}
                            </button>
                          );
                          return elements;
                        })}
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredCases.length / 10)))}
                        disabled={currentPage === Math.ceil(filteredCases.length / 10)}
                        className="relative inline-flex items-center rounded-r-md px-2 py-1 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
                      >
                        &rarr;
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Review Drawer */}
        {selectedUser && (
          <div className="w-80 flex-shrink-0">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">Review Case</h3>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-600 text-lg"
                >
                  ×
                </button>
              </div>

              {detailLoading ? (
                <p className="text-xs text-gray-400 py-4 text-center">Loading case details...</p>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full text-white font-bold"
                      style={{ backgroundColor: '#1AC96D' }}
                    >
                      {(caseDetail?.name || selectedUser.name || 'U')
                        .split(' ')
                        .map((n: string) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-navy-700 dark:text-white">
                        {caseDetail?.name || selectedUser.name}
                      </p>
                      <p className="text-xs text-gray-400">{caseDetail?.caseId || selectedUser.id || selectedUser.caseId}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">AI Confidence</span>
                      <span className="font-semibold">
                        {Math.round((caseDetail?.confidence ?? selectedUser.confidence ?? 0.7) * 100)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Rejections</span>
                      <span className="font-semibold text-red-500">
                        {caseDetail?.rejections ?? selectedUser.rejections ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Documents</span>
                      <span className="font-semibold">
                        {Array.isArray(caseDetail?.docs || selectedUser.docs)
                          ? (caseDetail?.docs || selectedUser.docs).join(', ')
                          : 'DL, Aadhaar'}
                      </span>
                    </div>
                  </div>

                  {/* Document Photos Section for Admin Review */}
                  <div className="mb-4 space-y-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Uploaded Document Photos</p>
                    {caseDetail?.documents && caseDetail.documents.length > 0 ? (
                      caseDetail.documents.map((doc: any, i: number) => (
                        <div key={i} className="rounded-xl border border-gray-100 p-2.5 bg-gray-50">
                          <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-navy-700 dark:text-white">
                            <span>{doc.type ? String(doc.type).toUpperCase() : 'DOCUMENT'} ({doc.documentNumber || 'N/A'})</span>
                            <span className="text-xs text-gray-400 font-normal">{doc.status || 'submitted'}</span>
                          </div>
                          {doc.imageUrl ? (
                            <a href={doc.imageUrl} target="_blank" rel="noopener noreferrer" className="block relative group">
                              <img
                                src={doc.imageUrl}
                                alt={doc.type || 'Document Photo'}
                                className="w-full h-32 object-cover rounded-lg border border-gray-200 shadow-sm transition-transform group-hover:scale-[1.01]"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center text-white text-xs font-bold">
                                🔍 Click to open full photo
                              </div>
                            </a>
                          ) : (
                            <div className="w-full h-24 rounded-lg bg-gray-200 flex flex-col items-center justify-center text-gray-500 text-xs gap-1 border border-dashed border-gray-300">
                              <span>📄 Document Submitted</span>
                              <span className="text-[10px] text-gray-400">ID: {doc.id || 'N/A'}</span>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-dashed border-gray-200 p-3 bg-gray-50 text-center">
                        <p className="text-xs font-medium text-gray-500">📄 Driver Identification Proof (DL / Aadhaar / RC)</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">Submitted KYC Document Photo Preview</p>
                      </div>
                    )}
                  </div>

                  <div className="mb-4 rounded-xl p-3" style={{ backgroundColor: '#fffbeb' }}>
                    <p className="text-xs font-semibold text-yellow-700">AI Reason / Note</p>
                    <p className="text-xs text-yellow-600 mt-1">
                      {caseDetail?.aiReason || caseDetail?.note || 'Partial match — review required before approval'}
                    </p>
                  </div>

                  <div className="mb-3">
                    <label className="text-xs text-gray-500 block mb-1">Reason Code (required for action)</label>
                    <select
                      value={selectedReason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
                    >
                      <option value="NAME_MISMATCH">Name mismatch</option>
                      <option value="UNREADABLE_DOC">Document unreadable</option>
                      <option value="EXPIRED_DOC">Expired document</option>
                      <option value="WRONG_DOC">Wrong document</option>
                      <option value="TAMPERED_DOC">Suspected tampering</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="text-xs text-gray-500 block mb-1">Optional Note</label>
                    <textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add note for user/rejection..."
                      rows={2}
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs outline-none focus:border-green-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ backgroundColor: '#1AC96D' }}
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ backgroundColor: '#E23B3B' }}
                    >
                      ✗ Reject
                    </button>
                    <button
                      onClick={handleBlockPublishing}
                      disabled={actionLoading}
                      className="col-span-2 rounded-xl py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ backgroundColor: '#6b7280' }}
                    >
                      Block Publishing
                    </button>
                  </div>
                </>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
