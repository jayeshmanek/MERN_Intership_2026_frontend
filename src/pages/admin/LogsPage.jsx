import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function LogsPage() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get('/admin/logs').then((res) => setLogs(res.data.data));
  }, []);

  return (
    <section>
      <h2>Activity Logs</h2>
      <ul className="list">
        {logs.map((log) => (
          <li key={log._id}>{new Date(log.createdAt).toLocaleString()} | {log.action} | {log.userId?.name || 'System'}</li>
        ))}
      </ul>
    </section>
  );
}