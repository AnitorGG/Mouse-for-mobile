import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadAndroidStudioZip } from './androidProject';
import { ArchitectureView, BuildGuideView } from './components/ArchitectureAndBuildView';
import { InteractivePhoneWorkbench } from './components/InteractivePhoneWorkbench';
import { SourceCodeExplorer } from './components/SourceCodeExplorer';
import { DEFAULT_MOUSE_SETTINGS, MouseSettings } from './types/mouse';

type TabKey = 'simulator' | 'source' | 'architecture' | 'build';

const STORAGE_KEY = 'virtual_mouse_settings_v1';

function loadSavedSettings(): MouseSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MOUSE_SETTINGS;
    return { ...DEFAULT_MOUSE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_MOUSE_SETTINGS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('simulator');
  const [settings, setSettings] = useState<MouseSettings>(loadSavedSettings);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  const handleDownloadProject = async () => {
    setIsExporting(true);
    try {
      await downloadAndroidStudioZip();
    } finally {
      window.setTimeout(() => setIsExporting(false), 600);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/90 bg-[#09090B]/90 backdrop-blur-md">
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Virtual Mouse
          </button>

          {/* Zone 2: 4 clean single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                ['simulator', 'Interactive Device'],
                ['source', 'Source Code'],
                ['architecture', 'Architecture'],
                ['build', 'Build Guide'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b ${
                  activeTab === key
                    ? 'text-white border-white'
                    : 'text-zinc-400 border-transparent hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadProject}
              disabled={isExporting}
              className="h-9 px-4 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? 'Exporting...' : 'Download Project'}
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-zinc-800/80 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          {(
            [
              ['simulator', 'Interactive Device'],
              ['source', 'Source Code'],
              ['architecture', 'Architecture'],
              ['build', 'Build Guide'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`py-1.5 whitespace-nowrap shrink-0 border-b ${
                activeTab === key
                  ? 'text-white border-white'
                  : 'text-zinc-400 border-transparent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-6 py-8 lg:py-10">
        {/* Compact Editorial Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              On-device Android Virtual Mouse controller
            </h1>
            <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
              Control your own Android phone with a floating pointer, movable multi-touch touchpad, and real AccessibilityService gestures—no PC receiver, Wi-Fi, or Bluetooth required.
            </p>
          </div>
          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2 shrink-0">
            <span>Kotlin &amp; Jetpack Compose</span>
            <span aria-hidden="true">·</span>
            <span>Android 8.0+ (API 26–35)</span>
            <span aria-hidden="true">·</span>
            <span>AccessibilityService + WindowManager</span>
          </div>
        </div>

        {activeTab === 'simulator' && (
          <InteractivePhoneWorkbench
            settings={settings}
            onUpdateSettings={setSettings}
          />
        )}
        {activeTab === 'source' && <SourceCodeExplorer />}
        {activeTab === 'architecture' && <ArchitectureView />}
        {activeTab === 'build' && <BuildGuideView />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-800/80 py-6">
        <div className="max-w-[1380px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
          <span>Virtual Mouse · Complete Android Studio Project &amp; Interactive Simulator</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('source')}
              className="hover:text-white transition-colors"
            >
              Browse Kotlin Source
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('build')}
              className="hover:text-white transition-colors"
            >
              Android Build Instructions
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
