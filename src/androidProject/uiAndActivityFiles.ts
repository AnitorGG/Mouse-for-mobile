import { AndroidProjectFile } from './types';

export const UI_AND_ACTIVITY_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/virtualmouse/app/ui/theme/Theme.kt',
    language: 'kotlin',
    category: 'Compose UI',
    summary: 'Pure monochrome black-and-white Jetpack Compose Material3 color scheme.',
    content: `package com.virtualmouse.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val MonochromeColorScheme = darkColorScheme(
    primary = Color(0xFFFFFFFF),
    onPrimary = Color(0xFF000000),
    secondary = Color(0xFFD4D4D8),
    onSecondary = Color(0xFF09090B),
    background = Color(0xFF09090B),
    onBackground = Color(0xFFFAFAFA),
    surface = Color(0xFF111113),
    onSurface = Color(0xFFFAFAFA),
    surfaceVariant = Color(0xFF18181B),
    onSurfaceVariant = Color(0xFFA1A1AA),
    outline = Color(0xFF27272A)
)

@Composable
fun VirtualMouseTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = MonochromeColorScheme,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/ui/screens/MainControllerScreen.kt',
    language: 'kotlin',
    category: 'Compose UI',
    summary: 'Primary black-and-white Virtual Mouse controller screen matching the exact requested layout.',
    content: `package com.virtualmouse.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.virtualmouse.app.accessibility.VirtualMouseAccessibilityService
import com.virtualmouse.app.model.MouseSettings
import com.virtualmouse.app.util.PermissionStatus

@Composable
fun MainControllerScreen(
    settings: MouseSettings,
    permissionStatus: PermissionStatus,
    onRequestOverlayPermission: () -> Unit,
    onRequestAccessibilityPermission: () -> Unit,
    onOpenSettings: () -> Unit,
    onToggleFloatingMode: () -> Unit
) {
    val service = VirtualMouseAccessibilityService.instance

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF09090B))
            .padding(horizontal = 20.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Header: [ VIRTUAL MOUSE ]
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, Color(0xFF27272A), RoundedCornerShape(12.dp))
                    .background(Color(0xFF111113), RoundedCornerShape(12.dp))
                    .padding(vertical = 14.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "VIRTUAL MOUSE",
                    color = Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 2.4.sp
                )
            }

            if (!permissionStatus.isReady) {
                Spacer(modifier = Modifier.height(12.dp))
                PermissionSetupCard(
                    permissionStatus = permissionStatus,
                    onRequestOverlay = onRequestOverlayPermission,
                    onRequestAccessibility = onRequestAccessibilityPermission
                )
            }
        }

        // Interactive Touchpad Surface
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(vertical = 16.dp)
                .border(1.dp, Color(0xFF27272A), RoundedCornerShape(20.dp))
                .background(Color(0xFF111113), RoundedCornerShape(20.dp))
                .pointerInput(Unit) {
                    detectDragGestures { change, dragAmount ->
                        change.consume()
                        service?.moveCursorFromActivity(dragAmount.x, dragAmount.y)
                    }
                }
                .pointerInput(Unit) {
                    detectTapGestures(
                        onTap = { service?.leftClickFromActivity() },
                        onDoubleTap = { service?.doubleClickFromActivity() },
                        onLongPress = { service?.longPressFromActivity() }
                    )
                },
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "TOUCHPAD",
                    color = Color(0xFFFAFAFA),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium,
                    letterSpacing = 2.sp
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "1-finger move · Tap click · Hold long-press",
                    color = Color(0xFF71717A),
                    fontSize = 12.sp
                )
            }
        }

        // Mouse Action Controls
        Column(modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                val leftLabel = if (settings.leftHandedMode) "RIGHT CLICK" else "LEFT CLICK"
                val rightLabel = if (settings.leftHandedMode) "LEFT CLICK" else "RIGHT CLICK"

                Button(
                    onClick = {
                        if (settings.leftHandedMode) service?.rightClickFromActivity()
                        else service?.leftClickFromActivity()
                    },
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color.White,
                        contentColor = Color.Black
                    )
                ) {
                    Text(leftLabel, fontWeight = FontWeight.SemiBold, letterSpacing = 1.sp)
                }

                OutlinedButton(
                    onClick = {
                        if (settings.leftHandedMode) service?.leftClickFromActivity()
                        else service?.rightClickFromActivity()
                    },
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp),
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, Color(0xFF3F3F46)),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                ) {
                    Text(rightLabel, fontWeight = FontWeight.Medium, letterSpacing = 1.sp)
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // [ SCROLL ↑ ] & [ SCROLL ↓ ]
            OutlinedButton(
                onClick = { service?.scrollFromActivity(scrollUp = true) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, Color(0xFF27272A)),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
            ) {
                Text("SCROLL ↑", letterSpacing = 1.5.sp)
            }

            Spacer(modifier = Modifier.height(8.dp))

            OutlinedButton(
                onClick = { service?.scrollFromActivity(scrollUp = false) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, Color(0xFF27272A)),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
            ) {
                Text("SCROLL ↓", letterSpacing = 1.5.sp)
            }

            Spacer(modifier = Modifier.height(16.dp))
            HorizontalDivider(color = Color(0xFF27272A))
            Spacer(modifier = Modifier.height(8.dp))

            // Footer: Settings | Floating Mode
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                TextButton(onClick = onOpenSettings) {
                    Text("Settings", color = Color(0xFFD4D4D8), fontSize = 14.sp)
                }
                Text("|", color = Color(0xFF3F3F46))
                TextButton(onClick = onToggleFloatingMode) {
                    Text(
                        text = if (settings.floatingModeEnabled) "Floating Mode: On" else "Floating Mode: Off",
                        color = Color.White,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 14.sp
                    )
                }
            }
        }
    }
}

@Composable
private fun PermissionSetupCard(
    permissionStatus: PermissionStatus,
    onRequestOverlay: () -> Unit,
    onRequestAccessibility: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color(0xFF18181B),
        border = BorderStroke(1.dp, Color(0xFF3F3F46)),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(
                text = "Permissions Required",
                color = Color.White,
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Grant Display Over Other Apps and Accessibility Service so Virtual Mouse can draw the cursor and dispatch real taps.",
                color = Color(0xFFA1A1AA),
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
            Spacer(modifier = Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!permissionStatus.hasOverlayPermission) {
                    Button(
                        onClick = onRequestOverlay,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color.White,
                            contentColor = Color.Black
                        )
                    ) {
                        Text("Allow Overlay", fontSize = 12.sp)
                    }
                }
                if (!permissionStatus.isAccessibilityEnabled) {
                    OutlinedButton(
                        onClick = onRequestAccessibility,
                        border = BorderStroke(1.dp, Color.White),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                    ) {
                        Text("Enable Accessibility", fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/ui/screens/SettingsScreen.kt',
    language: 'kotlin',
    category: 'Compose UI',
    summary: 'Full monochrome Settings screen for sensitivity, cursor size, scroll speed, handedness, vibration, floating mode, and boot.',
    content: `package com.virtualmouse.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.virtualmouse.app.model.MouseSettings
import kotlin.math.roundToInt

@Composable
fun SettingsScreen(
    settings: MouseSettings,
    onUpdateSettings: ((MouseSettings) -> MouseSettings) -> Unit,
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF09090B))
            .verticalScroll(rememberScrollState())
            .padding(20.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Settings",
                color = Color.White,
                fontSize = 22.sp,
                fontWeight = FontWeight.SemiBold
            )
            TextButton(onClick = onBack) {
                Text("Done", color = Color.White, fontWeight = FontWeight.Medium)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        SettingSlider(
            label = "Cursor sensitivity",
            valueLabel = String.format("%.1fx", settings.cursorSensitivity),
            value = settings.cursorSensitivity,
            range = 0.5f..3.0f,
            onValueChange = { v -> onUpdateSettings { it.copy(cursorSensitivity = v) } }
        )

        SettingSlider(
            label = "Cursor size",
            valueLabel = "\${settings.cursorSizeDp.roundToInt()} dp",
            value = settings.cursorSizeDp,
            range = 18f..48f,
            onValueChange = { v -> onUpdateSettings { it.copy(cursorSizeDp = v) } }
        )

        SettingSlider(
            label = "Touchpad sensitivity",
            valueLabel = String.format("%.1fx", settings.touchpadSensitivity),
            value = settings.touchpadSensitivity,
            range = 0.5f..3.0f,
            onValueChange = { v -> onUpdateSettings { it.copy(touchpadSensitivity = v) } }
        )

        SettingSlider(
            label = "Scroll speed",
            valueLabel = String.format("%.1fx", settings.scrollSpeed),
            value = settings.scrollSpeed,
            range = 0.5f..3.0f,
            onValueChange = { v -> onUpdateSettings { it.copy(scrollSpeed = v) } }
        )

        SettingSlider(
            label = "Overlay transparency",
            valueLabel = "\${(settings.overlayAlpha * 100).roundToInt()}%",
            value = settings.overlayAlpha,
            range = 0.35f..1.0f,
            onValueChange = { v -> onUpdateSettings { it.copy(overlayAlpha = v) } }
        )

        SettingSlider(
            label = "Floating GUI width",
            valueLabel = "\${settings.panelWidthDp.roundToInt()} dp",
            value = settings.panelWidthDp,
            range = 210f..360f,
            onValueChange = { v -> onUpdateSettings { it.copy(panelWidthDp = v) } }
        )

        SettingSlider(
            label = "Floating GUI height",
            valueLabel = "\${settings.panelHeightDp.roundToInt()} dp",
            value = settings.panelHeightDp,
            range = 210f..440f,
            onValueChange = { v -> onUpdateSettings { it.copy(panelHeightDp = v) } }
        )

        Spacer(modifier = Modifier.height(8.dp))
        HorizontalDivider(color = Color(0xFF27272A))
        Spacer(modifier = Modifier.height(8.dp))

        SettingToggle(
            label = "Left-handed mode",
            subtitle = "Swap Left Click and Right Click buttons",
            checked = settings.leftHandedMode,
            onCheckedChange = { c -> onUpdateSettings { it.copy(leftHandedMode = c) } }
        )

        SettingToggle(
            label = "Vibration",
            subtitle = "Haptic confirmation on clicks and drag-lock",
            checked = settings.vibrationEnabled,
            onCheckedChange = { c -> onUpdateSettings { it.copy(vibrationEnabled = c) } }
        )

        SettingToggle(
            label = "Floating mode",
            subtitle = "Display movable cursor and touchpad over other apps",
            checked = settings.floatingModeEnabled,
            onCheckedChange = { c -> onUpdateSettings { it.copy(floatingModeEnabled = c) } }
        )

        SettingToggle(
            label = "Start on boot",
            subtitle = "Keep floating overlay enabled after device restart (Android 8+)",
            checked = settings.startOnBoot,
            onCheckedChange = { c -> onUpdateSettings { it.copy(startOnBoot = c) } }
        )

        Spacer(modifier = Modifier.height(16.dp))

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, Color(0xFF27272A), RoundedCornerShape(14.dp))
                .background(Color(0xFF111113), RoundedCornerShape(14.dp))
                .padding(14.dp)
        ) {
            Text(
                text = "Android Right-Click Limitation",
                color = Color.White,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Android does not allow third-party accessibility apps to inject hardware secondary mouse buttons. Virtual Mouse triggers ACTION_CONTEXT_CLICK when supported by the focused view and falls back to a real 600ms long-press gesture to open native context menus.",
                color = Color(0xFFA1A1AA),
                fontSize = 12.sp,
                lineHeight = 18.sp
            )
        }
    }
}

@Composable
private fun SettingSlider(
    label: String,
    valueLabel: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    onValueChange: (Float) -> Unit
) {
    Column(modifier = Modifier.padding(vertical = 8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(label, color = Color.White, fontSize = 14.sp)
            Text(valueLabel, color = Color(0xFFA1A1AA), fontSize = 13.sp)
        }
        Slider(
            value = value,
            onValueChange = onValueChange,
            valueRange = range,
            colors = SliderDefaults.colors(
                thumbColor = Color.White,
                activeTrackColor = Color.White,
                inactiveTrackColor = Color(0xFF27272A)
            )
        )
    }
}

@Composable
private fun SettingToggle(
    label: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 16.dp)) {
            Text(label, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Medium)
            Text(subtitle, color = Color(0xFF71717A), fontSize = 12.sp)
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color.Black,
                checkedTrackColor = Color.White,
                uncheckedThumbColor = Color(0xFFA1A1AA),
                uncheckedTrackColor = Color(0xFF27272A)
            )
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/MainActivity.kt',
    language: 'kotlin',
    category: 'Compose UI',
    summary: 'Single-activity Compose host with lifecycle-aware permission refreshes and transparent setup flows.',
    content: `package com.virtualmouse.app

import android.Manifest
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.virtualmouse.app.data.SettingsRepository
import com.virtualmouse.app.model.MouseSettings
import com.virtualmouse.app.ui.screens.MainControllerScreen
import com.virtualmouse.app.ui.screens.SettingsScreen
import com.virtualmouse.app.ui.theme.VirtualMouseTheme
import com.virtualmouse.app.util.PermissionHelper
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { /* Permission status refreshes automatically on ON_RESUME */ }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val settingsRepository = SettingsRepository(applicationContext)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            !PermissionHelper.hasNotificationPermission(this)
        ) {
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }

        setContent {
            VirtualMouseTheme {
                val scope = rememberCoroutineScope()
                val settings by settingsRepository.settingsFlow.collectAsState(initial = MouseSettings())
                var permissionStatus by remember { mutableStateOf(PermissionHelper.checkStatus(this)) }
                var showSettings by remember { mutableStateOf(false) }

                val lifecycleOwner = LocalLifecycleOwner.current
                DisposableEffect(lifecycleOwner) {
                    val observer = LifecycleEventObserver { _, event ->
                        if (event == Lifecycle.Event.ON_RESUME) {
                            permissionStatus = PermissionHelper.checkStatus(this@MainActivity)
                        }
                    }
                    lifecycleOwner.lifecycle.addObserver(observer)
                    onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
                }

                if (showSettings) {
                    SettingsScreen(
                        settings = settings,
                        onUpdateSettings = { transform ->
                            scope.launch { settingsRepository.update(transform) }
                        },
                        onBack = { showSettings = false }
                    )
                } else {
                    MainControllerScreen(
                        settings = settings,
                        permissionStatus = permissionStatus,
                        onRequestOverlayPermission = {
                            startActivity(PermissionHelper.createOverlaySettingsIntent(this))
                        },
                        onRequestAccessibilityPermission = {
                            startActivity(PermissionHelper.createAccessibilitySettingsIntent())
                        },
                        onOpenSettings = { showSettings = true },
                        onToggleFloatingMode = {
                            scope.launch {
                                settingsRepository.update { it.copy(floatingModeEnabled = !it.floatingModeEnabled) }
                            }
                        }
                    )
                }
            }
        }
    }
}
`,
  },
];
