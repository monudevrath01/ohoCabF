'use client';
import React, { useState, useEffect } from 'react';
import Card from 'components/card';
import { getConfig, updateConfig } from 'Api/Settings/page';
import { adminChangePassword } from 'Api/Sign/page';

const settingGroups = [
  {
    id: 'verification',
    label: 'Verification (AI)',
    color: '#E7A115',
    settings: [
      { key: 'auto_verify_confidence', label: 'Auto-verify confidence threshold ≥', type: 'number', value: '0.85', unit: '(0–1)', desc: 'AI confidence above this → auto-verified badge granted' },
      { key: 'auto_reject_confidence', label: 'Auto-reject confidence threshold ≤', type: 'number', value: '0.40', unit: '(0–1)', desc: 'AI confidence below this → auto-rejected, re-upload required' },
      { key: 'fuzzy_tolerance', label: 'Fuzzy-match tolerance', type: 'number', value: '0.72', unit: '(0–1)', desc: 'Tolerance for name transliteration and order differences' },
    ],
  },
  {
    id: 'blocking',
    label: 'Blocking Rules',
    color: '#E23B3B',
    settings: [
      { key: 'rejection_count_threshold', label: 'Rejection count → Block publishing', type: 'number', value: '3', unit: 'rejections', desc: 'After this many rejections, publishing is disabled for the driver' },
    ],
  },
  {
    id: 'security',
    label: 'Security',
    color: '#2E86DE',
    settings: [
      { key: 'otp_attempts', label: 'OTP max attempts', type: 'number', value: '5', unit: 'attempts', desc: 'Account locks after this many failed OTP attempts' },
      { key: 'otp_expiry', label: 'OTP expiry', type: 'number', value: '300', unit: 'seconds', desc: 'Time before OTP becomes invalid' },
      { key: 'session_timeout', label: 'Admin session timeout', type: 'number', value: '1800', unit: 'seconds (30 min)', desc: 'Idle session auto-logout time' },
      { key: 'enforce_2fa', label: 'Enforce 2FA for admin login', type: 'toggle', value: 'true', unit: '', desc: 'All admin logins require TOTP/OTP verification' },
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy',
    color: '#6b7280',
    settings: [
      { key: 'location_retention', label: 'Location trail retention', type: 'number', value: '72', unit: 'hours', desc: 'Trip location data is deleted after this window' },
    ],
  },
  {
    id: 'pricing',
    label: 'Pricing & Fare Guidance',
    color: '#1AC96D',
    settings: [
      { key: 'distance_coeff', label: 'Distance coefficient', type: 'number', value: '0.85', unit: '₹/km', desc: 'Base fare component per km for suggested pricing' },
      { key: 'monthly_fare_limit', label: 'Monthly Commute Fare Cap', type: 'number', value: '5000', unit: '₹/month', desc: 'Maximum suggested price limit for monthly recurring commute rides' },
      { key: 'base_fare_km', label: 'Base Fare per KM', type: 'number', value: '8.00', unit: '₹/km', desc: 'Base pricing rate per kilometer across all ride types' },
      { key: 'fuel_factor', label: 'Fuel factor', type: 'number', value: '1.15', unit: 'multiplier', desc: 'Applied on top of distance for current fuel prices' },
      { key: 'toll_factor', label: 'Toll factor', type: 'number', value: '1.08', unit: 'multiplier', desc: 'Estimated toll surcharge multiplier on highway routes' },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    color: '#13A557',
    settings: [
      { key: 'pooling_enabled', label: 'Pooling service', type: 'toggle', value: 'true', unit: '', desc: 'Enable shared-seat ride pooling on the platform' },
      { key: 'pickup_drop_enabled', label: 'Pickup & Drop service', type: 'toggle', value: 'true', unit: '', desc: 'Enable dedicated pickup-and-drop service type' },
      { key: 'parcel_enabled', label: 'Parcel service', type: 'toggle', value: 'true', unit: '', desc: 'Enable parcel booking as a distinct service type' },
      { key: 'parcel_weight_cap', label: 'Parcel max weight', type: 'number', value: '20', unit: 'kg', desc: 'Maximum weight allowed per parcel booking' },
    ],
  },
  {
    id: 'safety',
    label: 'Safety',
    color: '#E23B3B',
    settings: [
      { key: 'trusted_contact_max', label: 'Max trusted contacts per user', type: 'number', value: '5', unit: 'contacts', desc: 'Maximum number of trusted contacts a user can save' },
    ],
  },
];

export default function SettingsPage() {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(settingGroups.flatMap(g => g.settings.map(s => [s.key, s.value])))
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      showToast('Please fill in both current and new password', 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters long', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirm password do not match', 'error');
      return;
    }
    setChangingPassword(true);
    try {
      await adminChangePassword(oldPassword, newPassword);
      showToast('Admin password changed successfully', 'success');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to change password', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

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

  useEffect(() => {
    const fetchRemoteConfig = async () => {
      try {
        const data = await getConfig();
        if (data && typeof data === 'object') {
          setValues(prev => {
            const updated = { ...prev };
            Object.entries(data).forEach(([k, v]) => {
              updated[k] = typeof v === 'string' ? v : JSON.stringify(v);
            });
            return updated;
          });
        }
      } catch (err) {
        console.warn('Using default config fallback');
      }
    };
    fetchRemoteConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateConfig(values);
      showToast('Settings saved successfully', 'success');
    } catch (err: any) {
      console.error('Error saving settings:', err);
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-2">
      <div className="mb-4 flex justify-end">
        <button
          disabled={saving}
          onClick={handleSave}
          className="rounded-xl px-6 py-2.5 text-sm font-bold text-white transition-all disabled:opacity-50"
          style={{ backgroundColor: saving ? '#13A557' : '#1AC96D' }}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="rounded-xl p-4 mb-5" style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}>
        <p className="text-xs font-semibold text-yellow-700">⚠️ All configuration changes are logged to the audit trail with timestamp and previous values. Changes take effect immediately.</p>
      </div>

      <div className="space-y-5">
        {settingGroups.map((group) => (
          <Card key={group.id} extra="!p-0 overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100" style={{ backgroundColor: '#fafafa' }}>
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: group.color }} />
              <h2 className="font-bold text-base text-gray-800">{group.label}</h2>
            </div>
            <div className="space-y-4">
              {group.settings.map(setting => (
                <div key={setting.key} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="pr-4">
                    <label className="text-sm font-semibold text-gray-700 block">{setting.label}</label>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">{setting.desc}</p>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    {setting.type === 'toggle' ? (
                      <button
                        type="button"
                        onClick={() => setValues(prev => ({ ...prev, [setting.key]: prev[setting.key] === 'true' ? 'false' : 'true' }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          values[setting.key] === 'true' ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            values[setting.key] === 'true' ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <input
                          type={setting.type}
                          value={values[setting.key] ?? setting.value}
                          onChange={e => setValues(prev => ({ ...prev, [setting.key]: e.target.value }))}
                          className="w-24 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-right font-semibold outline-none focus:border-green-400 bg-white"
                        />
                        {setting.unit && <span className="text-xs text-gray-400 whitespace-nowrap">{setting.unit}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}

        {/* Change Admin Password Card */}
        <Card extra="p-5 shadow-sm hover:shadow-md transition-shadow lg:col-span-2">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-3 mb-4">
            <div className="h-3 w-3 rounded-full bg-blue-500" />
            <h2 className="font-bold text-base text-gray-800">🔐 Change Admin Password</h2>
          </div>
          <form onSubmit={handleChangePasswordSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Current Password</label>
              <input
                type="password"
                value={oldPassword}
                onChange={e => setOldPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm font-semibold outline-none focus:border-blue-500 bg-white"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm font-semibold outline-none focus:border-blue-500 bg-white"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Confirm New Password</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm font-semibold outline-none focus:border-blue-500 bg-white"
                  required
                />
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white transition-all bg-blue-600 hover:bg-blue-700 shadow-md active:scale-95 disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </form>
        </Card>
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
