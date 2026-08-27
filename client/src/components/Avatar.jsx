import { initials } from '../utils/format.js';

export default function Avatar({ name, src, size = 40, className = '' }) {
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={style}
        className={`shrink-0 rounded-full object-cover ring-2 ring-white dark:ring-zinc-700 ${className}`}
      />
    );
  }
  return (
    <div
      style={style}
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand font-bold text-gold ring-2 ring-white dark:ring-zinc-700 ${className}`}
    >
      {initials(name) || '?'}
    </div>
  );
}
