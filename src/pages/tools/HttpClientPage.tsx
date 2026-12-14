import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Clock3,
  Copy,
  Globe,
  History,
  LoaderCircle,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { ToolPageHeader } from '@/components/shared/ToolPageHeader';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { toast } from '@/lib/toast';

type KeyValueRow = { id: string; key: string; value: string };
type ResponseTab = 'body' | 'headers';

interface HttpResponse {
  status: number;
  statusText: string;
  duration: number;
  size: number;
  body: string;
  headers: [string, string][];
}

interface RequestHistoryItem {
  method: string;
  url: string;
  status: number | null;
  requestedAt: number;
}

const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const responseTabs: { id: ResponseTab; label: string }[] = [
  { id: 'body', label: '响应正文' },
  { id: 'headers', label: '响应头' },
];
const historyStorageKey = 'devhub-http-request-history';
const defaultUrl = 'https://jsonplaceholder.typicode.com/todos/1';

function createRow(key = '', value = ''): KeyValueRow {
  return { id: crypto.randomUUID(), key, value };
}

function encodeShellArgument(value: string) {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

function formatResponseBody(body: string, contentType: string | null) {
  if (!body || !contentType?.includes('json')) return body;

  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

function formatRequestError(error: unknown) {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return '请求已取消或超过 30 秒，服务端可能仍在处理该请求。';
  }

  if (error instanceof TypeError) {
    return '浏览器无法读取该接口的响应。请检查 URL、网络连接或目标服务的 CORS 设置。';
  }

  return error instanceof Error ? error.message : '请求失败，请检查参数后重试。';
}

function KeyValueEditor({
  title,
  rows,
  onChange,
  addLabel,
}: {
  title: string;
  rows: KeyValueRow[];
  onChange: (rows: KeyValueRow[]) => void;
  addLabel: string;
}) {
  const updateRow = (id: string, field: 'key' | 'value', value: string) => {
    onChange(rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-medium text-text-primary">{title}</h2>
        <button
          type="button"
          onClick={() => onChange([...rows, createRow()])}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-primary"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      </div>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center gap-2">
            <input
              aria-label={`${title}名称`}
              value={row.key}
              onChange={(event) => updateRow(row.id, 'key', event.target.value)}
              placeholder="名称"
              className="h-9 min-w-0 flex-1 rounded-md border border-border bg-bg-tertiary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-accent"
            />
            <input
              aria-label={`${title}值`}
              value={row.value}
              onChange={(event) => updateRow(row.id, 'value', event.target.value)}
              placeholder="值"
              className="h-9 min-w-0 flex-[1.4] rounded-md border border-border bg-bg-tertiary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-accent"
            />
            <button
              type="button"
              onClick={() => onChange(rows.filter((entry) => entry.id !== row.id))}
              aria-label={`删除${title}行`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-primary"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HttpClientPage() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState(defaultUrl);
  const [params, setParams] = useState<KeyValueRow[]>([]);
  const [headers, setHeaders] = useState<KeyValueRow[]>([createRow('Accept', 'application/json')]);
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<HttpResponse | null>(null);
  const [responseTab, setResponseTab] = useState<ResponseTab>('body');
  const [requestError, setRequestError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [history, setHistory] = useLocalStorage<RequestHistoryItem[]>(historyStorageKey, []);

  const hasBody = method !== 'GET' && method !== 'HEAD';
  const requestUrl = useMemo(() => {
    try {
      const nextUrl = new URL(url.trim());
      if (nextUrl.protocol !== 'http:' && nextUrl.protocol !== 'https:') return '';
      params.forEach(({ key, value }) => {
        if (key.trim()) nextUrl.searchParams.set(key.trim(), value);
      });
      return nextUrl.toString();
    } catch {
      return '';
    }
  }, [url, params]);

  const updateHistory = (item: RequestHistoryItem) => {
    setHistory((previous) => [item, ...previous.filter((entry) => entry.url !== item.url || entry.method !== item.method)].slice(0, 8));
  };

  const sendRequest = async () => {
    if (!requestUrl) {
      setRequestError('请输入完整的 HTTP 或 HTTPS 地址。');
      return;
    }

    const requestHeaders = new Headers();
    try {
      headers.forEach(({ key, value }) => {
        if (key.trim()) requestHeaders.set(key.trim(), value);
      });
    } catch {
      setRequestError('请求头格式无效，请检查名称和值。');
      return;
    }

    if (hasBody && body.trim() && !requestHeaders.has('Content-Type')) {
      requestHeaders.set('Content-Type', 'application/json');
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);
    const startTime = performance.now();
    setIsSending(true);
    setRequestError('');
    setResponse(null);

    try {
      const result = await fetch(requestUrl, {
        method,
        headers: requestHeaders,
        body: hasBody && body ? body : undefined,
        signal: controller.signal,
        credentials: 'omit',
      });
      const rawBody = method === 'HEAD' ? '' : await result.text();
      const duration = performance.now() - startTime;
      const responseHeaders = [...result.headers.entries()].sort(([left], [right]) =>
        left.localeCompare(right),
      );
      const nextResponse: HttpResponse = {
        status: result.status,
        statusText: result.statusText,
        duration,
        size: new Blob([rawBody]).size,
        body: formatResponseBody(rawBody, result.headers.get('content-type')),
        headers: responseHeaders,
      };

      setResponse(nextResponse);
      setResponseTab('body');
      updateHistory({ method, url: requestUrl, status: result.status, requestedAt: Date.now() });
    } catch (error) {
      const message = formatRequestError(error);
      setRequestError(message);
      updateHistory({ method, url: requestUrl, status: null, requestedAt: Date.now() });
    } finally {
      window.clearTimeout(timeoutId);
      abortControllerRef.current = null;
      setIsSending(false);
    }
  };

  const cancelRequest = () => abortControllerRef.current?.abort();

  const copyResponse = async () => {
    if (!response?.body) return;

    try {
      await navigator.clipboard.writeText(response.body);
      toast.success('响应正文已复制');
    } catch {
      toast.error('复制失败，请检查浏览器剪贴板权限');
    }
  };

  const copyCurl = async () => {
    const parts = [`curl -X ${method}`, encodeShellArgument(requestUrl || url.trim())];
    headers
      .filter((header) => header.key.trim())
      .forEach((header) => parts.push(`-H ${encodeShellArgument(`${header.key.trim()}: ${header.value}`)}`));
    if (hasBody && body) parts.push(`--data-raw ${encodeShellArgument(body)}`);

    try {
      await navigator.clipboard.writeText(parts.join(' '));
      toast.success('cURL 命令已复制');
    } catch {
      toast.error('复制失败，请检查浏览器剪贴板权限');
    }
  };

  const restoreHistoryItem = (item: RequestHistoryItem) => {
    setMethod(item.method);
    setUrl(item.url);
    setParams([]);
    setRequestError('');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <ToolPageHeader
        icon={Globe}
        title="HTTP 请求调试"
        description="构建 REST 请求，检查接口响应。请求由当前浏览器发出，目标服务需要允许跨域访问。"
        actions={
          <Button variant="ghost" size="sm" onClick={copyCurl} disabled={!requestUrl}>
            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
            复制 cURL
          </Button>
        }
      />

      <section className="mt-6 rounded-xl border border-border bg-bg-secondary p-3 sm:p-4" aria-label="HTTP 请求配置">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            aria-label="请求方法"
            value={method}
            onChange={setMethod}
            options={methods.map((value) => ({ value, label: value }))}
            className="w-full sm:w-32"
          />
          <input
            aria-label="请求 URL"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !isSending) void sendRequest();
            }}
            placeholder="https://api.example.com/v1/resource"
            className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-bg-tertiary px-3 font-mono text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-accent"
          />
          {isSending ? (
            <Button variant="secondary" onClick={cancelRequest}>
              <X aria-hidden="true" className="h-4 w-4" />
              取消
            </Button>
          ) : (
            <Button onClick={() => void sendRequest()}>
              <Play aria-hidden="true" className="h-4 w-4" />
              发送
            </Button>
          )}
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <KeyValueEditor
              title="查询参数"
              rows={params}
              onChange={setParams}
              addLabel="添加参数"
            />
            <KeyValueEditor
              title="请求头"
              rows={headers}
              onChange={setHeaders}
              addLabel="添加请求头"
            />
            {hasBody && (
              <section>
                <label htmlFor="http-request-body" className="mb-2 block text-sm font-medium text-text-primary">
                  请求体
                </label>
                <textarea
                  id="http-request-body"
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder={'{\n  "name": "DevHub"\n}'}
                  spellCheck={false}
                  className="min-h-36 w-full resize-y rounded-lg border border-border bg-bg-tertiary p-3 font-mono text-xs leading-5 text-text-primary outline-none placeholder:text-text-muted focus:border-accent"
                />
              </section>
            )}
          </div>

          <section className="min-h-72 overflow-hidden rounded-lg border border-border bg-bg-primary" aria-label="请求响应">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-2">
              <div className="flex items-center gap-1" role="tablist" aria-label="响应内容类型">
                {responseTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={responseTab === tab.id}
                    onClick={() => setResponseTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
                      responseTab === tab.id
                        ? 'bg-bg-tertiary font-medium text-text-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'headers' && response && (
                      <span className="ml-1.5 text-text-muted">{response.headers.length}</span>
                    )}
                  </button>
                ))}
              </div>
              {response && (
                <div className="flex items-center gap-3 text-[11px] text-text-muted">
                  <span className={response.status < 400 ? 'text-success' : 'text-error'}>
                    {response.status} {response.statusText}
                  </span>
                  <span>{response.duration.toFixed(0)} ms</span>
                  <span>{response.size.toLocaleString()} B</span>
                  {responseTab === 'body' && (
                    <button
                      type="button"
                      onClick={() => void copyResponse()}
                      aria-label="复制响应正文"
                      className="rounded p-1 transition-colors hover:bg-bg-tertiary hover:text-text-primary"
                    >
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="min-h-64 p-3">
              {isSending ? (
                <div className="flex min-h-60 flex-col items-center justify-center gap-3 text-sm text-text-muted">
                  <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-accent" />
                  正在等待接口响应
                </div>
              ) : requestError ? (
                <div className="flex min-h-60 flex-col items-center justify-center gap-2 px-5 text-center">
                  <Activity aria-hidden="true" className="h-5 w-5 text-error" />
                  <p className="max-w-md text-sm leading-6 text-error">{requestError}</p>
                </div>
              ) : response ? (
                responseTab === 'body' ? (
                  <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap break-all font-mono text-xs leading-5 text-text-secondary">
                    {response.body || '接口没有返回响应正文。'}
                  </pre>
                ) : (
                  <div className="max-h-[34rem] space-y-2 overflow-auto">
                    {response.headers.length ? response.headers.map(([key, value]) => (
                      <div key={`${key}-${value}`} className="grid gap-1 border-b border-border/70 pb-2 text-xs sm:grid-cols-[minmax(8rem,0.8fr)_2fr]">
                        <span className="break-all font-medium text-text-primary">{key}</span>
                        <span className="break-all font-mono text-text-secondary">{value}</span>
                      </div>
                    )) : <p className="text-xs text-text-muted">浏览器未开放可读取的响应头。</p>}
                  </div>
                )
              ) : (
                <div className="flex min-h-60 flex-col items-center justify-center gap-2 text-center text-text-muted">
                  <Globe aria-hidden="true" className="h-5 w-5" />
                  <p className="text-sm">发送请求后，响应会显示在这里</p>
                  <p className="text-xs">当前示例会返回一条 JSON 数据</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="request-history-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="request-history-heading" className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            <History aria-hidden="true" className="h-4 w-4 text-text-muted" />
            最近请求
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-primary"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              清空历史
            </button>
          )}
        </div>
        {history.length ? (
          <div className="divide-y divide-border rounded-lg border border-border bg-bg-secondary">
            {history.map((item) => (
              <button
                key={`${item.method}-${item.url}-${item.requestedAt}`}
                type="button"
                onClick={() => restoreHistoryItem(item)}
                className="flex w-full flex-col gap-1 px-3 py-2.5 text-left transition-colors hover:bg-bg-tertiary sm:flex-row sm:items-center sm:gap-3"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent sm:w-28">
                  {item.status === null ? <Activity aria-hidden="true" className="h-3.5 w-3.5 text-error" /> : <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />}
                  {item.method}
                  {item.status !== null && <span className="font-normal text-text-muted">{item.status}</span>}
                </span>
                <span className="truncate font-mono text-xs text-text-secondary">{item.url}</span>
                <time className="shrink-0 text-[11px] text-text-muted sm:ml-auto">
                  {new Date(item.requestedAt).toLocaleTimeString()}
                </time>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border px-4 py-5 text-center text-xs text-text-muted">
            发送过的请求会保存在这台设备上
          </p>
        )}
      </section>
    </main>
  );
}
