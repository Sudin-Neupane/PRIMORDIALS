/**
 * CivicFlow — Lightweight toast system (module-level pub/sub).
 * Usage: toast('Report submitted', 'success')  → renders a host if mounted.
 * <ToastHost /> is mounted once in App.jsx.
 */

import { useEffect, useState } from 'react';

let push = null;

export function toast(message, type = 'info', duration = 4200) {
  if (push) push({ id: Date.now() + Math.random(), message, type });
}

export function ToastHost() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    push = (item) => {
      setItems((prev) => [...prev.slice(-3), item]);
      setTimeout(() => {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
      }, item.duration || 4200);
    };
    return () => {
      push = null;
    };
  }, []);

  if (!items.length) return null;
  return (
    <div className="toast-host" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
