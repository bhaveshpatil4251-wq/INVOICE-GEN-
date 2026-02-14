import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const StatusPieChart = () => {
  const [stats, setStats] = useState({ paid: 0, unpaid: 0, draft: 0 });

  useEffect(() => {
    const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    
    const paid = invoices.filter(inv => inv.status === 'paid').length;
    const unpaid = invoices.filter(inv => inv.status === 'unpaid').length;
    const draft = invoices.filter(inv => inv.status === 'draft').length;

    setStats({ paid, unpaid, draft });
  }, []);

  const total = stats.paid + stats.unpaid + stats.draft;
  const paidPercent = total > 0 ? (stats.paid / total) * 100 : 0;
  const unpaidPercent = total > 0 ? (stats.unpaid / total) * 100 : 0;
  const draftPercent = total > 0 ? (stats.draft / total) * 100 : 0;

  const statuses = [
    { label: 'Paid', count: stats.paid, percent: paidPercent, color: 'bg-green-500' },
    { label: 'Unpaid', count: stats.unpaid, percent: unpaidPercent, color: 'bg-orange-500' },
    { label: 'Draft', count: stats.draft, percent: draftPercent, color: 'bg-gray-400' },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48 mb-6">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#f3f4f6"
            strokeWidth="20"
          />
          <motion.circle
            initial={{ strokeDasharray: '0 251.2' }}
            animate={{ strokeDasharray: `${(paidPercent / 100) * 251.2} 251.2` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#10b981"
            strokeWidth="20"
            strokeDashoffset="0"
          />
          <motion.circle
            initial={{ strokeDasharray: '0 251.2' }}
            animate={{ 
              strokeDasharray: `${(unpaidPercent / 100) * 251.2} 251.2`,
              strokeDashoffset: -((paidPercent / 100) * 251.2)
            }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#f97316"
            strokeWidth="20"
          />
          <motion.circle
            initial={{ strokeDasharray: '0 251.2' }}
            animate={{ 
              strokeDasharray: `${(draftPercent / 100) * 251.2} 251.2`,
              strokeDashoffset: -(((paidPercent + unpaidPercent) / 100) * 251.2)
            }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#9ca3af"
            strokeWidth="20"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">{total}</p>
            <p className="text-sm text-gray-600">Total</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 w-full">
        {statuses.map((status, index) => (
          <motion.div
            key={status.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 + 0.5 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${status.color}`} />
              <span className="text-sm font-medium text-gray-700">{status.label}</span>
            </div>
            <div className="text-right">
              <span className="text-sm font-bold text-gray-900">{status.count}</span>
              <span className="text-xs text-gray-500 ml-1">({status.percent.toFixed(0)}%)</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default StatusPieChart;