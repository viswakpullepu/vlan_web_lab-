import React, { useRef, useEffect, useState } from 'react';
import { Server, Users, Wifi, ShieldCheck, ShieldAlert } from 'lucide-react';

const NODES = {
  it_admin: { icon: Server, color: 'var(--color-it)', label: 'IT_Admin' },
  hr_dept: { icon: Users, color: 'var(--color-hr)', label: 'HR_Dept' },
  guest_wifi: { icon: Wifi, color: 'var(--color-guest)', label: 'Guest_WiFi' }
};

const NetworkMap = React.forwardRef(({ subnets, activePacket }, ref) => {
  const routerRef = useRef(null);
  const nodeRefs = {
    it_admin: useRef(null),
    hr_dept: useRef(null),
    guest_wifi: useRef(null)
  };

  const [packetStyle, setPacketStyle] = useState({});
  const [showPacket, setShowPacket] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!activePacket) {
      setShowPacket(false);
      setBlocked(false);
      return;
    }

    const { source, target, status } = activePacket;
    const sourceEl = nodeRefs[source]?.current;
    const targetEl = nodeRefs[target]?.current;
    const routerEl = routerRef.current;

    if (!sourceEl || !targetEl || !routerEl) return;

    const srcRect = sourceEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const routerRect = routerEl.getBoundingClientRect();

    // Map container relative positions
    const containerRect = routerEl.parentElement.getBoundingClientRect();

    const getCenter = (rect) => ({
      x: rect.left + rect.width / 2 - containerRect.left,
      y: rect.top + rect.height / 2 - containerRect.top
    });

    const sCenter = getCenter(srcRect);
    const rCenter = getCenter(routerRect);
    const tCenter = getCenter(targetRect);

    setShowPacket(true);

    if (status === 'routing' || status === 'blocked') {
      // Move from Source to Router
      setPacketStyle({
        '--start-x': `${sCenter.x - 6}px`,
        '--start-y': `${sCenter.y - 6}px`,
        '--end-x': `${rCenter.x - 6}px`,
        '--end-y': `${rCenter.y - 6}px`,
        animation: 'travel 1s forwards ease-in-out',
        backgroundColor: NODES[source].color,
        boxShadow: `0 0 10px ${NODES[source].color}`
      });

      if (status === 'blocked') {
        setTimeout(() => setBlocked(true), 1000);
      }
    } else if (status === 'allowed') {
      // Move from Router to Target
      setPacketStyle({
        '--start-x': `${rCenter.x - 6}px`,
        '--start-y': `${rCenter.y - 6}px`,
        '--end-x': `${tCenter.x - 6}px`,
        '--end-y': `${tCenter.y - 6}px`,
        animation: 'travel 1s forwards ease-in-out',
        backgroundColor: NODES[source].color,
        boxShadow: `0 0 10px ${NODES[source].color}`
      });
      setBlocked(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePacket]);

  // Render SVG connecting lines
  const renderLines = () => {
    return (
      <svg className="connection-lines">
        <line x1="50%" y1="20%" x2="20%" y2="70%" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="5,5" />
        <line x1="50%" y1="20%" x2="50%" y2="70%" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="5,5" />
        <line x1="50%" y1="20%" x2="80%" y2="70%" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="5,5" />
      </svg>
    );
  };

  return (
    <div className="network-map" ref={ref}>
      {/* SVG Lines */}
      {renderLines()}

      {/* Router */}
      <div className="node" style={{ '--node-color': 'var(--color-router)' }} ref={routerRef}>
        <div className="node-icon-wrapper router">
          {blocked ? <ShieldAlert size={48} color="var(--color-error)" /> : <ShieldCheck size={48} />}
          {blocked && <div className="blocked-indicator">X</div>}
        </div>
        <div className="node-info">
          <div className="node-name">Core Router</div>
          <div className="node-ip">Gateway</div>
        </div>
      </div>

      {/* Client Nodes */}
      <div className="nodes-container">
        {Object.entries(NODES).map(([id, data]) => {
          const Icon = data.icon;
          return (
            <div key={id} className="node" style={{ '--node-color': data.color }} ref={nodeRefs[id]}>
              <div className="node-icon-wrapper">
                <Icon />
              </div>
              <div className="node-info">
                <div className="node-name">{data.label}</div>
                <div className="node-ip">{subnets[id]}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Animated Packet */}
      {showPacket && (
        <div className={`packet visible`} style={packetStyle} />
      )}
    </div>
  );
});

export default NetworkMap;
