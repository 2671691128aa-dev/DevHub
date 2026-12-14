import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = '搜索工具...',
  label = '搜索工具',
}: SearchInputProps) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={label}
      type="search"
      prefix={<Search className="h-4 w-4" />}
      suffix={
        value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="清除搜索"
            className="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-offset-0"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        ) : undefined
      }
    />
  );
}
