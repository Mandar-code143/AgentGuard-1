import { useState, useMemo } from 'react';
import { Bot, FileCheck2, Search as SearchIcon, ShieldAlert, LayoutDashboard } from 'lucide-react';
import SimpleBar from 'simplebar-react';
import SidebarContent from '../../vertical/sidebar/sidebaritems';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router';
import { useAgentGuard } from '@/hooks/use-agentguard';

interface SearchResult {
  name: string;
  subtitle: string;
  url: string;
  category: 'Page' | 'Agent' | 'Policy' | 'Threat';
}

function Search() {
  const [query, setQuery] = useState('');
  const { state } = useAgentGuard();

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const pageResults: SearchResult[] = [];
    SidebarContent.forEach((section) => {
      section.items?.forEach((item) => {
        if (item.url && item.name.toLowerCase().includes(q)) {
          pageResults.push({
            name: item.name,
            subtitle: section.heading ?? 'Navigation',
            url: item.url,
            category: 'Page',
          });
        }
      });
    });

    const agentResults: SearchResult[] = state.agents
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((a) => ({
        name: `${a.name} (${a.id})`,
        subtitle: `${a.department} • ${a.status}`,
        url: '/agents',
        category: 'Agent',
      }));

    const policyResults: SearchResult[] = state.policies
      .filter((p) => p.name.toLowerCase().includes(q) || p.resource.toLowerCase().includes(q))
      .slice(0, 4)
      .map((p) => ({
        name: p.name,
        subtitle: `${p.decision} • ${p.resource}`,
        url: '/policies',
        category: 'Policy',
      }));

    const threatResults: SearchResult[] = state.threats
      .filter((t) => t.title.toLowerCase().includes(q) || t.affectedAgentName.toLowerCase().includes(q))
      .slice(0, 3)
      .map((t) => ({
        name: t.title,
        subtitle: `${t.severity} • ${t.affectedAgentName}`,
        url: '/threats',
        category: 'Threat',
      }));

    return [...pageResults, ...agentResults, ...policyResults, ...threatResults];
  }, [query, state.agents, state.policies, state.threats]);

  const getIcon = (cat: SearchResult['category']) => {
    if (cat === 'Agent') return <Bot className="size-4 text-cyan-400 shrink-0" />;
    if (cat === 'Policy') return <FileCheck2 className="size-4 text-emerald-400 shrink-0" />;
    if (cat === 'Threat') return <ShieldAlert className="size-4 text-red-400 shrink-0" />;
    return <LayoutDashboard className="size-4 text-muted-foreground shrink-0" />;
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center relative w-72 lg:w-80 mx-auto">
        <SearchIcon
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          placeholder="Search agents, policies, threats..."
          className="rounded-md pl-9! h-8 text-xs bg-muted/40 border-border"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {Boolean(query.trim()) && (
        <div className="absolute w-96 bg-popover rounded-md top-10 z-30 start-0 shadow-xl border border-border">
          <SimpleBar className="max-h-72 p-3">
            {results.length > 0 ? (
              results.map((item, i) => (
                <Link
                  key={i}
                  to={item.url}
                  onClick={() => setQuery('')}
                  className="p-2 mb-1 last:mb-0 flex items-center gap-3 text-sm rounded-md hover:bg-primary/10 w-full overflow-hidden transition-colors"
                >
                  {getIcon(item.category)}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-foreground truncate">{item.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {item.category} • {item.subtitle}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-muted-foreground">
                No matching agents, policies, or pages found.
              </div>
            )}
          </SimpleBar>
        </div>
      )}
    </div>
  );
}

export default Search;
