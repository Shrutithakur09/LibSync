import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import useApi from '../../hooks/useApi';

const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const { data, loading, error } = useApi('/student/profile');
  const profile = data?.profile;
  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', enrollmentId: '' });
  const [passwordState, setPasswordState] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormState({ name: profile.name || '', email: profile.email || '', enrollmentId: profile.enrollmentId || '' });
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage('');
    try {
      await api.put('/student/profile', formState);
      setMessage('Profile updated successfully.');
      setEditMode(false);
      updateUser({ ...user, name: formState.name, email: formState.email });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setSaving(true);
    setMessage('');
    try {
      await api.put('/student/profile/password', passwordState);
      setMessage('Password changed successfully.');
      setPasswordMode(false);
      setPasswordState({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">Profile</h2>
          <p className="mt-2 text-slate-500">Manage your account and enrollment details.</p>
        </div>

        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading profile…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}
        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 shadow-soft">{message}</div>}

        {profile && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="h-24 w-24 rounded-full bg-primary/10 grid place-items-center text-4xl text-primary">{profile.name?.charAt(0)}</div>
                <div>
                  <p className="text-xl font-semibold text-slate-900">{profile.name}</p>
                  <p className="text-sm text-slate-500">{profile.email}</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-2 rounded-3xl bg-white p-6 shadow-soft">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Enrollment ID</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{profile.enrollmentId || 'N/A'}</p>
                </div>
                <div className="rounded-3xl border border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Joined Date</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{new Date(profile.joinedAt).toLocaleDateString()}</p>
                </div>
                <div className="rounded-3xl border border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Role</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{profile.role}</p>
                </div>
                <div className="rounded-3xl border border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Status</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{profile.status}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => setEditMode((prev) => !prev)} className="rounded-3xl bg-primary px-6 py-3 text-white">
                  {editMode ? 'Cancel Edit' : 'Edit Profile'}
                </button>
                <button onClick={() => setPasswordMode((prev) => !prev)} className="rounded-3xl border border-slate-200 px-6 py-3 text-slate-700">
                  {passwordMode ? 'Cancel Password' : 'Change Password'}
                </button>
              </div>

              {editMode && (
                <div className="mt-6 rounded-3xl bg-slate-50 p-6">
                  <h3 className="text-lg font-semibold text-slate-900">Edit Profile</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {[
                      { label: 'Name', name: 'name' },
                      { label: 'Email', name: 'email', type: 'email' },
                      { label: 'Enrollment ID', name: 'enrollmentId' },
                    ].map((field) => (
                      <label key={field.name} className="block">
                        <span className="text-sm text-slate-600">{field.label}</span>
                        <input
                          type={field.type || 'text'}
                          value={formState[field.name]}
                          onChange={(e) => setFormState((prev) => ({ ...prev, [field.name]: e.target.value }))}
                          className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="rounded-3xl bg-primary px-6 py-3 text-white disabled:opacity-70"
                    >
                      {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              )}

              {passwordMode && (
                <div className="mt-6 rounded-3xl bg-slate-50 p-6">
                  <h3 className="text-lg font-semibold text-slate-900">Change Password</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="text-sm text-slate-600">Current Password</span>
                      <input
                        type="password"
                        value={passwordState.currentPassword}
                        onChange={(e) => setPasswordState((prev) => ({ ...prev, currentPassword: e.target.value }))}
                        className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="text-sm text-slate-600">New Password</span>
                      <input
                        type="password"
                        value={passwordState.newPassword}
                        onChange={(e) => setPasswordState((prev) => ({ ...prev, newPassword: e.target.value }))}
                        className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
                      />
                    </label>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleChangePassword}
                      disabled={saving}
                      className="rounded-3xl bg-primary px-6 py-3 text-white disabled:opacity-70"
                    >
                      {saving ? 'Updating…' : 'Change Password'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default StudentProfile;
