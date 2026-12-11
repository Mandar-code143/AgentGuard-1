import { Link } from 'react-router';
import { ShieldCheck } from 'lucide-react';

const FullLogo = () => {
  return (
    <Link to="/" className="flex items-center gap-2.5 overflow-hidden group">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.18)] transition-colors group-hover:bg-cyan-500/20">
        <ShieldCheck className="size-4.5" />
      </div>
      <div className="flex flex-col leading-none hide-menu min-w-0">
        <span className="text-sm font-bold tracking-wider text-foreground">
          AGENT<span className="text-cyan-400">GUARD</span>
        </span>
        <span className="text-[9.5px] font-medium tracking-wide text-muted-foreground mt-0.5 whitespace-nowrap">
          AI Governance • SecOps
        </span>
      </div>
    </Link>
  );
};

export default FullLogo;
