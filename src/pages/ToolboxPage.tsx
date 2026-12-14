import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Search, Star, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { ToolCard } from '@/components/shared/ToolCard';
import { SearchInput } from '@/components/shared/SearchInput';
import { tools, categories, iconMap } from '@/data';
import { useFavoriteStore } from '@/store/useFavoriteStore';
import type { ToolCategory } from '@/types/tool';
import { ROUTES } from '@/constants/routes';

const filterTabs = [
  { id: 'all', label: '全部工具' },
  { id: 'favorites', label: '收藏' },
  ...categories.map((c) => ({ id: c.id, label: c.name })),
];

export function ToolboxPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const activeCategory: ToolCategory | 'all' | 'favorites' =
    searchParams.get('filter') === 'favorites'
      ? 'favorites'
      : categories.some((category) => category.id === categoryParam)
        ? (categoryParam as ToolCategory)
        : 'all';
  const favoriteIds = useFavoriteStore((s) => s.favoriteIds);

  const setActiveCategory = (id: ToolCategory | 'all' | 'favorites') => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('category');
    nextParams.delete('filter');
    if (id === 'favorites') nextParams.set('filter', 'favorites');
    else if (id !== 'all') nextParams.set('category', id);
    setSearchParams(nextParams, { replace: true });
  };

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      // Category filter
      let matchCategory: boolean;
      if (activeCategory === 'all') {
        matchCategory = true;
      } else if (activeCategory === 'favorites') {
        matchCategory = favoriteIds.includes(tool.id);
      } else {
        matchCategory = tool.category === activeCategory;
      }

      // Search filter
      const query = searchQuery.trim().toLocaleLowerCase();
      const matchSearch =
        !query ||
        tool.name.toLocaleLowerCase().includes(query) ||
        tool.description.toLocaleLowerCase().includes(query) ||
        tool.tags.some((t) => t.toLocaleLowerCase().includes(query));

      return matchCategory && matchSearch;
    });
  }, [searchQuery, activeCategory, favoriteIds]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-accent">DEVHUB TOOLKIT</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            {activeCategory === 'favorites' ? (
              <span className="flex items-center gap-2">
                <Star aria-hidden="true" className="h-6 w-6 text-warning" />
                我的收藏
              </span>
            ) : (
              '工具中心'
            )}
          </h1>
          <p className="mt-2 text-sm text-text-muted">找到趁手的工具，把时间留给真正重要的工作。</p>
        </div>
        <div className="w-full sm:max-w-sm">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="搜索名称、功能或关键词..."
          />
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Tabs
          tabs={filterTabs}
          activeId={activeCategory}
          onChange={(id) => setActiveCategory(id as ToolCategory | 'all' | 'favorites')}
          className="min-w-max"
        />
      </div>

      {/* Tools Grid */}
      <div className="mt-4" aria-live="polite">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-text-muted" role="status">
            {searchQuery.trim()
              ? `找到 ${filteredTools.length} 个结果`
              : `显示 ${filteredTools.length} 个工具`}
          </p>
          {(searchQuery || activeCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="text-xs font-medium text-text-muted transition-colors hover:text-accent"
            >
              清除筛选
            </button>
          )}
        </div>
        {filteredTools.length > 0 ? (
          <motion.div layout className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AnimatePresence>
              {filteredTools.map((tool) => {
                const Icon = iconMap[tool.icon] ?? Wrench;
                return (
                  <motion.div
                    key={tool.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.16 }}
                  >
                    <ToolCard tool={tool} icon={Icon} />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-tertiary text-text-secondary">
              {activeCategory === 'favorites' ? (
                <Star className="h-6 w-6" />
              ) : (
                <Search className="h-6 w-6" />
              )}
            </div>
            <h3 className="mt-3 text-base font-medium text-text-primary">
              {activeCategory === 'favorites' ? '暂无收藏工具' : '没有找到匹配的工具'}
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-text-muted">
              {activeCategory === 'favorites' ? '浏览工具时点击星标即可收藏' : '试试其他关键词'}
            </p>
            {activeCategory === 'favorites' ? (
              <Link
                to={ROUTES.TOOLS}
                onClick={() => setActiveCategory('all')}
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover"
              >
                浏览全部工具 <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => setSearchQuery('')}
              >
                清除搜索
              </Button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
