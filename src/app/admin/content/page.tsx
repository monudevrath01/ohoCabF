'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { getContentDoc, updateContentDoc } from 'Api/Content/page';

const faqCategories = [
  { id: 'getting-started', label: 'Getting Started', articles: 8 },
  { id: 'booking', label: 'Bookings', articles: 12 },
];

const legalDocs = [
  { id: 'terms', name: 'Terms & Conditions', version: 'v2.3', updated: '1 Jun 2024', published: true },
  { id: 'privacy', name: 'Privacy Policy', version: 'v2.1', updated: '15 May 2024', published: true },
  { id: 'disclaimer', name: 'Parcel Disclaimer', version: 'v1.2', updated: '10 Apr 2024', published: true },
];

export default function ContentPage() {
  const [activeSection, setActiveSection] = useState('FAQ');
  const [selectedDoc, setSelectedDoc] = useState<any>(legalDocs[0]);
  const [editorContent, setEditorContent] = useState('');
  const [docVersion, setDocVersion] = useState('v1.0');
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);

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

  const loadContent = async (docId: string) => {
    setLoading(true);
    try {
      const res = await getContentDoc(docId);
      if (res) {
        setEditorContent(res.body || '');
        setDocVersion(res.version || 'v1.0');
      }
    } catch (err) {
      console.warn('Error loading content doc, using fallback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDoc) {
      loadContent(selectedDoc.id);
    }
  }, [selectedDoc]);

  const handlePublish = async () => {
    if (!selectedDoc) return;
    setPublishing(true);
    try {
      const res = await updateContentDoc({
        type: selectedDoc.id,
        body: editorContent,
        publish: true,
      });
      if (res) {
        setDocVersion(res.version);
        showToast(`Published ${selectedDoc.name} version ${res.version}`, 'success');
      }
    } catch (err: any) {
      console.error('Error publishing content doc:', err);
      showToast('Failed to publish content doc', 'error');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="pt-2">
      <div className="flex gap-2 mb-5">
        {['FAQ', 'Legal Docs'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSection(tab)}
            className="rounded-xl px-4 py-2 text-sm font-semibold transition-all"
            style={{
              backgroundColor: activeSection === tab ? '#1AC96D' : '#f0f0f0',
              color: activeSection === tab ? 'white' : '#555',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeSection === 'FAQ' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div>
            <Card extra="!p-0 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-sm text-navy-700 dark:text-white">FAQ Categories</h3>
                <button className="rounded-lg px-3 py-1 text-xs font-semibold text-white" style={{ backgroundColor: '#1AC96D' }}>
                  + New
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {faqCategories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between px-4 py-3 hover:bg-green-50 cursor-pointer transition-colors">
                    <div>
                      <p className="text-sm font-semibold text-navy-700 dark:text-white">{cat.label}</p>
                      <p className="text-xs text-gray-400">{cat.articles} articles</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="text-xs text-gray-400 hover:text-green-500">Edit</button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <Card extra="!p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-navy-700 dark:text-white">Article Editor</h3>
                <div className="flex gap-2">
                  <button
                    disabled={publishing}
                    onClick={handlePublish}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                    style={{ backgroundColor: '#1AC96D' }}
                  >
                    {publishing ? 'Publishing...' : 'Publish'}
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <input
                  placeholder="Article title"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold outline-none focus:border-green-400 bg-white"
                  defaultValue="How do I book a seat on a shared ride?"
                />
                <select className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400 bg-white">
                  <option>Category: Getting Started</option>
                  {faqCategories.map((c) => (
                    <option key={c.id}>Category: {c.label}</option>
                  ))}
                </select>
                <textarea
                  value={editorContent}
                  onChange={(e) => setEditorContent(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400 resize-none h-48 bg-white"
                />
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeSection === 'Legal Docs' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div>
            <Card extra="!p-0 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="font-bold text-sm text-navy-700 dark:text-white">Documents</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {legalDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-colors hover:bg-green-50 ${
                      selectedDoc?.id === doc.id ? 'bg-green-50' : ''
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy-700 dark:text-white">{doc.name}</p>
                      <p className="text-xs text-gray-400">{doc.id === selectedDoc?.id ? docVersion : doc.version} · {doc.updated}</p>
                    </div>
                    <span className="rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: '#1AC96D' }}>
                      Live
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="xl:col-span-2">
            {selectedDoc && (
              <Card extra="!p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-navy-700 dark:text-white">{selectedDoc.name}</h3>
                    <p className="text-xs text-gray-400">Current Version: {docVersion}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={publishing || loading}
                      onClick={handlePublish}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                      style={{ backgroundColor: '#1AC96D' }}
                    >
                      {publishing ? 'Publishing...' : 'Publish Version'}
                    </button>
                  </div>
                </div>
                <textarea
                  value={editorContent}
                  onChange={(e) => setEditorContent(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400 resize-none h-72 leading-relaxed bg-white"
                />
                <p className="text-xs text-gray-400 mt-2">
                  Publishing creates a new version. Previous versions remain stored in the database.
                </p>
              </Card>
            )}
          </div>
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
