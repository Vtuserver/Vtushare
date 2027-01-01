'use client';
import { useState, useEffect } from 'react';
export default function Popup({ id, title, message }) {
  const [show, setShow] = useState(false);
  useEffect(() => { try { setShow(localStorage.getItem('seenNotice') !== id); } catch { setShow(true); } }, [id]);
  if (!show) return null;
  const close = () => { try { localStorage.setItem('seenNotice', id); } catch {} setShow(false); };
  return (<div role="dialog" aria-modal="true" aria-label={title} style={{ position: 'fixed', inset: 0, background: '#0009', display: 'grid', placeItems: 'center', padding: 20, zIndex: 20 }}>
    <div className="card" style={{ maxWidth: 420, width: '100%', maxHeight: '80vh', overflow: 'auto' }}><h3>{title}</h3><p style={{ whiteSpace: 'pre-wrap' }}>{message}</p><button onClick={close}>Got it</button></div></div>);
}
