import { useState } from 'react';
import { AdminLayout } from './AdminLayout';
import { Bell, Shield, CheckCircle2 } from 'lucide-react';

export function AdminSettings() {
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [autoAssign, setAutoAssign] = useState(true);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure admin panel preferences and notification settings.</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {saved && (
          <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-lg border border-green-200">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm">Settings saved successfully.</span>
          </div>
        )}

        {/* Notification settings */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-accent" /> Notification Settings
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Email Notifications', desc: 'Receive email alerts for new critical complaints', value: emailNotifs, setter: setEmailNotifs },
              { label: 'SMS Notifications', desc: 'Get SMS for complaint status changes', value: smsNotifs, setter: setSmsNotifs },
              { label: 'Auto-assign Complaints', desc: 'Automatically assign complaints to relevant departments', value: autoAssign, setter: setAutoAssign },
            ].map((item, i) => (
              <div key={i} className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
                <button
                  onClick={() => item.setter(!item.value)}
                  className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ml-4 ${item.value ? 'bg-accent' : 'bg-border'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${item.value ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Admin profile */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-accent" /> Admin Profile
          </h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Admin Name</label>
              <input
                defaultValue="City Administrator"
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Email</label>
              <input
                defaultValue="admin@civicnetra.gov.in"
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Department</label>
              <input
                defaultValue="Urban Development Authority"
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity text-sm"
        >
          Save Settings
        </button>
      </div>
    </AdminLayout>
  );
}
