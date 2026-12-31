'use client';
import { useState } from 'react';
export default function Balance({ value }) {
  const [show, setShow] = useState(true);
  return <div className="bal">{show ? value : '₦ ••••••'}<button onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>;
}
