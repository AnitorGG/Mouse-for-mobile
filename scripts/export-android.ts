import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { ANDROID_PROJECT_FILES } from "../src/androidProject/index.ts";

const outputRoot = resolve("android");
for (const file of ANDROID_PROJECT_FILES) {
  const destination = resolve(outputRoot, file.path);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, file.content, "utf8");
}
console.log(`Exported ${ANDROID_PROJECT_FILES.length} Android project files to ${outputRoot}`);
