import { AndroidProjectFile } from './types';

export const MANIFEST_AND_RESOURCES_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    category: 'Manifest & Resources',
    summary: 'Declares overlay, accessibility service, foreground service, vibration, and boot receiver.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Floating cursor and touchpad overlay above other apps -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />

    <!-- Keep overlay service responsive on Android 8+ and Android 14+ -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />

    <!-- Optional runtime notification permission on Android 13+ (API 33+) -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Optional haptic confirmation on clicks and drag-lock -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- Optional start-on-boot preference handling -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_cursor_arrow"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_cursor_arrow"
        android:supportsRtl="true"
        android:theme="@style/Theme.VirtualMouse">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.VirtualMouse">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Real Android Accessibility Service performing dispatchGesture() -->
        <service
            android:name=".accessibility.VirtualMouseAccessibilityService"
            android:exported="false"
            android:foregroundServiceType="specialUse"
            android:label="@string/accessibility_service_label"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="On-device accessibility virtual mouse cursor and floating touchpad overlay" />
        </service>

        <!-- Restores floating overlay state after device reboot when Start on Boot is enabled -->
        <receiver
            android:name=".receiver.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" />
            </intent-filter>
        </receiver>

    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/xml/accessibility_service_config.xml',
    language: 'xml',
    category: 'Manifest & Resources',
    summary: 'Enables canPerformGestures and interactive window inspection for real pointer clicks.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged|typeWindowContentChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows|flagReportViewIds"
    android:canPerformGestures="true"
    android:canRetrieveWindowContent="true"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="100"
    android:settingsActivity="com.virtualmouse.app.MainActivity" />
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    category: 'Manifest & Resources',
    summary: 'User-facing labels and transparent Accessibility Service permission disclosure.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Virtual Mouse</string>
    <string name="accessibility_service_label">Virtual Mouse Controller</string>
    <string name="accessibility_service_description">Allows Virtual Mouse to perform real taps, double-clicks, long presses, drags, scrolling, and context-menu actions at the on-screen cursor position. Virtual Mouse does not collect, store, or transmit your screen contents or personal data.</string>
    <string name="notification_channel_name">Virtual Mouse Overlay</string>
    <string name="notification_channel_desc">Keeps the floating on-screen cursor and touchpad active across apps.</string>
    <string name="notification_title">Virtual Mouse Active</string>
    <string name="notification_body">Floating cursor ready. Tap to open controller settings.</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    category: 'Manifest & Resources',
    summary: 'Pure black-and-white monochrome window theme matching the Compose UI.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.VirtualMouse" parent="android:Theme.Material.NoActionBar">
        <item name="android:statusBarColor">#000000</item>
        <item name="android:navigationBarColor">#000000</item>
        <item name="android:windowBackground">#000000</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_cursor_arrow.xml',
    language: 'xml',
    category: 'Manifest & Resources',
    summary: 'High-contrast monochrome vector pointer icon used for the app launcher and notifications.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="32dp"
    android:height="32dp"
    android:viewportWidth="32"
    android:viewportHeight="32">
    <path
        android:fillColor="#FFFFFF"
        android:strokeColor="#000000"
        android:strokeWidth="2.2"
        android:strokeLineJoin="round"
        android:pathData="M6,3 L6,25 L11.8,19.6 L15.9,28 L19.4,26.3 L15.3,17.9 L23.5,17.9 Z" />
</vector>
`,
  },
];
