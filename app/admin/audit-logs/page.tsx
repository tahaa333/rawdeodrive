'use client';

import React, { useState, useEffect } from 'react';
import { History, Shield, CheckCircle2, RefreshCw, Loader2, Search, Filter } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/audit-logs?limit=200');
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.adminUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    return matchesSearch && matchesAction;
  });

  const uniqueActions = ['ALL', ...Array.from(new Set(logs.map((l) => l.action)))];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Immutable Administrative Security Ledger</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Administrative Audit Trail
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Tracks all operator actions, inventory modifications, coupon operations, and status changes.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2 self-start sm:self-auto"
          title="Reload audit records from MySQL"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Sync Logs'}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by action, operator, target entity, or details..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
          >
            {uniqueActions.map((act) => (
              <option key={act} value={act}>
                {act === 'ALL' ? 'Filter by Action (All)' : act}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Operator</th>
                <th className="p-4">Action</th>
                <th className="p-4">Target Entity</th>
                <th className="p-4">Audit Details</th>
                <th className="p-4 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    <span>Loading audit records from MySQL...</span>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No matching audit records logged in database yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-950/60 transition-colors">
                    <td className="p-4 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className="p-4 font-semibold text-white">
                      {log.adminUser}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 font-mono text-[10px] uppercase font-bold rounded">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-[11px] text-zinc-300">
                      {log.entityType} ({log.entityId})
                    </td>
                    <td className="p-4 text-zinc-300 text-xs max-w-md break-words">
                      {log.details}
                    </td>
                    <td className="p-4 text-right font-mono text-[11px] text-zinc-500">
                      {log.ipAddress}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
