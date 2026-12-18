import { useState } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';

export default function ChangePasswordForm({ saving, onSave }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const change = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => { event.preventDefault(); const next = {}; if (!form.currentPassword) next.currentPassword = 'Current password is required.'; if (form.newPassword.length < 6) next.newPassword = 'New password must be at least 6 characters.'; if (form.newPassword !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.'; setErrors(next); if (Object.keys(next).length) return; const changed = await onSave({ currentPassword: form.currentPassword, newPassword: form.newPassword }); if (changed) setForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); };
  return <form onSubmit={submit} className="space-y-4"><Input id="current-password" label="Current password" type="password" autoComplete="current-password" value={form.currentPassword} error={errors.currentPassword} onChange={(event) => change('currentPassword', event.target.value)} /><Input id="new-password" label="New password" type="password" autoComplete="new-password" value={form.newPassword} error={errors.newPassword} onChange={(event) => change('newPassword', event.target.value)} helperText="Use at least 6 characters." /><Input id="confirm-password" label="Confirm new password" type="password" autoComplete="new-password" value={form.confirmPassword} error={errors.confirmPassword} onChange={(event) => change('confirmPassword', event.target.value)} /><Button type="submit" disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}{saving ? 'Updating password...' : 'Change password'}</Button></form>;
}
