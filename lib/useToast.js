'use client';
import { useEffect, useRef, useState } from 'react';

export function useToast(ms) {
  const [message, setMessage] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (m) => {
    setMessage(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), ms);
  };
  return [message, show];
}
