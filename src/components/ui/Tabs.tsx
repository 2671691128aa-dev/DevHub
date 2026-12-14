import { cn } from '@/utils/cn';

interface TabsProps {
  tabs: { id: string; label: string }[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

function Tabs({ tabs, activeId, onChange, className }: TabsProps) {
  return (
    <div className={cn('flex items-center gap-1 border-b border-border', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          aria-pressed={activeId === tab.id}
          className={cn(
            'relative shrink-0 rounded-t-md px-4 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
            activeId === tab.id ? 'text-text-primary' : 'text-text-muted hover:text-text-secondary',
          )}
        >
          {tab.label}
          {activeId === tab.id && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-accent" />
          )}
        </button>
      ))}
    </div>
  );
}

export { Tabs };
