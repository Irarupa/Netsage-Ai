import React, { useState, useEffect } from 'react';
import { NetworkAlert, NetworkCase } from '../types';
import { 
  Activity, 
  Server, 
  Router, 
  Wifi, 
  Laptop, 
  Flame, 
  ArrowRight,
  CheckCircle2,
  Terminal,
  RotateCw
} from 'lucide-react';

interface NetworkMonitorProps {
  onSimulateIncident: (type: 'vlan_storm' | 'ospf_dead' | 'gateway_down') => Promise<NetworkCase | null>;
  onSelectCase: (caseItem: NetworkCase) => void;
}

export const NetworkMonitor: React.FC<NetworkMonitorProps> = ({
  onSimulateIncident,
  onSelectCase
}) => {
  const [alerts, setAlerts] = useState<NetworkAlert[]>([]);
  const [devicesOnline, setDevicesOnline] = useState<number>(18);
  const [packetRate, setPacketRate] = useState<number>(14200);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedCase, setSimulatedCase] = useState<NetworkCase | null>(null);

  const fetchMonitorStatus = async () => {
    try {
      const res = await fetch('/api/network-monitor/status');
      if (res.ok) {
        const data = await res.json();
        setAlerts(data.active_alerts || []);
        setDevicesOnline(data.devices_online || 18);
        setPacketRate(data.packet_rate_pps || 14200);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMonitorStatus();
    const interval = setInterval(() => {
      setPacketRate(prev => Math.floor(prev + (Math.random() * 200 - 100)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleTrigger = async (type: 'vlan_storm' | 'ospf_dead' | 'gateway_down') => {
    setIsSimulating(true);
    setSimulatedCase(null);
    try {
      const created = await onSimulateIncident(type);
      if (created) {
        setSimulatedCase(created);
        fetchMonitorStatus();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-600" />
            <span>Live Network Infrastructure & Incident Generator</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Simulates real-time telemetry from Cisco switches, routers, DHCP servers, and wireless APs with automated incident creation.
          </p>
        </div>

        {/* Live Metrics */}
        <div className="flex items-center gap-2.5 text-xs flex-wrap">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span className="text-slate-600">Nodes Online: <strong className="text-slate-900">{devicesOnline} / 21</strong></span>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="text-slate-600">Throughput: <strong className="text-slate-900 font-mono">{packetRate.toLocaleString()} pps</strong></span>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="text-slate-600">Active Alerts: <strong className="text-rose-700">{alerts.length}</strong></span>
          </div>
        </div>
      </div>

      {/* Incident Generator Triggers */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div>
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <Flame className="h-3.5 w-3.5 text-rose-600" />
            <span>Trigger Real-Time Failure Simulations</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Clicking a trigger below simulates live Cisco network telemetry faults and instantly creates a new troubleshooting case in the system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Trigger 1 */}
          <button
            id="btn-simulate-vlan-storm"
            onClick={() => handleTrigger('vlan_storm')}
            disabled={isSimulating}
            className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100/80 text-left transition-all flex flex-col justify-between space-y-2 group disabled:opacity-50"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  1. Native VLAN Mismatch Storm
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                  High
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Injects CDP-4-NATIVE_VLAN_MISMATCH log on Trunk Gi0/1 between SW1 (VLAN 10) and SW2 (VLAN 20).
              </p>
            </div>
            <div className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 pt-2 border-t border-slate-200">
              <span>Simulate VLAN Failure</span>
              <ArrowRight className="h-3 w-3" />
            </div>
          </button>

          {/* Trigger 2 */}
          <button
            id="btn-simulate-ospf-dead"
            onClick={() => handleTrigger('ospf_dead')}
            disabled={isSimulating}
            className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100/80 text-left transition-all flex flex-col justify-between space-y-2 group disabled:opacity-50"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  2. OSPF Hello/Dead Timer Drop
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                  Medium
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Changes R1 Gi0/0/0 hello interval to 15s while R2 remains 10s, triggering OSPF-5-ADJCHANGE down event.
              </p>
            </div>
            <div className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 pt-2 border-t border-slate-200">
              <span>Simulate OSPF Timer Drop</span>
              <ArrowRight className="h-3 w-3" />
            </div>
          </button>

          {/* Trigger 3 */}
          <button
            id="btn-simulate-gateway-down"
            onClick={() => handleTrigger('gateway_down')}
            disabled={isSimulating}
            className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100/80 text-left transition-all flex flex-col justify-between space-y-2 group disabled:opacity-50"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  3. Default Gateway VIP Shutdown
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                  High
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Admin downs HSRP Virtual IP 192.168.1.1 on Core Router, breaking egress for Finance workstations.
              </p>
            </div>
            <div className="text-[11px] text-blue-600 font-semibold flex items-center gap-1 pt-2 border-t border-slate-200">
              <span>Simulate Gateway Outage</span>
              <ArrowRight className="h-3 w-3" />
            </div>
          </button>

        </div>

        {/* Simulation Feedback Alert */}
        {simulatedCase && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
              <span className="text-emerald-900">
                Incident generated successfully: <strong>{simulatedCase.id}</strong> &bull; {simulatedCase.symptom}
              </span>
            </div>
            <button
              onClick={() => onSelectCase(simulatedCase)}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shrink-0 transition-colors"
            >
              Inspect Case Now
            </button>
          </div>
        )}
      </div>

      {/* Network Topology Device Matrix & Live Syslog */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Left: Device Grid */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Monitored Cisco Hardware Nodes (Campus Topology)
            </h2>
            <button
              onClick={fetchMonitorStatus}
              className="text-[11px] text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors"
            >
              <RotateCw className="h-3 w-3" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { name: 'Core-R1 (Cisco 4331)', ip: '10.0.0.1', type: 'Router', status: 'Online', load: '14%' },
              { name: 'Core-R2 (Cisco 4331)', ip: '10.0.0.2', type: 'Router', status: 'Online', load: '18%' },
              { name: 'Dist-SW1 (Cat 9300)', ip: '10.0.1.1', type: 'Switch', status: 'Online', load: '28%' },
              { name: 'Dist-SW2 (Cat 9300)', ip: '10.0.1.2', type: 'Switch', status: 'Online', load: '22%' },
              { name: 'Access-SW1 (Cat 2960)', ip: '192.168.10.2', type: 'Switch', status: 'Online', load: '9%' },
              { name: 'Access-SW2 (Cat 2960)', ip: '192.168.20.2', type: 'Switch', status: 'Online', load: '12%' },
              { name: 'DHCP/DNS Srv (CentOS)', ip: '192.168.1.50', type: 'Server', status: 'Online', load: '5%' },
              { name: 'WLC-9800-CL', ip: '192.168.1.10', type: 'Wireless', status: 'Online', load: '31%' },
              { name: 'Edge-ASA-5506', ip: '203.0.113.1', type: 'Firewall', status: 'Online', load: '45%' },
            ].map((node, i) => (
              <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 truncate">{node.name}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                </div>
                <div className="text-[11px] font-mono text-slate-500">{node.ip}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                  <span>{node.type}</span>
                  <span>CPU: {node.load}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Alert Stream */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-slate-500" />
                <span>Active Telemetry Alerts</span>
              </h2>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-mono">
                {alerts.length} Active
              </span>
            </div>

            <div className="space-y-2 mt-3 overflow-y-auto max-h-72">
              {alerts.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No active alerts. All network nodes reporting nominal telemetry.
                </div>
              ) : (
                alerts.map((al, idx) => (
                  <div 
                    key={idx} 
                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-900">{al.node}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${
                        al.level === 'High' 
                          ? 'bg-rose-50 text-rose-700 border-rose-200' 
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {al.level}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 font-mono">
                      {al.message}
                    </p>
                    <span className="text-[10px] text-slate-400 block text-right font-mono">
                      {al.time}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            Telemetry poll rate: 3000ms &bull; Connected to simulated Cisco IOS-XE bus
          </p>
        </div>

      </div>
    </div>
  );
};
