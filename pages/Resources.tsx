import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { Play, Square, RotateCw, Box, Cpu } from 'lucide-react';
import { ScriptResource } from '../types';

const resources: ScriptResource[] = [
    { name: 'qb-core', version: '1.2.0', author: 'Qbox Team', status: 'running', cpu: 0.12, ram: 45 },
    { name: 'qb-inventory', version: '2.0.1', author: 'Qbox Team', status: 'running', cpu: 0.08, ram: 22 },
    { name: 'respect-hud', version: '1.0.0', author: 'Respect Dev', status: 'running', cpu: 0.05, ram: 15 },
    { name: 'ps-adminmenu', version: '0.5.4', author: 'Project Sloth', status: 'stopped', cpu: 0.00, ram: 0 },
    { name: 'cd_easytime', version: '1.0.5', author: 'Codesign', status: 'error', cpu: 0.00, ram: 0 },
];

const Resources = () => {
  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-white">إدارة السكربتات (Resources)</h2>
            <div className="flex gap-2">
                <button className="bg-respect-blue hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                    <RotateCw size={16} /> Refresh All
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
            {resources.map((res, idx) => (
                <GlassCard key={idx} className="flex flex-col md:flex-row items-center justify-between p-4 py-3 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-4 w-full md:w-1/3">
                        <div className={`p-3 rounded-lg ${
                            res.status === 'running' ? 'bg-respect-blue/10 text-respect-blue' : 
                            res.status === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-gray-500/10 text-gray-500'
                        }`}>
                            <Box size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-lg">{res.name}</h3>
                            <p className="text-xs text-gray-500">v{res.version} by {res.author}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-8 w-full md:w-1/3 justify-center my-4 md:my-0">
                         <div className="text-center">
                            <span className="block text-xs text-gray-500 mb-1 flex items-center justify-center gap-1"><Cpu size={10} /> CPU</span>
                            <span className="text-sm font-mono text-white">{res.cpu.toFixed(2)} ms</span>
                         </div>
                         <div className="text-center">
                            <span className="block text-xs text-gray-500 mb-1">RAM</span>
                            <span className="text-sm font-mono text-white">{res.ram} MB</span>
                         </div>
                         <div className="text-center">
                            <span className="block text-xs text-gray-500 mb-1">Status</span>
                            <span className={`text-xs font-bold px-2 py-1 rounded ${
                                res.status === 'running' ? 'bg-green-500/10 text-green-500' :
                                res.status === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-gray-500/10 text-gray-400'
                            }`}>
                                {res.status.toUpperCase()}
                            </span>
                         </div>
                    </div>

                    <div className="flex gap-2 w-full md:w-1/3 justify-end">
                        {res.status !== 'running' && (
                             <button className="p-2 rounded hover:bg-green-500/20 text-green-500 transition-colors" title="Start">
                                <Play size={18} />
                            </button>
                        )}
                        {res.status === 'running' && (
                            <>
                                <button className="p-2 rounded hover:bg-respect-blue/20 text-respect-blue transition-colors" title="Restart">
                                    <RotateCw size={18} />
                                </button>
                                <button className="p-2 rounded hover:bg-red-500/20 text-red-500 transition-colors" title="Stop">
                                    <Square size={18} />
                                </button>
                            </>
                        )}
                    </div>
                </GlassCard>
            ))}
        </div>
    </div>
  );
};

export default Resources;
