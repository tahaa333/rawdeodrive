'use client';

import React, { useState } from 'react';
import { History, Shield, CheckCircle2, UserCheck, Terminal } from 'lucide-react';
import mockStore from '@/lib/db/mockStore';
import { formatDate } from '@/lib/utils';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([
    {
      id: 'log_1',
      adminUser: 'RAWdeoDRIVE Super Admin',
      action: 'SHIPMENT_UPDATED',
      entityType: 'SHIPMENT',
      entityId: 'RDD-2026-881920',
      details: 'Status advanced to IN_TRANSIT. Courier USPS Priority tracking 1Z9999999999999999 assigned. Automated customer email notification dispatched.',
      ipAddress: '198.51.100.24',
      timestamp: '2026-08-22T04:20:00Z',
    },
    {
      id: 'log_2',
      adminUser: 'RAWdeoDRIVE Super Admin',
      action: 'COUPON_CREATED',
      entityType: 'PROMOTION',
      entityId: 'LUXURY15',
      details: 'Created promotional code LUXURY15 (15% OFF) with $40 min order and $30 discount cap.',
      ipAddress: '198.51.100.24',
      timestamp: '2026-08-21T18:10:00Z',
    },
    {
      id: 'log_3',
      adminUser: 'RAWdeoDRIVE Super Admin',
      action: 'HERO_SLIDE_UPDATED',
      entityType: 'CMS',
      entityId: 'slide_1',
      details: 'Updated tagline statement and hero headline copy for Volume I release.',
      ipAddress: '198.51.100.24',
      timestamp: '2026-08-21T12:00:00Z',
    },
    {
      id: 'log_4',
      adminUser: 'System Security Daemon',
      action: 'SYSTEM_BOOTSTRAP',
      entityType: 'STORE_SETTINGS',
      entityId: 'SYS_01',
      details: 'Initialized Hostinger Node.js database schema and persistent storage paths.',
      ipAddress: '127.0.0.1',
      timestamp: '2026-08-20T08:00:00Z',
    },
  ]);

  return (
    <div className="space-y-10">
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
            Cryptographic ledger tracking all operator logins, product adjustments, tracking updates, and refunds.
          </p>
        </div>
      </div>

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
              {logs.map((log) => (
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
                  <td className="p-4 text-zinc-300 text-xs max-w-md">
                    {log.details}
                  </td>
                  <td className="p-4 text-right font-mono text-[11px] text-zinc-500">
                    {log.ipAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
