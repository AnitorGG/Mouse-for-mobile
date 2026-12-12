import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Search } from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidProjectFile,
  downloadAndroidStudioZip,
} from '../androidProject';

const CATEGORIES: AndroidProjectFile['category'][] = [
  'Manifest & Resources',
  'Accessibility & Overlay',
  'Model & Storage',
  'Compose UI',
  'Gradle & Build',
];

export const SourceCodeExplorer: React.FC = () => {
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/virtualmouse/app/accessibility/GestureDispatcher.kt'
  );
  const [query, setQuery] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [query]);

  const activeFile = useMemo(() => {
    return (
      ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) ??
      filteredFiles[0] ??
      ANDROID_PROJECT_FILES[0]
    );
  }, [selectedPath, filteredFiles]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard blocked in restricted frames
    }
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadAndroidStudioZip();
    } finally {
      window.setTimeout(() => setDownloading(false), 600);
    }
  };

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile.content]);

  return (
    <div className="border border-zinc-800 bg-[#111113] rounded-2xl overflow-hidden">
      {/* Top Toolbar */}
      <div className="px-6 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">
            Android Studio Project Source
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {ANDROID_PROJECT_FILES.length} files · Kotlin 2.0 · Jetpack Compose · Android 8.0–15 (API 26–35)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="h-9 px-3.5 rounded-lg border border-zinc-700 bg-zinc-900 text-xs font-medium text-white hover:border-zinc-500 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copiedPath === activeFile.path ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy File
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloading}
            className="h-9 px-4 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Packaging...' : 'Download ZIP'}
          </button>
        </div>
      </div>

      {/* Two-Pane Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] min-h-[640px]">
        {/* Left Sidebar File Tree */}
        <aside className="border-b lg:border-b-0 lg:border-r border-zinc-800 bg-[#0D0D0F] flex flex-col">
          <div className="p-3 border-b border-zinc-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter Kotlin, XML, Gradle..."
                className="w-full h-9 pl-8 pr-3 rounded-lg border border-zinc-800 bg-[#141417] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-5 max-h-[640px]">
            {filteredFiles.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                No files match &ldquo;{query}&rdquo;.
              </div>
            ) : (
              CATEGORIES.map((category) => {
                const group = filteredFiles.filter((f) => f.category === category);
                if (group.length === 0) return null;
                return (
                  <div key={category}>
                    <div className="px-2 pb-1.5 text-[11px] font-medium text-zinc-500">
                      {category}
                    </div>
                    <div className="space-y-0.5">
                      {group.map((file) => {
                        const fileName = file.path.split('/').pop() ?? file.path;
                        const isSelected = file.path === activeFile.path;
                        return (
                          <button
                            key={file.path}
                            type="button"
                            onClick={() => setSelectedPath(file.path)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center gap-2 ${
                              isSelected
                                ? 'bg-white text-black font-semibold'
                                : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                            }`}
                          >
                            <FileCode2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-black' : 'text-zinc-500'
                              }`}
                            />
                            <span className="truncate">{fileName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Source Viewer */}
        <div className="flex flex-col min-w-0 bg-[#09090B]">
          <div className="px-5 py-3 border-b border-zinc-800 bg-[#0D0D0F] flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-mono text-white truncate">
                VirtualMouse/{activeFile.path}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">{activeFile.summary}</div>
            </div>
            <div className="text-xs font-mono tabular-nums text-zinc-500 shrink-0">
              {lines.length} lines
            </div>
          </div>

          <div className="flex-1 overflow-auto max-h-[620px] p-4">
            <pre className="text-xs font-mono leading-6 text-zinc-200">
              <code>
                {lines.map((line, index) => (
                  <div key={index} className="flex hover:bg-zinc-900/60 px-2 rounded">
                    <span className="w-10 shrink-0 select-none text-right pr-4 text-zinc-600 tabular-nums">
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
