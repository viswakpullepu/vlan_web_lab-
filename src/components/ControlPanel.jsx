import { useState } from 'react';
import { Activity, Terminal } from 'lucide-react';

const ControlPanel = ({ subnets, onSubnetChange, onPingTest, isPinging, logs }) => {
  const [source, setSource] = useState('it_admin');
  const [target, setTarget] = useState('hr_dept');

  const handlePing = () => {
    onPingTest(source, target);
  };

  return (
    <div>
      <div className="panel-section">
        <h2 className="section-title"><Terminal size={20} /> Subnet Configuration</h2>
        
        <div className="input-group">
          <label>IT_Admin Subnet</label>
          <input 
            type="text" 
            value={subnets.it_admin} 
            onChange={(e) => onSubnetChange('it_admin', e.target.value)}
          />
        </div>
        
        <div className="input-group">
          <label>HR_Dept Subnet</label>
          <input 
            type="text" 
            value={subnets.hr_dept} 
            onChange={(e) => onSubnetChange('hr_dept', e.target.value)}
          />
        </div>
        
        <div className="input-group">
          <label>Guest_WiFi Subnet</label>
          <input 
            type="text" 
            value={subnets.guest_wifi} 
            onChange={(e) => onSubnetChange('guest_wifi', e.target.value)}
          />
        </div>
      </div>

      <div className="panel-section">
        <h2 className="section-title"><Activity size={20} /> Connectivity Test</h2>
        
        <div className="input-group">
          <label>Source Node</label>
          <select value={source} onChange={e => setSource(e.target.value)}>
            <option value="it_admin">IT_Admin</option>
            <option value="hr_dept">HR_Dept</option>
            <option value="guest_wifi">Guest_WiFi</option>
          </select>
        </div>
        
        <div className="input-group">
          <label>Target Node</label>
          <select value={target} onChange={e => setTarget(e.target.value)}>
            <option value="it_admin">IT_Admin</option>
            <option value="hr_dept">HR_Dept</option>
            <option value="guest_wifi">Guest_WiFi</option>
          </select>
        </div>

        <button 
          className="action-btn" 
          onClick={handlePing}
          disabled={isPinging || source === target}
        >
          {isPinging ? 'Testing...' : 'Execute Ping Test'}
        </button>
      </div>

      <div className="panel-section">
        <h2 className="section-title">Console Logs</h2>
        <div className="logs-container">
          {logs.map(log => (
            <div key={log.id} className={`log-entry ${log.type}`}>
              {log.type === 'success' && <span style={{color: 'var(--color-success)'}}>[OK]</span>}
              {log.type === 'error' && <span style={{color: 'var(--color-error)'}}>[DROP]</span>}
              {log.type === 'info' && <span style={{color: 'var(--color-it)'}}>[INFO]</span>}
              {log.message}
            </div>
          ))}
          {logs.length === 0 && <div className="log-entry" style={{opacity: 0.5}}>No logs yet. Run a test.</div>}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
