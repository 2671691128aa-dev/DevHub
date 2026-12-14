import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Command, Sparkles } from 'lucide-react';
import { ToolCard } from '@/components/shared/ToolCard';
import { tools, iconMap } from '@/data';
import { ROUTES, EXTERNAL_LINKS } from '@/constants';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { RecentTools } from '@/components/dashboard/RecentTools';
import { QuickActions } from '@/components/dashboard/QuickActions';
import type { LucideIcon } from 'lucide-react';

const featuredToolIds = [
  'ai-chat',
  'code-review',
  'json-formatter',
  'regex-tester',
  'markdown-editor',
  'base64',
];
const featuredTools = featuredToolIds
  .map((id) => tools.find((tool) => tool.id === id))
  .filter((tool): tool is (typeof tools)[number] => Boolean(tool));

export function HomePage() {
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] lg:items-stretch">
        <div className="flex flex-col justify-center py-2 lg:py-5">
          <div className="border-accent/20 bg-accent/5 mb-4 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium text-accent">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            面向开发者的 AI 工作台
          </div>
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-text-primary sm:text-4xl lg:text-[2.75rem]">
            开发工作，从这里提速。
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
            把 AI 助手和常用开发工具放在同一个工作台，少切换窗口，多专注解决问题。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.TOOLS_AI_CHAT}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white shadow-sm outline-none transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
            >
              <Bot aria-hidden="true" className="h-4 w-4" />
              打开 AI 助手
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              to={ROUTES.TOOLS}
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary focus-visible:outline-offset-2"
            >
              浏览全部工具
            </Link>
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs text-text-muted">
            <Command aria-hidden="true" className="h-3.5 w-3.5" />
            使用快捷键{' '}
            <kbd className="rounded border border-border bg-bg-secondary px-1.5 py-0.5 font-mono text-[10px]">
              ⌘ K
            </kbd>{' '}
            随时搜索工具
          </p>
        </div>

        <Link
          to={ROUTES.TOOLS_AI_CHAT}
          className="hover:border-accent/40 group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-bg-secondary p-6 transition-colors sm:p-7"
        >
          <div
            aria-hidden="true"
            className="bg-accent/10 pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full blur-3xl transition-transform duration-500 group-hover:scale-125"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div className="bg-accent/10 flex h-11 w-11 items-center justify-center rounded-xl text-accent">
              <Bot aria-hidden="true" className="h-5 w-5" />
            </div>
            <span className="bg-bg-primary/70 rounded-full border border-border px-2.5 py-1 text-[11px] text-text-muted">
              多模型 · Agent 工具调用
            </span>
          </div>
          <div className="relative mt-10">
            <p className="text-xs font-medium text-accent">AI 开发助手</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-text-primary">
              从问题到可执行的下一步
            </h2>
            <div className="mt-4 flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors group-hover:text-accent">
              开始对话{' '}
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              />
            </div>
          </div>
        </Link>
      </section>

      <section aria-label="使用概览">
        <StatsGrid />
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-accent">DEVHUB TOOLKIT</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-text-primary">
              常用工具
            </h2>
            <p className="mt-1 text-sm text-text-muted">从 AI 代码审查到日常数据处理，按需打开。</p>
          </div>
          <Link
            to={ROUTES.TOOLS}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-text-secondary transition-colors hover:text-accent"
          >
            全部工具 <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => {
            const Icon = (iconMap[tool.icon] ?? Bot) as LucideIcon;
            return <ToolCard key={tool.id} tool={tool} icon={Icon} />;
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RecentTools />
        <QuickActions />
      </section>

      <footer className="flex flex-col gap-3 border-t border-border pt-5 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>© 2026 DevHub</span>
        <a
          href={EXTERNAL_LINKS.GITHUB}
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit transition-colors hover:text-text-primary"
        >
          在 GitHub 查看项目
        </a>
      </footer>
    </main>
  );
}
