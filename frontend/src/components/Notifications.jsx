import React, { useEffect, useState } from 'react';
import { getSocket } from '../services/socket';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('notification', (msg) => {
      setNotifications((prev) => [{ id: Date.now(), msg }, ...prev]);
    });

    return () => {
      if (socket) {
        socket.off('notification');
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(!open)} style={{ padding: 8 }}>
        🔔
        {notifications.length > 0 && (
          <span style={{ marginLeft: 6, color: 'red' }}>{notifications.length}</span>
        )}
      </button>

      {open && (
        <div style={{ position: 'absolute', right: 0, marginTop: 8, width: 300, background: '#fff', border: '1px solid #ddd', borderRadius: 6, zIndex: 1000, maxHeight: 360, overflowY: 'auto' }}>
          {notifications.length === 0 ? (
            <div style={{ padding: 12, color: '#666' }}>No notifications</div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} style={{ padding: 10, borderBottom: '1px solid #eee' }}>{JSON.stringify(n.msg)}</div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
