import { Check, Code2, Copy, Download, FileCode2, FolderTree, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { downloadAndroidProjectZip } from '../utils/downloadAndroidZip';

interface AndroidFile {
  path: string;
  content: string;
}

export function AndroidSourceExplorer() {
  const [files, setFiles] = useState<AndroidFile[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetch('/api/android-files')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.files)) {
          setFiles(data.files);
          const defaultFile =
            data.files.find((f: AndroidFile) => f.path.endsWith('HomeDashboardScreen.kt')) ||
            data.files[0];
          if (defaultFile) setSelectedPath(defaultFile.path);
        }
      })
      .catch(() => {});
  }, []);

  const activeFile = files.find((f) => f.path === selectedPath) || null;

  async function handleCopy() {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0F1E3D] flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[#1557B8]" />
            <span>Native Android Project (Kotlin · Jetpack Compose · Material 3 · Firebase)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete modular MVVM Android Studio source tree ready for Gradle build, Signed Release APK, and Play Store AAB export.
          </p>
        </div>

        <button
          type="button"
          disabled={downloading}
          onClick={async () => {
            setDownloading(true);
            try {
              await downloadAndroidProjectZip();
            } finally {
              setDownloading(false);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F58232] hover:bg-[#e17022] text-white text-xs font-bold transition-colors shrink-0 disabled:opacity-60 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Preparing ZIP...' : 'Download Android Project ZIP'}</span>
        </button>
      </div>

      {/* Build & Signing Instructions */}
      <div className="bg-white rounded-2xl p-5 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0F1E3D]">
          <Terminal className="w-4 h-4 text-[#1557B8]" />
          <span>Android Studio & Release APK / AAB Commands</span>
        </div>
        <div className="bg-[#0F1E3D] text-blue-100 rounded-xl p-3.5 text-xs font-mono space-y-1 overflow-x-auto">
          <div># 1. Add your Firebase app/google-services.json and open in Android Studio</div>
          <div>./gradlew installDebug &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;# Install debug build on Android emulator/device</div>
          <div>./gradlew assembleRelease &nbsp;&nbsp;# Generate signed APK (app/build/outputs/apk/release/app-release.apk)</div>
          <div>./gradlew bundleRelease &nbsp;&nbsp;&nbsp;&nbsp;# Generate Play Store AAB (app/build/outputs/bundle/release/app-release.aab)</div>
        </div>
      </div>

      {/* File Tree + Code Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0F1E3D] pb-1">
            <FolderTree className="w-4 h-4 text-[#1557B8]" />
            <span>Project Files ({files.length})</span>
          </div>
          <div className="space-y-1 max-h-[520px] overflow-y-auto">
            {files.map((f) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setSelectedPath(f.path)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer ${
                  selectedPath === f.path
                    ? 'bg-[#1557B8] text-white font-semibold'
                    : 'text-slate-700 hover:bg-[#F4F7FC]'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{f.path}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 bg-[#0B1426] text-slate-100 rounded-2xl p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="text-xs font-mono text-orange-300 truncate">
              {activeFile?.path || 'Select a file'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="text-xs font-mono leading-relaxed overflow-auto max-h-[520px] pt-3 text-slate-200">
            <code>{activeFile?.content || ''}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
