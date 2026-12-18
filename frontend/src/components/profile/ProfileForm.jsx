import { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';

function profileValues(user) {
  return { name: user?.name || '', email: user?.email || '', phone: user?.phone || '', society: user?.society || '', location: user?.location || '', profilePhoto: user?.profilePhoto || '' };
}

export default function ProfileForm({ user, saving, onSave, onCancel }) {
  const [form, setForm] = useState(() => profileValues(user));
  const [errors, setErrors] = useState({});
  useEffect(() => setForm(profileValues(user)), [user]);

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (form.society.trim().length < 2) next.society = 'Society must be at least 2 characters.';
    if (form.phone && !/^[0-9+\-\s()]{7,20}$/.test(form.phone)) next.phone = 'Enter a valid phone number.';
    if (form.profilePhoto && !/^https?:\/\/.+/i.test(form.profilePhoto)) next.profilePhoto = 'Use an http:// or https:// image URL.';
    setErrors(next); return Object.keys(next).length === 0;
  };
  const submit = (event) => { event.preventDefault(); if (validate()) onSave({ name: form.name.trim(), phone: form.phone.trim(), society: form.society.trim(), location: form.location.trim(), profilePhoto: form.profilePhoto.trim() }); };

  return <form onSubmit={submit} className="space-y-4"><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><Input id="profile-name" label="Name" value={form.name} error={errors.name} onChange={(event) => setField('name', event.target.value)} required /><Input id="profile-email" label="Email" value={form.email} helperText="Email changes require verification and are not available yet." disabled /><Input id="profile-phone" label="Phone" value={form.phone} error={errors.phone} onChange={(event) => setField('phone', event.target.value)} placeholder="9876543210" /><Input id="profile-society" label="Society" value={form.society} error={errors.society} onChange={(event) => setField('society', event.target.value)} required /><Input id="profile-location" label="Location" value={form.location} error={errors.location} onChange={(event) => setField('location', event.target.value)} placeholder="Tower / area" /><Input id="profile-photo" label="Profile photo URL" value={form.profilePhoto} error={errors.profilePhoto} onChange={(event) => setField('profilePhoto', event.target.value)} placeholder="https://example.com/photo.jpg" /></div><div className="flex flex-wrap gap-2 pt-2"><Button type="submit" disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}{saving ? 'Saving...' : 'Save profile'}</Button><Button type="button" variant="outline" disabled={saving} onClick={onCancel}><X className="w-4 h-4" />Cancel</Button></div></form>;
}
