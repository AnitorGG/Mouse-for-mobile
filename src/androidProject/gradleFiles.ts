import { AndroidProjectFile } from './types';

export const GRADLE_AND_DOCS_FILES: AndroidProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    category: 'Gradle & Build',
    summary: 'Root Gradle settings configuring repositories and the :app module.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "VirtualMouse"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    category: 'Gradle & Build',
    summary: 'Top-level Gradle build file declaring Android, Kotlin, and Compose plugins.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    category: 'Gradle & Build',
    summary: 'JVM memory tuning, AndroidX enforcement, and official Kotlin code style.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    language: 'toml',
    category: 'Gradle & Build',
    summary: 'Version catalog pinning AGP 8.7.3, Kotlin 2.0.21, Compose BOM, and DataStore.',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
datastorePreferences = "1.1.1"
coroutines = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-runtime-compose = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastorePreferences" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    category: 'Gradle & Build',
    summary: 'App module build config targeting Android 8.0 (API 26) through Android 15 (API 35).',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.virtualmouse.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.virtualmouse.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.coroutines.android)
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'properties',
    category: 'Gradle & Build',
    summary: 'Keep rules for AccessibilityService, BroadcastReceiver, and DataStore models.',
    content: `# Preserve Android components declared in AndroidManifest.xml
-keep class com.virtualmouse.app.accessibility.VirtualMouseAccessibilityService { *; }
-keep class com.virtualmouse.app.receiver.BootReceiver { *; }
-keep class com.virtualmouse.app.model.** { *; }
`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    category: 'Gradle & Build',
    summary: 'Complete Android Studio build instructions, permission flow, and device testing guide.',
    content: `# Virtual Mouse — On-Device Android Controller

Virtual Mouse lets you control **the same Android device on which it is installed** using an on-screen pointer, movable touchpad, and floating overlay controller. No PC receiver, no Bluetooth, and no Wi-Fi connection is required.

## Requirements

- **Android Studio**: Ladybug (2024.2.1) or newer
- **JDK**: 17 (bundled with Android Studio)
- **Target Device**: Real Android phone or tablet running **Android 8.0 (API 26) or newer**
- **Gradle**: Sync automatically via Android Studio (or \`./gradlew assembleDebug\`)

## Build & Install Steps

1. Extract this project archive and open the \`VirtualMouse\` folder in **Android Studio**.
2. Wait for Gradle Sync to download Compose BOM, DataStore, and AndroidX dependencies.
3. Enable **Developer Options** and **USB Debugging** on your Android phone.
4. Connect your phone via USB, select it in the Android Studio device dropdown, and click **Run (app)**.

## First-Run Permission Setup (Required by Android)

Virtual Mouse strictly respects Android's security model and never bypasses OS restrictions. On first launch:

1. **Display Over Other Apps (\`SYSTEM_ALERT_WINDOW\`)**: Tap **Grant Overlay** in the app to open Android's system overlay settings and enable **Virtual Mouse**.
2. **Accessibility Service (\`BIND_ACCESSIBILITY_SERVICE\`)**: Tap **Enable Accessibility** -> Installed Apps -> **Virtual Mouse** -> toggle ON.
   - *Android 13+ Sideloaded APK Note*: If Android restricts accessibility for a manually installed APK, open **App Info -> ⋮ (top-right menu) -> Allow restricted settings**, then enable the Accessibility Service.
3. **Notifications (\`POST_NOTIFICATIONS\`, Android 13+)**: Optional but recommended so the persistent foreground notification keeps the floating cursor responsive and gives quick show/hide access.

## Right-Click & Android Limitations

Android's Accessibility API does not allow third-party apps to inject hardware \`MotionEvent.BUTTON_SECONDARY\` mouse packets without root or USB HID. Virtual Mouse implements the closest native Android equivalent:

1. **Context Click Action**: Inspects the \`AccessibilityNodeInfo\` under the cursor for \`ACTION_CONTEXT_CLICK\` (supported by browsers, editors, and desktop-aware apps).
2. **Long-Press Fallback**: Dispatches a real 600ms \`AccessibilityService.dispatchGesture()\` long-press at the cursor position to open native Android context menus, popup sheets, and text selection handles.
3. **Protected System Surfaces**: Android intentionally blocks accessibility gesture injection on secure windows (\`FLAG_SECURE\`), lock screens, and certain permission confirmation dialogs to prevent tapjacking.

## Automated GitHub Releases (APK)

This repository includes \`.github/workflows/android-release.yml\`. Push your repo to GitHub and push a version tag to automatically build and publish the Android APK to **GitHub Releases**:

\`\`\`bash
git init
git add .
git commit -m "Initial Virtual Mouse release"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/VirtualMouse.git
git push -u origin main
git tag v1.0.0
git push origin v1.0.0
\`\`\`
`,
  },
  {
    path: '.github/workflows/android-release.yml',
    language: 'yaml',
    category: 'Gradle & Build',
    summary: 'GitHub Actions workflow that builds the Android APK and publishes it directly to GitHub Releases.',
    content: `name: Build & Publish Android Release

on:
  workflow_dispatch:
    inputs:
      release_tag:
        description: "Release tag name (e.g. v1.0.0)"
        required: true
        default: "v1.0.0"
  push:
    branches:
      - main
      - master
    tags:
      - "v*.*.*"

permissions:
  contents: write

jobs:
  release-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Detect Android project directory
        id: locate
        run: |
          if [ -f "settings.gradle.kts" ]; then
            echo "dir=." >> "\$GITHUB_OUTPUT"
          elif [ -f "VirtualMouse/settings.gradle.kts" ]; then
            echo "dir=VirtualMouse" >> "\$GITHUB_OUTPUT"
          else
            echo "Could not find settings.gradle.kts in repo root or VirtualMouse/"
            exit 1
          fi

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.11.1

      - name: Build Android APK
        working-directory: \${{ steps.locate.outputs.dir }}
        run: gradle assembleDebug assembleRelease

      - name: Collect APK files
        id: tag
        run: |
          PROJECT_DIR="\${{ steps.locate.outputs.dir }}"
          if [ "\${GITHUB_EVENT_NAME}" = "workflow_dispatch" ]; then
            TAG="\${{ github.event.inputs.release_tag }}"
          elif [[ "\${GITHUB_REF}" == refs/tags/* ]]; then
            TAG="\${GITHUB_REF_NAME}"
          else
            TAG="v1.0.0-build-\${GITHUB_RUN_NUMBER}"
          fi
          echo "name=\${TAG}" >> "\$GITHUB_OUTPUT"
          mkdir -p release-assets
          cp "\${PROJECT_DIR}/app/build/outputs/apk/debug/app-debug.apk" "release-assets/VirtualMouse-\${TAG}-debug.apk"
          if [ -f "\${PROJECT_DIR}/app/build/outputs/apk/release/app-release-unsigned.apk" ]; then
            cp "\${PROJECT_DIR}/app/build/outputs/apk/release/app-release-unsigned.apk" "release-assets/VirtualMouse-\${TAG}-release-unsigned.apk"
          fi

      - name: Upload APK build artifact
        uses: actions/upload-artifact@v4
        with:
          name: VirtualMouse-APK
          path: release-assets/*.apk

      - name: Publish GitHub Release
        if: github.event_name == 'workflow_dispatch' || startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          tag_name: \${{ steps.tag.outputs.name }}
          name: Virtual Mouse \${{ steps.tag.outputs.name }}
          generate_release_notes: true
          files: release-assets/*.apk
`,
  },
];
