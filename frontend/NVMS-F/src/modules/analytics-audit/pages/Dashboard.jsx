// import React from 'react';
// Material UI Icon Imports
import PeopleIcon from '@mui/icons-material/People';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';


export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-heading">Dashboard Overview</h1>
        <span className="text-sm text-slate-500">{new Date().toLocaleDateString()}</span>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Active Vendors */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">Active Vendors</p>
              <p className="text-2xl font-bold text-heading">42</p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <PeopleIcon fontSize="large" />
            </div>
          </div>
        </div>

        {/* Card 2: Pending Approvals */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">Pending Approvals</p>
              <p className="text-2xl font-bold text-heading">12</p>
            </div>
       
          </div>
        </div>

        {/* Card 3: Monthly Spend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">Monthly Spend</p>
              <p className="text-2xl font-bold text-heading">₹4.2L</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUpIcon fontSize="large" />
            </div>
          </div>
        </div>

      </div>

      {/* Placeholder for Chart */}
      <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400">
        <p>Analytics Charts will be integrated here.</p>
      </div>
    </div>
  );
}