import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { ANDROID_PROJECT_FILES, downloadAndroidStudioZip } from '../androidProject';

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* System Architecture Overview */}
      <section className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 lg:p-8">
        <h2 className="text-xl font-semibold text-white tracking-tight">
          On-Device Android Architecture
        </h2>
        <p className="text-sm text-zinc-400 mt-2 max-w-3xl leading-relaxed">
          Virtual Mouse runs entirely on the local Android phone with zero external PC receivers, Bluetooth HID profiles, or Wi-Fi sockets. It pairs two standard Android APIs—WindowManager overlays and AccessibilityService gesture dispatch—strictly within Android&rsquo;s documented security boundaries.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-zinc-800 rounded-xl p-5 bg-[#0D0D0F]">
            <div className="text-xs font-mono text-zinc-500">01. Cursor Overlay Layer</div>
            <h3 className="text-sm font-semibold text-white mt-2">
              Non-Touchable Pointer Window
            </h3>
            <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
              Added via <span className="font-mono text-zinc-300">TYPE_APPLICATION_OVERLAY</span> with <span className="font-mono text-zinc-300">FLAG_NOT_TOUCHABLE | FLAG_NOT_FOCUSABLE</span>. Because the pointer never intercepts touches, gestures dispatched at its tip land cleanly on the underlying app.
            </p>
          </div>

          <div className="border border-zinc-800 rounded-xl p-5 bg-[#0D0D0F]">
            <div className="text-xs font-mono text-zinc-500">02. Control Panel Layer</div>
            <h3 className="text-sm font-semibold text-white mt-2">
              Movable Multi-Touch Touchpad
            </h3>
            <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
              Rendered with <span className="font-mono text-zinc-300">FLAG_NOT_FOCUSABLE</span> so keyboard focus in underlying apps stays intact. Captures 1-finger movement, 1-finger tap/double-tap, 2-finger scroll, 2-finger right-click tap, drag-lock, minimize/expand, and alpha transparency.
            </p>
          </div>

          <div className="border border-zinc-800 rounded-xl p-5 bg-[#0D0D0F]">
            <div className="text-xs font-mono text-zinc-500">03. Accessibility Engine</div>
            <h3 className="text-sm font-semibold text-white mt-2">
              Real Gesture Injection
            </h3>
            <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
              <span className="font-mono text-zinc-300">VirtualMouseAccessibilityService</span> executes taps, chained double-taps, 620ms long-presses, API 26+ <span className="font-mono text-zinc-300">willContinue</span> drag strokes, and scaled vertical swipes through <span className="font-mono text-zinc-300">dispatchGesture()</span>.
            </p>
          </div>
        </div>
      </section>

      {/* Honest Android Right-Click & Security Limitations */}
      <section className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 lg:p-8">
        <h2 className="text-lg font-semibold text-white tracking-tight">
          Right-Click Behavior &amp; Android Security Boundaries
        </h2>
        <p className="text-sm text-zinc-400 mt-1.5 max-w-3xl leading-relaxed">
          Android intentionally blocks third-party apps from synthesizing hardware <span className="font-mono text-zinc-300">MotionEvent.BUTTON_SECONDARY</span> packets without root or external USB/Bluetooth HID hardware. Virtual Mouse handles right-click transparently without bypassing OS security.
        </p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-3 pr-4 font-medium">Interaction</th>
                <th className="py-3 px-4 font-medium">Android API Strategy</th>
                <th className="py-3 pl-4 font-medium">Platform Limitation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
              <tr>
                <td className="py-3.5 pr-4 font-medium text-white">
                  Right Click (Supported Views)
                </td>
                <td className="py-3.5 px-4 font-mono text-zinc-300">
                  node.performAction(ACTION_CONTEXT_CLICK)
                </td>
                <td className="py-3.5 pl-4 text-zinc-400">
                  Opens native context menus in browsers, editors, and views that register Android context-click listeners.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-white">
                  Right Click Fallback
                </td>
                <td className="py-3.5 px-4 font-mono text-zinc-300">
                  dispatchGesture(longPress 600ms)
                </td>
                <td className="py-3.5 pl-4 text-zinc-400">
                  Triggers Android long-press sheets (launcher icons, list rows, images, links). Views with neither context-click nor long-click ignore it.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-white">
                  Drag and Drop
                </td>
                <td className="py-3.5 px-4 font-mono text-zinc-300">
                  StrokeDescription(willContinue = true)
                </td>
                <td className="py-3.5 pl-4 text-zinc-400">
                  Supported on Android 8.0+ (API 26+). Interrupted automatically if the user physically touches the screen mid-drag.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-white">
                  Protected System Dialogs
                </td>
                <td className="py-3.5 px-4 font-mono text-zinc-300">
                  OS Tapjacking Protection
                </td>
                <td className="py-3.5 pl-4 text-zinc-400">
                  Android blocks overlay gestures on permission prompts, package installers, lock screens, and <span className="font-mono">FLAG_SECURE</span> banking views.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Permissions Disclosure Table */}
      <section className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 lg:p-8">
        <h2 className="text-lg font-semibold text-white tracking-tight">
          Manifest Permissions &amp; Rationale
        </h2>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {[
            {
              perm: 'SYSTEM_ALERT_WINDOW',
              desc: 'Draws the on-screen pointer and movable floating touchpad over other apps via WindowManager.',
            },
            {
              perm: 'BIND_ACCESSIBILITY_SERVICE',
              desc: 'Grants canPerformGestures and window inspection to inject real clicks, scrolls, drags, and context actions.',
            },
            {
              perm: 'FOREGROUND_SERVICE_SPECIAL_USE',
              desc: 'Required on Android 14+ (API 34+) to keep the floating overlay controller alive while switching apps.',
            },
            {
              perm: 'POST_NOTIFICATIONS',
              desc: 'Android 13+ runtime permission to display the persistent quick-return overlay notification.',
            },
            {
              perm: 'VIBRATE',
              desc: 'Optional haptic confirmation on left click, right click, and drag-lock state transitions.',
            },
            {
              perm: 'RECEIVE_BOOT_COMPLETED',
              desc: 'Aligns floating overlay state after reboot when the user explicitly enables Start on Boot.',
            },
          ].map((item) => (
            <div
              key={item.perm}
              className="p-4 rounded-xl border border-zinc-800 bg-[#0D0D0F]"
            >
              <div className="font-mono text-white font-medium">{item.perm}</div>
              <p className="text-zinc-400 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const BuildGuideView: React.FC = () => {
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);

  const workflowContent =
    ANDROID_PROJECT_FILES.find(
      (f) => f.path === '.github/workflows/android-release.yml'
    )?.content ?? '';

  const handleCopyWorkflow = async () => {
    try {
      await navigator.clipboard.writeText(workflowContent);
      setCopiedWorkflow(true);
      window.setTimeout(() => setCopiedWorkflow(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      <section className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <h2 className="text-xl font-semibold text-white tracking-tight">
              Android Studio Build &amp; Real-Device Testing Guide
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Compatible with Android Studio Ladybug+ and physical devices running Android 8.0 (API 26) through Android 15 (API 35).
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadAndroidStudioZip()}
            className="h-10 px-4 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Download Android Project (.zip)
          </button>
        </div>

        <ol className="mt-6 space-y-6">
          {[
            {
              step: '01. Import into Android Studio',
              detail:
                'Download VirtualMouse-AndroidStudio.zip, extract it, and choose File → Open in Android Studio selecting the VirtualMouse directory. Gradle automatically syncs AGP 8.7.3, Kotlin 2.0.21, Jetpack Compose BOM 2024.12.01, and DataStore Preferences.',
            },
            {
              step: '02. Connect a Real Android 8+ Phone',
              detail:
                'Enable Developer Options on your phone (Settings → About Phone → tap Build Number 7 times), toggle USB Debugging ON, connect over USB, and accept the RSA debugging prompt on the phone screen.',
            },
            {
              step: '03. Build & Install APK',
              detail:
                'Select your physical Android device in Android Studio and click Run (app), or build from terminal with ./gradlew assembleDebug && adb install -r app/build/outputs/apk/debug/app-debug.apk.',
            },
            {
              step: '04. Grant Transparent System Permissions',
              detail:
                'Launch Virtual Mouse on the phone. Tap "Allow Overlay" to grant Display Over Other Apps, then tap "Enable Accessibility" → Installed Apps → Virtual Mouse → toggle ON. On Android 13–15 sideloaded APKs, if the Accessibility switch is grayed out, open App Info → ⋮ (top right) → Allow restricted settings first.',
            },
            {
              step: '05. Verify Real Device Interactions',
              detail:
                'Return to the home screen or open Chrome / Settings. Move the cursor via the floating touchpad, verify single tap, double tap, hold long-press, Scroll ↑/↓, two-finger scroll, Drag Lock reordering on the launcher, left-handed button swap, transparency slider, and panel minimize/expand.',
            },
          ].map((item) => (
            <li
              key={item.step}
              className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-3 pb-6 border-b border-zinc-800/70 last:border-b-0 last:pb-0"
            >
              <div className="text-sm font-semibold text-white">{item.step}</div>
              <p className="text-sm text-zinc-400 leading-relaxed">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 lg:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight">
              Publish Automatically to GitHub Releases
            </h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              GitHub only shows the <strong>Run workflow</strong> button when <span className="font-mono text-zinc-300">.github/workflows/android-release.yml</span> sits at your repository root on the default branch (<span className="font-mono text-zinc-300">main</span>). Web file uploads often skip hidden dot-folders like <span className="font-mono text-zinc-300">.github</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyWorkflow}
            className="h-9 px-3.5 rounded-lg border border-zinc-700 bg-zinc-900 text-xs font-medium text-white hover:border-zinc-500 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copiedWorkflow ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied Workflow YAML
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Workflow YAML
              </>
            )}
          </button>
        </div>

        <div className="p-4 rounded-xl border border-zinc-800 bg-[#0D0D0F] text-xs text-zinc-300 space-y-2 leading-relaxed">
          <div className="font-semibold text-white">
            If you don&rsquo;t see the &ldquo;Run workflow&rdquo; button on GitHub:
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-zinc-400">
            <li>
              Click <strong className="text-zinc-200">Copy Workflow YAML</strong> above.
            </li>
            <li>
              In your GitHub repo, click <strong className="text-zinc-200">Add file → Create new file</strong> and enter the exact path <span className="font-mono text-white">.github/workflows/android-release.yml</span>.
            </li>
            <li>
              Paste the YAML, commit directly to <span className="font-mono text-white">main</span>, then open <strong className="text-zinc-200">Actions → Build &amp; Publish Android Release → Run workflow</strong>.
            </li>
          </ol>
        </div>

        <pre className="p-4 rounded-xl border border-zinc-800 bg-[#09090B] text-xs font-mono text-zinc-200 overflow-x-auto leading-6">
{`cd VirtualMouse
git init
git add -A
git commit -m "Release Virtual Mouse v1.0.0"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/VirtualMouse.git
git push -u origin main
git tag v1.0.0
git push origin v1.0.0`}
        </pre>
      </section>
    </div>
  );
};
