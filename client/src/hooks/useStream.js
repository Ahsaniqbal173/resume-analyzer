import { useState } from 'react';

export function useStream() {
  const [streaming, setStreaming] = useState(false);

  const stream = async ({ url, body, onDone, onError }) => {
    setStreaming(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.type === 'done') onDone(data.result);
      else onError(data.message || 'Something went wrong.');
    } catch {
      onError('Network error. Please try again.');
    } finally {
      setStreaming(false);
    }
  };

  return { streaming, stream };
}