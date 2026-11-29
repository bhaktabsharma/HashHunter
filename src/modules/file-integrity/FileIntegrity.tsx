import { useMemo, useRef, useState } from 'react';
import { CheckCircle2, FileSearch, Trash2, UploadCloud, XCircle } from 'lucide-react';
import clsx from 'clsx';
import { computeHashes, type HashAlgorithmId } from '../../crypto/hashAlgorithms';
import { findDuplicates, verifyChecksum, buildJsonManifest, type FileRecord } from '../../algorithms/fileIntegrity';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';
import { downloadTextFile, toCsv } from '../../utils/download';
import { formatBytes } from '../../utils/format';

const ALGORITHMS: HashAlgorithmId[] = ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'];
const PRIMARY_ALGORITHM: HashAlgorithmId = 'SHA-256';

export function FileIntegrity() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [selectedAlgorithms, setSelectedAlgorithms] = useState<Set<HashAlgorithmId>>(
    new Set(['SHA-256']),
  );
  const [busy, setBusy] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [expectedChecksum, setExpectedChecksum] = useState('');
  const [verifyFileId, setVerifyFileId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const algorithmList = useMemo(() => Array.from(selectedAlgorithms), [selectedAlgorithms]);
  const duplicates = useMemo(
    () => (selectedAlgorithms.has(PRIMARY_ALGORITHM) ? findDuplicates(files, PRIMARY_ALGORITHM) : []),
    [files, selectedAlgorithms],
  );
  const duplicateHashSet = useMemo(() => new Set(duplicates.map((d) => d.hash)), [duplicates]);

  async function processFiles(fileList: FileList) {
    if (algorithmList.length === 0) return;
    setBusy(true);
    try {
      for (const file of Array.from(fileList)) {
        const buffer = new Uint8Array(await file.arrayBuffer());
        const hashes = await computeHashes(algorithmList, buffer);
        setFiles((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            lastModified: file.lastModified,
            hashes: hashes as FileRecord['hashes'],
          },
        ]);
      }
    } finally {
      setBusy(false);
    }
  }

  function toggleAlgorithm(id: HashAlgorithmId) {
    setSelectedAlgorithms((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function exportManifest(format: 'txt' | 'csv' | 'json') {
    if (files.length === 0) return;
    if (format === 'json') {
      downloadTextFile(
        'hashhunter-manifest.json',
        buildJsonManifest(files.map((f) => ({ name: f.name, size: f.size, lastModified: f.lastModified, hashes: f.hashes }))),
        'application/json',
      );
    } else if (format === 'csv') {
      const rows = [
        ['file', 'size_bytes', 'last_modified', ...algorithmList],
        ...files.map((f) => [
          f.name,
          String(f.size),
          new Date(f.lastModified).toISOString(),
          ...algorithmList.map((id) => f.hashes[id] ?? ''),
        ]),
      ];
      downloadTextFile('hashhunter-manifest.csv', toCsv(rows), 'text/csv');
    } else {
      const content = files
        .map((f) =>
          [`${f.name} (${formatBytes(f.size)})`, ...algorithmList.map((id) => `  ${id}: ${f.hashes[id]}`)].join('\n'),
        )
        .join('\n\n');
      downloadTextFile('hashhunter-manifest.txt', content);
    }
  }

  const verifyTarget = files.find((f) => f.id === verifyFileId) ?? files[0];
  const verifyStatus = verifyTarget
    ? verifyChecksum(verifyTarget.hashes[PRIMARY_ALGORITHM] ?? '', expectedChecksum)
    : 'unknown';

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">File Integrity</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Checksum files, verify against an expected digest, and find duplicates within a
          batch — all processed locally.
        </p>
      </header>

      <section className="glass-panel space-y-3 p-5">
        <h2 className="text-sm font-semibold">Algorithms</h2>
        <div className="flex flex-wrap gap-2">
          {ALGORITHMS.map((id) => (
            <label
              key={id}
              className={clsx(
                'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors',
                selectedAlgorithms.has(id)
                  ? 'border-brand-blue/40 bg-brand-blue-soft text-brand-blue-deep dark:bg-brand-blue/10 dark:text-brand-blue'
                  : 'border-black/5 hover:bg-black/[0.02] dark:border-white/5 dark:hover:bg-white/[0.03]',
              )}
            >
              <input
                type="checkbox"
                checked={selectedAlgorithms.has(id)}
                onChange={() => toggleAlgorithm(id)}
                className="accent-brand-blue"
              />
              <span className="font-mono text-xs font-medium">{id}</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
          Duplicate detection and single-hash verification use {PRIMARY_ALGORITHM} — enable it
          above for those features.
        </p>
      </section>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files.length > 0) void processFiles(e.dataTransfer.files);
        }}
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

      {busy && <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">Processing…</p>}

      {files.length === 0 ? (
        <EmptyState
          icon={FileSearch}
          title="No files checked yet"
          description="Add one or more files above to compute checksums, verify against an expected value, and spot duplicates."
        />
      ) : (
        <>
          {selectedAlgorithms.has(PRIMARY_ALGORITHM) && (
            <section className="glass-panel space-y-3 p-5">
              <h2 className="text-sm font-semibold">Verify against an expected checksum</h2>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={verifyTarget?.id}
                  onChange={(event) => setVerifyFileId(event.target.value)}
                  className="rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
                >
                  {files.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={expectedChecksum}
                  onChange={(event) => setExpectedChecksum(event.target.value)}
                  placeholder={`Paste expected ${PRIMARY_ALGORITHM} checksum…`}
                  className="mono-output min-w-0 flex-1 rounded-lg border border-black/5 bg-black/[0.02] px-2 py-1.5 text-sm outline-none dark:border-white/5 dark:bg-white/[0.03]"
                />
                {expectedChecksum.trim() && (
                  <span
                    className={clsx(
                      'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                      verifyStatus === 'match'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
                    )}
                  >
                    {verifyStatus === 'match' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                    {verifyStatus === 'match' ? 'Match' : 'Mismatch'}
                  </span>
                )}
              </div>
            </section>
          )}

          {duplicates.length > 0 && (
            <section className="glass-panel space-y-2 p-5">
              <h2 className="text-sm font-semibold">
                {duplicates.length} duplicate group(s) found (by {PRIMARY_ALGORITHM})
              </h2>
              {duplicates.map((group) => (
                <div key={group.hash} className="rounded-xl border border-brand-yellow/40 bg-brand-yellow-soft px-3 py-2 text-xs dark:border-brand-yellow/20 dark:bg-brand-yellow/10">
                  <p className="mono-output mb-1 truncate font-medium">{group.hash}</p>
                  <p>{group.files.map((f) => f.name).join(', ')}</p>
                </div>
              ))}
            </section>
          )}

          <section className="glass-panel space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{files.length} file(s)</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => exportManifest('txt')}
                  className="rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                >
                  TXT
                </button>
                <button
                  type="button"
                  onClick={() => exportManifest('csv')}
                  className="rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                >
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => exportManifest('json')}
                  className="rounded-lg border border-black/5 px-2.5 py-1.5 text-xs font-medium hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
                >
                  JSON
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
            {files.map((file) => (
              <div
                key={file.id}
                className={clsx(
                  'rounded-xl border p-3',
                  file.hashes[PRIMARY_ALGORITHM] && duplicateHashSet.has(file.hashes[PRIMARY_ALGORITHM])
                    ? 'border-brand-yellow/40 dark:border-brand-yellow/20'
                    : 'border-black/5 dark:border-white/5',
                )}
              >
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                    {formatBytes(file.size)} · {new Date(file.lastModified).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  {algorithmList.map((id) => (
                    <div key={id} className="flex items-center justify-between gap-2">
                      <span className="w-20 shrink-0 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                        {id}
                      </span>
                      <span className="mono-output min-w-0 flex-1 truncate text-xs">{file.hashes[id]}</span>
                      <CopyButton value={file.hashes[id] ?? ''} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
