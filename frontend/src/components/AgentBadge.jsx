/**
 * AgentBadge — Shows which specialist agent handled the response.
 * Detects agent from the response text prefix.
 */

const AGENT_CONFIG = {
  radiologist: {
    icon: '🫁',
    label: 'Radiologist',
    className: 'radiologist',
  },
  pathologist: {
    icon: '🧪',
    label: 'Pathologist',
    className: 'pathologist',
  },
  primary: {
    icon: '🩺',
    label: 'Primary Care',
    className: 'primary',
  },
};

export default function AgentBadge({ agentType = 'primary' }) {
  const cfg = AGENT_CONFIG[agentType] || AGENT_CONFIG.primary;

  return (
    <span className={`agent-badge ${cfg.className}`}>
      <span>{cfg.icon}</span>
      <span>{cfg.label}</span>
    </span>
  );
}
