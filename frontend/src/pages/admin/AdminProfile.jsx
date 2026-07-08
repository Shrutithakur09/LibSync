import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import useApi from '../../hooks/useApi';

const AdminProfile = () => {
  const { user, updateUser } = useAuth();
  const { data, loading, error } = useApi('/admin/profile');

  const profile = data?.profile;

  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
  });

  const [passwordState, setPasswordState] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const [message, setMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setFormState({
        name: profile.name || '',
        email: profile.email || '',
      });
    }
  }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      await api.put('/admin/profile', formState);

      updateUser({
        ...user,
        name: formState.name,
        email: formState.email,
      });

      setMessage('Profile updated successfully.');
      setEditMode(false);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    setSaving(true);
    setMessage('');

    try {
      await api.put('/admin/profile/password', passwordState);

      setMessage('Password changed successfully.');
      setPasswordMode(false);
      setPasswordState({
        currentPassword: '',
        newPassword: '',
      });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">Admin Profile</h2>
          <p className="mt-2 text-slate-500">Manage admin account details.</p>
        </div>

        {loading && (
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            Loading...
          </div>
        )}

        {error && (
          <div className="rounded-3xl bg-red-50 p-6 text-red-600 shadow-soft">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 shadow-soft">
            {message}
          </div>
        )}

        {profile && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="h-24 w-24 rounded-full bg-primary/10 grid place-items-center text-4xl text-primary">
                  {profile?.name?.charAt(0)}
                </div>
                <div>
                  <p className="text-xl font-semibold text-slate-900">
                    {profile?.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {profile?.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 rounded-3xl bg-white p-6 shadow-soft">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Role</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">
                    {profile.role}
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Status</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">
                    {profile.status}
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 p-5 sm:col-span-2">
                  <p className="text-sm text-slate-500">Joined Date</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">
                    {new Date(profile.joinedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="rounded-3xl bg-primary px-6 py-3 text-white"
                >
                  {editMode ? 'Cancel Edit' : 'Edit Profile'}
                </button>

                <button
                  onClick={() => setPasswordMode(!passwordMode)}
                  className="rounded-3xl border border-slate-200 px-6 py-3"
                >
                  {passwordMode ? 'Cancel Password' : 'Change Password'}
                </button>
              </div>

              {editMode && (
                <div className="mt-6 rounded-3xl bg-slate-50 p-6">
                  <h3 className="text-lg font-semibold">Edit Profile</h3>

                  <div className="mt-4 grid gap-4">
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          name: e.target.value,
                        })
                      }
                      className="rounded-3xl border p-3"
                    />

                    <input
                      type="email"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          email: e.target.value,
                        })
                      }
                      className="rounded-3xl border p-3"
                    />
                  </div>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="mt-4 rounded-3xl bg-primary px-6 py-3 text-white"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}

              {passwordMode && (
                <div className="mt-6 rounded-3xl bg-slate-50 p-6">
                  <h3 className="text-lg font-semibold">Change Password</h3>

                  <div className="mt-4 grid gap-4">
                    <input
                      type="password"
                      placeholder="Current Password"
                      value={passwordState.currentPassword}
                      onChange={(e) =>
                        setPasswordState({
                          ...passwordState,
                          currentPassword: e.target.value,
                        })
                      }
                      className="rounded-3xl border p-3"
                    />

                    <input
                      type="password"
                      placeholder="New Password"
                      value={passwordState.newPassword}
                      onChange={(e) =>
                        setPasswordState({
                          ...passwordState,
                          newPassword: e.target.value,
                        })
                      }
                      className="rounded-3xl border p-3"
                    />
                  </div>

                  <button
                    onClick={handlePasswordChange}
                    disabled={saving}
                    className="mt-4 rounded-3xl bg-primary px-6 py-3 text-white"
                  >
                    {saving ? 'Updating...' : 'Change Password'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default AdminProfile;