import { useState } from 'react';
import { UserRound } from 'lucide-react';

export default function ProfilePhoto({ user, size = 'lg' }) {
  const [imageFailed, setImageFailed] = useState(false);
  const dimensions = size === 'sm' ? 'w-12 h-12' : 'w-24 h-24';
  const iconSize = size === 'sm' ? 'w-5 h-5' : 'w-10 h-10';
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase();

  return <div className={`${dimensions} shrink-0 rounded-2xl overflow-hidden bg-emerald-600 text-white flex items-center justify-center shadow-sm`}>
    {user?.profilePhoto && !imageFailed ? <img src={user.profilePhoto} alt={`${user.name}'s profile`} className="w-full h-full object-cover" onError={() => setImageFailed(true)} /> : initial ? <span className="text-3xl font-bold">{initial}</span> : <UserRound className={iconSize} />}
  </div>;
}
