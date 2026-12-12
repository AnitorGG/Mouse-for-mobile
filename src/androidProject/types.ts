export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'properties' | 'toml' | 'markdown' | 'yaml';
  category: 'Gradle & Build' | 'Manifest & Resources' | 'Accessibility & Overlay' | 'Model & Storage' | 'Compose UI';
  summary: string;
  content: string;
}
