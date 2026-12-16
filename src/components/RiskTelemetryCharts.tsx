import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function RiskTelemetryCharts() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Generate initial synthetic data representing a stable period followed by a slight spike
    const initialData = [];
    let now = Date.now();
    let gsri = 0.12;
    let csri = 0.25;
    
    for (let i = 30; i >= 0; i--) {
      gsri = Math.max(0, Math.min(1, gsri + (Math.random() - 0.5) * 0.05));
      csri = Math.max(0, Math.min(1, csri + (Math.random() - 0.5) * 0.08));
      
      initialData.push({
        time: new Date(now - i * 5000).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' }),
        G_SRI: Number(gsri.toFixed(3)),
        C_SRI: Number(csri.toFixed(3)),
      });
    }
    setData(initialData);

    const interval = setInterval(() => {
      setData(prev => {
        const last = prev[prev.length - 1];
        let newGsri = Math.max(0, Math.min(1, last.G_SRI + (Math.random() - 0.5) * 0.05));
        let newCsri = Math.max(0, Math.min(1, last.C_SRI + (Math.random() - 0.5) * 0.08));
        
        // Randomly introduce a spike
        if (Math.random() > 0.95) {
            newCsri += 0.3;
            newCsri = Math.min(1, newCsri);
        }

        const newData = [...prev.slice(1), {
          time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' }),
          G_SRI: Number(newGsri.toFixed(3)),
          C_SRI: Number(newCsri.toFixed(3)),
        }];
        return newData;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-80 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col">
      <h3 className="text-zinc-100 font-bold mb-4 px-2">Real-time Systemic Risk Indices</h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <defs>
              <linearGradient id="colorGsri" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorCsri" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis dataKey="time" stroke="#52525b" fontSize={10} tickMargin={10} />
            <YAxis stroke="#52525b" fontSize={10} domain={[0, 1]} tickFormatter={(val) => val.toFixed(1)} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5', fontSize: '12px' }}
              itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Area type="monotone" dataKey="G_SRI" name="Global Risk (G-SRI)" stroke="#10b981" fillOpacity={1} fill="url(#colorGsri)" strokeWidth={2} isAnimationActive={false} />
            <Area type="monotone" dataKey="C_SRI" name="Containment Risk (C-SRI)" stroke="#f43f5e" fillOpacity={1} fill="url(#colorCsri)" strokeWidth={2} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
