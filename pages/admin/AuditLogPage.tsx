import React, { useState, useEffect } from 'react';
import { api } from '../../services/apiService';
import { AuditLog } from '../../types';
import Spinner from '../../components/ui/Spinner';
import Card from '../../components/ui/Card';

const AuditLogPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const logsData = await api.getAuditLogs();
        setLogs(logsData);
      } catch (error) {
        console.error("Failed to fetch audit logs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">📜 User Change Audit Log</h1>
      
      <Card>
        <p className="text-gray-600 dark:text-gray-300">
          This log tracks when administrators create new users or change user roles.
        </p>
      </Card>

      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="py-3 px-6">Timestamp</th>
              <th scope="col" className="py-3 px-6">Admin</th>
              <th scope="col" className="py-3 px-6">Action</th>
              <th scope="col" className="py-3 px-6">Target User</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <td className="py-4 px-6">{new Date(log.timestamp).toLocaleString()}</td>
                <td className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap dark:text-white">{log.adminName}</td>
                <td className="py-4 px-6">{log.action}</td>
                <td className="py-4 px-6">{log.targetUserName}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && <p className="p-4 text-center">No audit log entries found.</p>}
      </div>
    </div>
  );
};

export default AuditLogPage;