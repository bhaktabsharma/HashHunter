import { useCallback, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, FileUp, Hash as HashIcon, Trash2, UploadCloud } from 'lucide-react';
import clsx from 'clsx';
import {
  HASH_ALGORITHMS,
  computeHashes,
  type HashAlgorithmId,
} from '../../crypto/hashAlgorithms';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';
import { formatBytes } from '../../utils/format';
import { downloadTextFile, toCsv } from '../../utils/download';

type Mode = 'text' | 'file';

interface FileResult {
  id: string;
  name: string;
  size: number;
  hashes: Record<HashAlgorithmId, string>;
}

const DEFAULT_ALGORITHMS: HashAlgorithmId[] = ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'];
const LARGE_FILE_WARNING_BYTES = 150 * 1024 * 1024; // 150 MB

export function HashGenerator() {
  const [mode, setMode] = useState<Mode>('text');
  const [selected, setSelected] = useState<Set<HashAlgorithmId>>(new Set(DEFAULT_ALGORITHMS));

  // Text mode state
  const [text, setText] = useState('');
  const [textResults, setTextResults] = useState<Record<HashAlgorithmId, string> | null>(null);
  const [textBusy, setTextBusy] = useState(false);

  // File mode state
  const [files, setFiles] = useState<FileResult[]>([]);
  const [fileBusy, setFileBusy] = useState(false);
  const [fileWarning, setFileWarning] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const algorithmList = useMemo(() => Array.from(selected), [selected]);
  const inputBytes = useMemo(() => new TextEncoder().encode(text).length, [text]);

  function toggleAlgorithm(id: HashAlgorithmId) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function hashText() {
    if (!text || algorithmList.length === 0) return;
    setTextBusy(true);
    try {
      const data = new TextEncoder().encode(text);
      const result = await computeHashes(algorithmList, data);
      setTextResults(result);
    } finally {
      setTextBusy(false);
    }
  }

  async function processFiles(fileList: FileList) {
    if (algorithmList.length === 0) return;
    const incoming = Array.from(fileList);
    const tooLarge = incoming.find((f) => f.size > LARGE_FILE_WARNING_BYTES);
    setFileWarning(
      tooLarge
        ? `"${tooLarge.name}" is large (${formatBytes(tooLarge.size)}). This phase hashes files on the main thread, so the interface may pause briefly — chunked Web Worker hashing for large files is planned for the File Integrity module.`
        : null,
    );

    setFileBusy(true);
    try {
      for (const file of incoming) {
        const buffer = new Uint8Array(await file.arrayBuffer());
        const hashes = await computeHashes(algorithmList, buffer);
        setFiles((prev) => [
          ...prev,
          { id: `${file.name}-${file.size}-${crypto.randomUUID()}`, name: file.name, size: file.size, hashes },
        ]);
      }
    } finally {
      setFileBusy(false);
    }
  }

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragActive(false);
      if (event.dataTransfer.files.length > 0) {
        void processFiles(event.dataTransfer.files);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [algorithmList],
  );

  function exportResults(format: 'txt' | 'csv') {
    if (mode === 'text' && textResults) {
      if (format === 'txt') {
        const content = algorithmList.map((id) => `${id}: ${textResults[id]}`).join('\n');
        downloadTextFile('hashhunter-hashes.txt', content);
      } else {
        const rows = [['algorithm', 'hash'], ...algorithmList.map((id) => [id, textResults[id]])];
        downloadTextFile('hashhunter-hashes.csv', toCsv(rows), 'text/csv');
      }
      return;
    }

    if (mode === 'file' && files.length > 0) {
      if (format === 'txt') {
        const content = files
          .map((f) => [`${f.name} (${formatBytes(f.size)})`, ...algorithmList.map((id) => `  ${id}: ${f.hashes[id]}`)].join('\n'))
          .join('\n\n');
        downloadTextFile('hashhunter-file-hashes.txt', content);
      } else {
        const rows = [
          ['file', 'size_bytes', ...algorithmList],
          ...files.map((f) => [f.name, String(f.size), ...algorithmList.map((id) => f.hashes[id])]),
        ];
        downloadTextFile('hashhunter-file-hashes.csv', toCsv(rows), 'text/csv');
      }
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Hash Generator</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Generate cryptographic hashes from text or files using one or more algorithms at once.
        </p>
      </header>

      <div className="flex w-fit rounded-xl border border-black/5 p-1 dark:border-white/5">
        {(['text', 'file'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={clsx(
              'rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors',
              mode === m
                ? 'bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/15 dark:text-brand-blue'
                : 'text-ink-secondary hover:bg-black/[0.03] dark:text-ink-secondary-dark',
            )}
          >
            {m === 'text' ? 'Text' : 'File'}
          </button>
        ))}
      </div>

      <section className="glass-panel p-5">
        <h2 className="mb-3 text-sm font-semibold">Algorithms</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {HASH_ALGORITHMS.map((algo) => (
            <label
              key={algo.id}
              className={clsx(
                'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors',
                selected.has(algo.id)
                  ? 'border-brand-blue/40 bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/10 dark:text-brand-blue'
                  : 'border-black/5 hover:bg-black/[0.02] dark:border-white/5 dark:hover:bg-white/[0.03]',
              )}
            >
              <input
                type="checkbox"
                checked={selected.has(algo.id)}
                onChange={() => toggleAlgorithm(algo.id)}
                className="accent-brand-blue"
              />
              <span className="font-mono text-xs font-medium">{algo.label}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-secondary dark:text-ink-secondary-dark">
          {algorithmList.length} selected · native algorithms run via the Web Crypto API; others
          run via the audited @noble/hashes library.
        </p>
      </section>

      {mode === 'text' ? (
        <section className="glass-panel space-y-4 p-5">
          <textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setTextResults(null);
            }}
            placeholder="Type or paste text to hash…"
            rows={5}
            className="mono-output w-full resize-y rounded-xl border border-black/5 bg-black/[0.02] p-3 outline-none focus:border-brand-blue/40 dark:border-white/5 dark:bg-white/[0.03]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary dark:text-ink-secondary-dark">
            <span>
              {text.length} characters · {formatBytes(inputBytes)} (UTF-8)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setText('');
                  setTextResults(null);
                }}
                className="rounded-lg border border-black/5 px-3 py-1.5 font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={!text || algorithmList.length === 0 || textBusy}
                onClick={() => void hashText()}
                className="flex items-center gap-1.5 rounded-lg bg-brand-blue-deep px-3 py-1.5 font-medium text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
              >
                <HashIcon size={13} />
                {textBusy ? 'Hashing…' : 'Generate hashes'}
              </button>
            </div>
          </div>

          {textResults && (
            <div className="space-y-2 border-t border-black/5 pt-4 dark:border-white/5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Results</h3>
                <div className="flex gap-2">
                  <CopyButton
                    label="Copy all"
                    value={algorithmList.map((id) => `${id}: ${textResults[id]}`).join('\n')}
                  />
                  <button
                    type="button"
                    onClick={() => exportResults('txt')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                  >
                    <Download size={13} /> TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => exportResults('csv')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                  >
                    <Download size={13} /> CSV
                  </button>
                </div>
              </div>
              {algorithmList.map((id) => (
                <div
                  key={id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-black/5 bg-black/[0.015] px-3 py-2 dark:border-white/5 dark:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink-secondary dark:text-ink-secondary-dark">
                      {id}
                    </p>
                    <p className="mono-output truncate">{textResults[id]}</p>
                  </div>
                  <CopyButton value={textResults[id]} />
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={clsx(
              'glass-panel flex flex-col items-center justify-center gap-2 border-2 border-dashed p-10 text-center transition-colors',
              dragActive ? 'border-brand-blue bg-brand-blue-soft/60' : 'border-black/10 dark:border-white/10',
            )}
          >
            <UploadCloud size={28} className="text-brand-blue-deep dark:text-brand-blue" />
            <p className="text-sm font-medium">Drag and drop files here</p>
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
              or
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="ml-1 font-medium text-brand-blue-deep underline-offset-2 hover:underline dark:text-brand-blue"
              >
                browse your files
              </button>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(event) => {
                if (event.target.files) void processFiles(event.target.files);
                event.target.value = '';
              }}
            />
          </div>

          {fileWarning && (
            <div className="flex items-start gap-2 rounded-xl border border-brand-yellow/40 bg-brand-yellow-soft px-3 py-2 text-xs dark:border-brand-yellow/20 dark:bg-brand-yellow/10">
              <AlertTriangle size={14} className="mt-0.5 shrink-0 text-ink-secondary" />
              <span>{fileWarning}</span>
            </div>
          )}

          {fileBusy && (
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">Processing…</p>
          )}

          {files.length === 0 ? (
            <EmptyState
              icon={FileUp}
              title="No files hashed yet"
              description="Add one or more files above. Each file is hashed entirely in your browser — nothing is uploaded."
            />
          ) : (
            <div className="glass-panel space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{files.length} file(s)</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => exportResults('txt')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                  >
                    <Download size={13} /> TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => exportResults('csv')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                  >
                    <Download size={13} /> CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiles([])}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-white/5 dark:hover:bg-red-500/10"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                </div>
              </div>
              {files.map((f) => (
                <div key={f.id} className="rounded-xl border border-black/5 p-3 dark:border-white/5">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-medium">{f.name}</p>
                    <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                      {formatBytes(f.size)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    {algorithmList.map((id) => (
                      <div key={id} className="flex items-center justify-between gap-2">
                        <span className="w-24 shrink-0 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                          {id}
                        </span>
                        <span className="mono-output min-w-0 flex-1 truncate">{f.hashes[id]}</span>
                        <CopyButton value={f.hashes[id]} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
