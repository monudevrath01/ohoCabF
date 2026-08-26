'use client';
import React, { useState } from 'react';
import Card from 'components/card';

const broadcasts = [
  { id: 'BC001', audience: 'All Users', channels: ['Push', 'Email'], title: 'Oho Cabs is now in Chandigarh! 🎉', body: 'We are excited to announce that Oho Cabs is now operational in Chandigarh...', audienceSize: 8420, sentAt: '15 Jul, 10:00', admin: 'Super Admin' },
  { id: 'BC002', audience: 'Active Drivers', channels: ['Push', 'SMS'], title: 'New safety guidelines for drivers', body: 'Please review the updated safety guidelines effective from 1 August...', audienceSize: 3841, sentAt: '12 Jul, 09:30', admin: 'Super Admin' },
];

const templates = [
  { name: 'Booking Confirmed', type: 'Transactional', channels: ['Push', 'SMS'], lastUsed: '20 Jul' },
  { name: 'Ride Starting Soon', type: 'Transactional', channels: ['Push'], lastUsed: '20 Jul' },
];

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState('Compose');
  const [audience, setAudience] = useState('All Users');
  const [channels, setChannels] = useState<string[]>(['Push']);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [schedule, setSchedule] = useState('now');

  const toggleChannel = (ch: string) => {
    setChannels(prev => prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]);
  };

  return (
    <div className="pt-2">

      <div className="flex gap-2 mb-5">
        {['Compose', 'Templates', 'History'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="rounded-xl px-4 py-2 text-sm font-semibold transition-all"
            style={{ backgroundColor: activeTab === tab ? '#1AC96D' : '#f0f0f0', color: activeTab === tab ? 'white' : '#555' }}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Compose' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <Card extra="!p-6">
              <h3 className="font-bold text-navy-700 dark:text-white mb-5">Compose Broadcast</h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-500 block mb-2">Send To</label>
                  <select
                    value={audience}
                    onChange={e => setAudience(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400"
                  >
                    <option>All Users</option>
                    <option>Active Drivers</option>
                    <option>City: Jaipur</option>
                    <option>City: Delhi</option>
                    <option>City: Chandigarh</option>
                    <option>Corridor: Jaipur→Delhi</option>
                    <option>Custom Filter</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-500 block mb-2">Channels</label>
                  <div className="flex gap-3">
                    {['Push', 'SMS', 'Email'].map(ch => (
                      <label key={ch} className="flex items-center gap-2 cursor-pointer rounded-xl px-4 py-2 border transition-all"
                        style={{ borderColor: channels.includes(ch) ? '#1AC96D' : '#e5e7eb', backgroundColor: channels.includes(ch) ? '#f0fdf4' : 'white' }}>
                        <input type="checkbox" checked={channels.includes(ch)} onChange={() => toggleChannel(ch)} className="rounded" />
                        <span className="text-sm font-semibold">{ch}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-500 block mb-2">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Notification title (required for Push/Email)"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-500 block mb-2">Message</label>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-400 resize-none h-32"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{message.length} characters</span>
                    <span>SMS limit: 160 · Push limit: 256</span>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-500 block mb-2">When</label>
                  <div className="flex gap-3">
                    {[{ label: 'Send Now', value: 'now' }, { label: 'Schedule Later', value: 'later' }].map(o => (
                      <label key={o.value} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" value={o.value} checked={schedule === o.value} onChange={() => setSchedule(o.value)} />
                        <span className="text-sm">{o.label}</span>
                      </label>
                    ))}
                  </div>
                  {schedule === 'later' && (
                    <input type="datetime-local" className="mt-2 rounded-xl border border-gray-200 px-4 py-2 text-sm outline-none focus:border-green-400" />
                  )}
                </div>

                <button
                  className="w-full rounded-xl py-3 text-sm font-bold text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: '#1AC96D' }}
                >
                  Review & Send →
                </button>
              </div>
            </Card>
          </div>

          {/* Preview */}
          <div>
            <Card extra="!p-5">
              <h4 className="font-semibold text-navy-700 dark:text-white mb-3 text-sm">Preview</h4>
              <div className="rounded-2xl p-4 mb-3" style={{ backgroundColor: '#060D08', minHeight: 120 }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-6 w-6 rounded-full" style={{ backgroundColor: '#1AC96D' }} />
                  <span className="text-xs text-gray-300 font-semibold">Oho Cabs</span>
                </div>
                <p className="text-white text-sm font-bold mb-1">{title || 'Notification Title'}</p>
                <p className="text-gray-400 text-xs leading-relaxed">{message || 'Your message will appear here...'}</p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Audience</span>
                  <span className="font-semibold text-navy-700 dark:text-white">{audience}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Est. reach</span>
                  <span className="font-semibold" style={{ color: '#1AC96D' }}>~8,420</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Channels</span>
                  <span className="font-semibold">{channels.join(' + ')}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'Templates' && (
        <Card extra="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faf9' }}>
                  {['Template Name', 'Type', 'Channels', 'Last Used', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {templates.map((t, i) => (
                  <tr key={i} className="border-t border-gray-50 hover:bg-green-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-navy-700 dark:text-white">{t.name}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${t.type === 'Transactional' ? 'bg-blue-100 text-blue-600' : t.type === 'Safety' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>{t.type}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{t.channels.join(', ')}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{t.lastUsed}</td>
                    <td className="px-4 py-3">
                      <button className="rounded-lg px-3 py-1 text-xs font-semibold border" style={{ borderColor: '#1AC96D', color: '#1AC96D' }}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'History' && (
        <Card extra="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#f8faf9' }}>
                  {['ID', 'Title', 'Audience', 'Channels', 'Reach', 'Sent At', 'By'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {broadcasts.map((b, i) => (
                  <tr key={i} className="border-t border-gray-50 hover:bg-green-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.id}</td>
                    <td className="px-4 py-3 font-semibold text-navy-700 dark:text-white">{b.title}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{b.audience}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{b.channels.join(', ')}</td>
                    <td className="px-4 py-3 font-semibold" style={{ color: '#1AC96D' }}>{b.audienceSize.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{b.sentAt}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{b.admin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
