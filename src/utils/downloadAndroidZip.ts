import JSZip from 'jszip';

export async function downloadAndroidProjectZip(): Promise<void> {
  try {
    const res = await fetch('/api/export-android-zip', {
      credentials: 'same-origin',
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/zip')) {
      const blob = await res.blob();
      triggerBlobDownload(blob, 'HemTech-Android-Project.zip');
      return;
    }
  } catch {
    // Fall back to JSON + client-side JSZip generation
  }

  const filesRes = await fetch('/api/android-files', {
    credentials: 'same-origin',
  });
  if (!filesRes.ok) {
    throw new Error('Unable to fetch Android source files.');
  }
  const data = (await filesRes.json()) as { files?: { path: string; content: string }[] };
  if (!Array.isArray(data.files) || data.files.length === 0) {
    throw new Error('No Android source files returned.');
  }

  const zip = new JSZip();
  const root = zip.folder('HemTech-Android');
  for (const file of data.files) {
    root?.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  triggerBlobDownload(blob, 'HemTech-Android-Project.zip');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
