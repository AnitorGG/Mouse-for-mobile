import JSZip from 'jszip';
import { AndroidProjectFile } from './types';
import { GRADLE_AND_DOCS_FILES } from './gradleFiles';
import { MANIFEST_AND_RESOURCES_FILES } from './manifestAndResources';
import { CORE_SERVICE_FILES } from './coreServiceFiles';
import { UI_AND_ACTIVITY_FILES } from './uiAndActivityFiles';

export type { AndroidProjectFile };

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  ...MANIFEST_AND_RESOURCES_FILES,
  ...CORE_SERVICE_FILES,
  ...UI_AND_ACTIVITY_FILES,
  ...GRADLE_AND_DOCS_FILES,
];

export async function downloadAndroidStudioZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('VirtualMouse');
  if (!root) return;

  for (const file of ANDROID_PROJECT_FILES) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'VirtualMouse-AndroidStudio.zip';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}
