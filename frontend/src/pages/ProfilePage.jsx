import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3, Loader2, MapPin } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { changePassword, getProfile, updateProfile } from '../services/profileService';
import { getApiErrorMessage } from '../services/api';
import ProfilePhoto from '../components/profile/ProfilePhoto';
import ProfileForm from '../components/profile/ProfileForm';
import ChangePasswordForm from '../components/profile/ChangePasswordForm';
import Button from '../components/common/Button';

export default function ProfilePage() {
  const { user: contextUser, updateUser } = useAuth();
  const [user, setUser] = useState(contextUser);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const loadProfile = useCallback(async () => { try { const data = await getProfile(); setUser(data.user); updateUser(data.user); } catch (err) { setError(getApiErrorMessage(err, 'Unable to load your profile.')); } finally { setLoading(false); } }, [updateUser]);
  useEffect(() => { loadProfile(); }, [loadProfile]);
  const saveProfile = async (payload) => { setSavingProfile(true); setNotice(''); setError(''); try { const data = await updateProfile(payload); setUser(data.user); updateUser(data.user); setEditing(false); setNotice('Profile updated successfully.'); } catch (err) { setError(getApiErrorMessage(err, 'Unable to update your profile.')); } finally { setSavingProfile(false); } };
  const savePassword = async (payload) => { setSavingPassword(true); setNotice(''); setError(''); try { const data = await changePassword(payload); updateUser(data.user); setNotice('Password changed successfully.'); return true; } catch (err) { setError(getApiErrorMessage(err, 'Unable to change password.')); return false; } finally { setSavingPassword(false); } };
  if (loading) return <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>;
  return <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6"><div><h1 className="text-2xl font-bold text-slate-900">Profile</h1><p className="mt-1 text-sm text-slate-600">Manage your resident information and account security.</p></div>{notice && <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 className="w-4 h-4 shrink-0" />{notice}</div>}{error && <div className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}<section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 sm:p-8"><div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5"><div className="flex items-center gap-4"><ProfilePhoto user={user} /><div><h2 className="text-xl font-bold text-slate-900">{user?.name}</h2><p className="text-sm text-slate-600">{user?.email}</p><p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{user?.society || 'Society not specified'}{user?.location ? ` · ${user.location}` : ''}</p></div></div>{!editing && <Button variant="outline" onClick={() => setEditing(true)}><Edit3 className="w-4 h-4" />Edit profile</Button>}</div><div className="mt-7 border-t border-slate-200 pt-6">{editing ? <ProfileForm user={user} saving={savingProfile} onSave={saveProfile} onCancel={() => setEditing(false)} /> : <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm"><div><dt className="text-slate-500">Phone</dt><dd className="mt-1 font-medium text-slate-900">{user?.phone || 'Not provided'}</dd></div><div><dt className="text-slate-500">Society</dt><dd className="mt-1 font-medium text-slate-900">{user?.society || 'Not provided'}</dd></div><div><dt className="text-slate-500">Location</dt><dd className="mt-1 font-medium text-slate-900">{user?.location || 'Not provided'}</dd></div><div><dt className="text-slate-500">Profile photo</dt><dd className="mt-1 font-medium text-slate-900">{user?.profilePhoto ? 'Image URL configured' : 'Not configured'}</dd></div></dl>}</div></section><section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 sm:p-8"><h2 className="text-lg font-bold text-slate-900">Password & security</h2><p className="mt-1 text-sm text-slate-600">Confirm your current password before choosing a new one.</p><div className="mt-6"><ChangePasswordForm saving={savingPassword} onSave={savePassword} /></div></section></div>;
}
