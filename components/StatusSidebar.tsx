import React, { useEffect, useState } from 'react';
import { SystemMetrics, ConnectionStatus, Theme, Message } from '../types';
import { Activity, Lock, Wifi, Server, Database, Shield, Download, Power } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts';

interface StatusSidebarProps {
  metrics: SystemMetrics;
  status: ConnectionStatus;
  theme: Theme;
  messages: Message[];
  onLogout: () => void;
}

// Mock data generator for the chart
const generateChartData = () => {
  const now = Date.now();
  return Array.from({ length: 20 }, (_, i) => ({
    timestamp: now - (19 - i) * 1000,
    value: Math.floor(Math.random() * 40) + 30 + (Math.random() > 0.8 ? 20 : 0) // Random spikes
  }));
};

const CustomTooltip = ({ active, payload, theme }: any) => {
  if (active && payload && payload.length) {
    const isLight = theme === 'light';
    const data = payload[0].payload;
    const date = new Date(data.timestamp);
    
    return (
      <div className={`p-2 border font-mono text-[10px] shadow-xl ${
        isLight 
          ? 'bg-white border-gray-300 text-gray-800' 
          : 'bg-black border-green-500 text-green-500'
      }`}>
        <div className="flex justify-between gap-4 mb-1">
          <span className="opacity-50">NEURAL:</span>
          <span className="font-bold">{payload[0].value}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="opacity-50">TIME:</span>
          <span>{date.toLocaleTimeString()}</span>
        </div>
      </div>
    );
  }
  return null;
};

const StatusSidebar: React.FC<StatusSidebarProps> = ({ metrics, status, theme, messages, onLogout }) => {
  const [chartData, setChartData] = useState(generateChartData());
  const isLight = theme === 'light';

  useEffect(() => {
    const interval = setInterval(() => {
      setChartData(prev => {
        const newData = [...prev.slice(1), { timestamp: Date.now(), value: Math.floor(Math.random() * 30) + metrics.neural }];
        return newData;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [metrics.neural]);

  const handleDownload = () => {
    const textContent = messages.map(m => `[${m.timestamp.toLocaleString()}] [${m.role}]: ${m.content}`).join('\n\n');
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MILYES_IA_LOG_${new Date().toISOString().replace(/[:.]/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`hidden lg:flex flex-col w-80 border-l backdrop-blur-sm p-4 space-y-5 z-20 transition-colors h-full ${
      isLight 
        ? 'border-gray-300 bg-gray-50/90 text-gray-800' 
        : 'border-green-900 bg-black/80 text-green-500'
    }`}>
      
      {/* Header */}
      <div className={`border-b pb-4 ${isLight ? 'border-gray-300' : 'border-green-800'}`}>
        <h2 className={`text-xl font-bold tracking-widest flex items-center gap-2 ${isLight ? 'text-blue-900' : 'text-green-500'}`}>
          <Shield className="animate-pulse" size={20} />
          NEO_DZ STATUS
        </h2>
        <div className={`text-xs mt-1 font-mono ${isLight ? 'text-gray-500' : 'text-green-700'}`}>NETSECUREPRO SYSTEM MONITORS</div>
      </div>

      {/* Connection Status */}
      <div className={`border p-3 rounded-sm flex items-center justify-between ${
        status === ConnectionStatus.SECURE 
          ? (isLight ? 'border-green-600 text-green-700 bg-green-50' : 'border-green-500 text-green-500') 
          : (isLight ? 'border-red-500 text-red-600 bg-red-50' : 'border-red-500 text-red-500')
      }`}>
        <div className="flex items-center gap-2">
          <Lock size={16} />
          <span className="font-bold">{status}</span>
        </div>
        <div className={`w-2 h-2 rounded-full ${status === ConnectionStatus.SECURE ? 'bg-green-500 animate-ping' : 'bg-red-500'}`} />
      </div>

      {/* Metrics Grid */}
      <div className="space-y-4 font-mono text-sm">
        <div className="space-y-1">
          <div className={`flex justify-between ${isLight ? 'text-gray-600' : 'text-green-400'}`}>
            <span className="flex items-center gap-2"><Server size={14}/> CPU LOAD</span>
            <span>{metrics.cpu}%</span>
          </div>
          <div className={`w-full h-1 ${isLight ? 'bg-gray-200' : 'bg-green-900/30'}`}>
            <div className={`${isLight ? 'bg-green-600' : 'bg-green-500'} h-full transition-all duration-300`} style={{ width: `${metrics.cpu}%` }} />
          </div>
        </div>

        <div className="space-y-1">
          <div className={`flex justify-between ${isLight ? 'text-gray-600' : 'text-green-400'}`}>
            <span className="flex items-center gap-2"><Database size={14}/> NEURAL CAP.</span>
            <span>{metrics.neural}%</span>
          </div>
          <div className={`w-full h-1 ${isLight ? 'bg-gray-200' : 'bg-green-900/30'}`}>
            <div className={`${isLight ? 'bg-green-500' : 'bg-green-400'} h-full transition-all duration-300`} style={{ width: `${metrics.neural}%` }} />
          </div>
        </div>

        <div className="space-y-1">
          <div className={`flex justify-between ${isLight ? 'text-gray-600' : 'text-green-400'}`}>
            <span className="flex items-center gap-2"><Wifi size={14}/> PACKET STREAM</span>
            <span>{metrics.packets} Mb/s</span>
          </div>
          <div className={`w-full h-1 ${isLight ? 'bg-gray-200' : 'bg-green-900/30'}`}>
            <div className={`${isLight ? 'bg-blue-500' : 'bg-cyan-500'} h-full transition-all duration-100`} style={{ width: `${Math.min(metrics.packets, 100)}%` }} />
          </div>
        </div>
      </div>

      {/* Graph */}
      <div className={`flex-1 min-h-[120px] border p-2 relative ${isLight ? 'border-gray-300 bg-white' : 'border-green-900/50'}`}>
        <div className={`absolute top-2 left-2 text-xs flex items-center gap-1 ${isLight ? 'text-gray-400' : 'text-green-600'}`}>
          <Activity size={10} />
          ACTIVITY LOG
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <YAxis domain={[0, 100]} hide />
            <Tooltip 
              content={<CustomTooltip theme={theme} />} 
              cursor={{ stroke: isLight ? '#cbd5e1' : '#052e16', strokeWidth: 1 }}
            />
            <Line 
              type="stepAfter" 
              dataKey="value" 
              stroke={isLight ? '#16a34a' : '#00ff41'} 
              strokeWidth={1.5} 
              dot={false} 
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 mt-auto">
        <button 
          onClick={handleDownload}
          className={`w-full py-2 px-3 border rounded-sm flex items-center justify-center gap-2 transition-all text-sm font-bold ${
            isLight 
              ? 'border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100' 
              : 'border-green-700 bg-green-900/20 text-green-400 hover:bg-green-900/40'
          }`}
        >
          <Download size={16} />
          EXPORTER LOGS
        </button>

        <button 
          onClick={onLogout}
          className={`w-full py-2 px-3 border rounded-sm flex items-center justify-center gap-2 transition-all text-sm font-bold ${
            isLight 
              ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100' 
              : 'border-red-900 bg-red-950/30 text-red-500 hover:bg-red-900/50'
          }`}
        >
          <Power size={16} />
          DÉCONNEXION
        </button>
      </div>

      {/* Footer */}
      <div className={`text-[10px] text-center font-mono ${isLight ? 'text-gray-400' : 'text-green-800'}`}>
        <p>MILYES_IA v9.3.1</p>
      </div>

    </div>
  );
};

export default StatusSidebar;