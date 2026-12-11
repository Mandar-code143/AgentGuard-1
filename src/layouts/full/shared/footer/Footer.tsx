import { Link } from 'react-router';

export default function Footer() {
  return (
    <div className="flex md:flex-row flex-col items-center justify-between gap-3 text-center border-t border-border pt-4">
      <p className="text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">AGENTGUARD</span> — AI Governance &amp;
        Security Operations • Every Agent. Every Action. Under Control.
      </p>

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>Demo Environment (Simulated Telemetry)</span>
        <span>•</span>
        <a
          href="https://shadcndashboard.dev/"
          target="_blank"
          rel="noreferrer"
          className="hover:text-primary transition-colors"
        >
          Shadcn Dashboard
        </a>
        <span>•</span>
        <Link to="/settings" className="hover:text-primary transition-colors">
          Settings
        </Link>
      </div>
    </div>
  );
}
