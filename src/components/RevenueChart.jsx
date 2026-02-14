import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const RevenueChart = () => {
  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    const currentYear = new Date().getFullYear();
    
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const data = months.map((month, index) => {
      const revenue = invoices
        .filter(inv => {
          const invDate = new Date(inv.date);
          return inv.status === 'paid' && 
                 invDate.getMonth() === index && 
                 invDate.getFullYear() === currentYear;
        })
        .reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
      
      return { month, revenue };
    });

    setMonthlyData(data);
  }, []);

  const maxRevenue = Math.max(...monthlyData.map(d => d.revenue), 1);

  return (
    <div className="w-full h-64">
      <div className="flex items-end justify-between h-full gap-2">
        {monthlyData.map((data, index) => {
          const height = (data.revenue / maxRevenue) * 100;
          return (
            <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col items-center justify-end h-48">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: index * 0.05, duration: 0.5 }}
                  className="w-full bg-gradient-to-t from-purple-600 to-blue-500 rounded-t-lg relative group cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    ${data.revenue.toFixed(2)}
                  </div>
                </motion.div>
              </div>
              <span className="text-xs text-gray-600 font-medium">{data.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RevenueChart;