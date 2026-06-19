import { useState, useRef } from 'react';
import NetworkMap from './components/NetworkMap';
import ControlPanel from './components/ControlPanel';

const DEFAULT_SUBNETS = {
  it_admin: '10.0.10.0/24',
  hr_dept: '10.0.20.0/24',
  guest_wifi: '10.0.30.0/24'
};

const FIREWALL_RULES = {
  it_admin: { canAccess: ['hr_dept', 'guest_wifi'] },
  hr_dept: { canAccess: [] },
  guest_wifi: { canAccess: [] }
};

function App() {
  const [subnets, setSubnets] = useState(DEFAULT_SUBNETS);
  const [logs, setLogs] = useState([]);
  const [activePacket, setActivePacket] = useState(null);
  const [isPinging, setIsPinging] = useState(false);
  const mapRef = useRef(null);

  const handleSubnetChange = (nodeId, newSubnet) => {
    setSubnets(prev => ({ ...prev, [nodeId]: newSubnet }));
  };

  const addLog = (message, type = 'info') => {
    setLogs(prev => [{ id: Date.now(), message, type }, ...prev].slice(0, 50));
  };

  const runPingTest = async (source, target) => {
    if (source === target) return;
    setIsPinging(true);
    addLog(`Initiating ping from ${source} to ${target}...`, 'info');

    // Determine rule
    const allowed = FIREWALL_RULES[source].canAccess.includes(target);

    // Send animation coordinates to NetworkMap
    setActivePacket({
      source,
      target,
      status: 'routing', // 'routing', 'allowed', 'blocked'
    });

    // Wait for packet to reach router
    await new Promise(r => setTimeout(r, 1000));

    if (allowed) {
      addLog(`Firewall allowed packet from ${source} to ${target}.`, 'success');
      setActivePacket(prev => ({ ...prev, status: 'allowed' }));
      await new Promise(r => setTimeout(r, 1000));
      addLog(`Ping successful! Reply received.`, 'success');
    } else {
      addLog(`Firewall BLOCKED packet from ${source} to ${target}.`, 'error');
      setActivePacket(prev => ({ ...prev, status: 'blocked' }));
      await new Promise(r => setTimeout(r, 800));
    }

    setActivePacket(null);
    setIsPinging(false);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>VLAN Infrastructure Simulator</h1>
        <p className="subtitle">Interactive Network Segmentation & Firewall Lab</p>
      </header>

      <div className="dashboard">
        <main className="glass-panel">
          <NetworkMap 
            ref={mapRef}
            subnets={subnets} 
            activePacket={activePacket}
          />
        </main>
        
        <aside className="glass-panel">
          <ControlPanel 
            subnets={subnets}
            onSubnetChange={handleSubnetChange}
            onPingTest={runPingTest}
            isPinging={isPinging}
            logs={logs}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
