import { AndroidProjectFile } from './types';

export const CORE_SERVICE_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/virtualmouse/app/model/MouseSettings.kt',
    language: 'kotlin',
    category: 'Model & Storage',
    summary: 'Immutable settings state covering sensitivity, cursor size, alpha, haptics, handedness, and boot.',
    content: `package com.virtualmouse.app.model

data class MouseSettings(
    val cursorSensitivity: Float = 1.4f,      // Range: 0.5f .. 3.0f
    val cursorSizeDp: Float = 28f,            // Range: 18f .. 48f
    val touchpadSensitivity: Float = 1.2f,    // Range: 0.5f .. 3.0f
    val scrollSpeed: Float = 1.2f,            // Range: 0.5f .. 3.0f
    val overlayAlpha: Float = 0.92f,          // Range: 0.35f .. 1.0f
    val panelWidthDp: Float = 276f,           // Range: 210f .. 360f
    val panelHeightDp: Float = 264f,          // Range: 210f .. 440f
    val leftHandedMode: Boolean = false,
    val vibrationEnabled: Boolean = true,
    val floatingModeEnabled: Boolean = true,
    val cursorVisible: Boolean = true,
    val startOnBoot: Boolean = false
)
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/data/SettingsRepository.kt',
    language: 'kotlin',
    category: 'Model & Storage',
    summary: 'Jetpack DataStore Preferences repository persisting all Virtual Mouse settings reactively.',
    content: `package com.virtualmouse.app.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.virtualmouse.app.model.MouseSettings
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.mouseDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "virtual_mouse_settings"
)

class SettingsRepository(private val context: Context) {

    private object Keys {
        val CURSOR_SENSITIVITY = floatPreferencesKey("cursor_sensitivity")
        val CURSOR_SIZE_DP = floatPreferencesKey("cursor_size_dp")
        val TOUCHPAD_SENSITIVITY = floatPreferencesKey("touchpad_sensitivity")
        val SCROLL_SPEED = floatPreferencesKey("scroll_speed")
        val OVERLAY_ALPHA = floatPreferencesKey("overlay_alpha")
        val PANEL_WIDTH_DP = floatPreferencesKey("panel_width_dp")
        val PANEL_HEIGHT_DP = floatPreferencesKey("panel_height_dp")
        val LEFT_HANDED_MODE = booleanPreferencesKey("left_handed_mode")
        val VIBRATION_ENABLED = booleanPreferencesKey("vibration_enabled")
        val FLOATING_MODE_ENABLED = booleanPreferencesKey("floating_mode_enabled")
        val CURSOR_VISIBLE = booleanPreferencesKey("cursor_visible")
        val START_ON_BOOT = booleanPreferencesKey("start_on_boot")
    }

    val settingsFlow: Flow<MouseSettings> = context.mouseDataStore.data.map { prefs ->
        MouseSettings(
            cursorSensitivity = prefs[Keys.CURSOR_SENSITIVITY] ?: 1.4f,
            cursorSizeDp = prefs[Keys.CURSOR_SIZE_DP] ?: 28f,
            touchpadSensitivity = prefs[Keys.TOUCHPAD_SENSITIVITY] ?: 1.2f,
            scrollSpeed = prefs[Keys.SCROLL_SPEED] ?: 1.2f,
            overlayAlpha = prefs[Keys.OVERLAY_ALPHA] ?: 0.92f,
            panelWidthDp = prefs[Keys.PANEL_WIDTH_DP] ?: 276f,
            panelHeightDp = prefs[Keys.PANEL_HEIGHT_DP] ?: 264f,
            leftHandedMode = prefs[Keys.LEFT_HANDED_MODE] ?: false,
            vibrationEnabled = prefs[Keys.VIBRATION_ENABLED] ?: true,
            floatingModeEnabled = prefs[Keys.FLOATING_MODE_ENABLED] ?: true,
            cursorVisible = prefs[Keys.CURSOR_VISIBLE] ?: true,
            startOnBoot = prefs[Keys.START_ON_BOOT] ?: false
        )
    }

    suspend fun update(transform: (MouseSettings) -> MouseSettings) {
        context.mouseDataStore.edit { prefs ->
            val current = MouseSettings(
                cursorSensitivity = prefs[Keys.CURSOR_SENSITIVITY] ?: 1.4f,
                cursorSizeDp = prefs[Keys.CURSOR_SIZE_DP] ?: 28f,
                touchpadSensitivity = prefs[Keys.TOUCHPAD_SENSITIVITY] ?: 1.2f,
                scrollSpeed = prefs[Keys.SCROLL_SPEED] ?: 1.2f,
                overlayAlpha = prefs[Keys.OVERLAY_ALPHA] ?: 0.92f,
                panelWidthDp = prefs[Keys.PANEL_WIDTH_DP] ?: 276f,
                panelHeightDp = prefs[Keys.PANEL_HEIGHT_DP] ?: 264f,
                leftHandedMode = prefs[Keys.LEFT_HANDED_MODE] ?: false,
                vibrationEnabled = prefs[Keys.VIBRATION_ENABLED] ?: true,
                floatingModeEnabled = prefs[Keys.FLOATING_MODE_ENABLED] ?: true,
                cursorVisible = prefs[Keys.CURSOR_VISIBLE] ?: true,
                startOnBoot = prefs[Keys.START_ON_BOOT] ?: false
            )
            val updated = transform(current)
            prefs[Keys.CURSOR_SENSITIVITY] = updated.cursorSensitivity.coerceIn(0.5f, 3.0f)
            prefs[Keys.CURSOR_SIZE_DP] = updated.cursorSizeDp.coerceIn(18f, 48f)
            prefs[Keys.TOUCHPAD_SENSITIVITY] = updated.touchpadSensitivity.coerceIn(0.5f, 3.0f)
            prefs[Keys.SCROLL_SPEED] = updated.scrollSpeed.coerceIn(0.5f, 3.0f)
            prefs[Keys.OVERLAY_ALPHA] = updated.overlayAlpha.coerceIn(0.35f, 1.0f)
            prefs[Keys.PANEL_WIDTH_DP] = updated.panelWidthDp.coerceIn(210f, 360f)
            prefs[Keys.PANEL_HEIGHT_DP] = updated.panelHeightDp.coerceIn(210f, 440f)
            prefs[Keys.LEFT_HANDED_MODE] = updated.leftHandedMode
            prefs[Keys.VIBRATION_ENABLED] = updated.vibrationEnabled
            prefs[Keys.FLOATING_MODE_ENABLED] = updated.floatingModeEnabled
            prefs[Keys.CURSOR_VISIBLE] = updated.cursorVisible
            prefs[Keys.START_ON_BOOT] = updated.startOnBoot
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/util/PermissionHelper.kt',
    language: 'kotlin',
    category: 'Model & Storage',
    summary: 'Transparent Android permission checks and system settings intents (Overlay, Accessibility, Notifications).',
    content: `package com.virtualmouse.app.util

import android.Manifest
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import androidx.core.content.ContextCompat
import com.virtualmouse.app.accessibility.VirtualMouseAccessibilityService

data class PermissionStatus(
    val hasOverlayPermission: Boolean,
    val isAccessibilityEnabled: Boolean,
    val hasNotificationPermission: Boolean
) {
    val isReady: Boolean
        get() = hasOverlayPermission && isAccessibilityEnabled
}

object PermissionHelper {

    fun checkStatus(context: Context): PermissionStatus {
        return PermissionStatus(
            hasOverlayPermission = Settings.canDrawOverlays(context),
            isAccessibilityEnabled = isAccessibilityServiceEnabled(context),
            hasNotificationPermission = hasNotificationPermission(context)
        )
    }

    fun isAccessibilityServiceEnabled(context: Context): Boolean {
        val manager = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
            ?: return false
        val expectedComponent = ComponentName(context, VirtualMouseAccessibilityService::class.java)
        val enabledServices = manager.getEnabledAccessibilityServiceList(
            AccessibilityServiceInfo.FEEDBACK_ALL_MASK
        )
        return enabledServices.any { serviceInfo ->
            val id = serviceInfo.resolveInfo?.serviceInfo?.let {
                ComponentName(it.packageName, it.name)
            }
            id == expectedComponent
        }
    }

    fun hasNotificationPermission(context: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun createOverlaySettingsIntent(context: Context): Intent {
        return Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:\${context.packageName}")
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }

    fun createAccessibilitySettingsIntent(): Intent {
        return Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/accessibility/GestureDispatcher.kt',
    language: 'kotlin',
    category: 'Accessibility & Overlay',
    summary: 'Real AccessibilityService.dispatchGesture() engine for click, double-click, long-press, drag, scroll, and right-click context actions.',
    content: `package com.virtualmouse.app.accessibility

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.graphics.Path
import android.graphics.Rect
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityNodeInfo
import kotlin.math.max
import kotlin.math.min

sealed class RightClickResult {
    data object ContextClickPerformed : RightClickResult()
    data object LongPressFallbackDispatched : RightClickResult()
    data class Unsupported(val reason: String) : RightClickResult()
}

class GestureDispatcher(
    private val service: AccessibilityService
) {
    private val mainHandler = Handler(Looper.getMainLooper())
    private var activeDragStroke: GestureDescription.StrokeDescription? = null
    private var lastDragX: Float = 0f
    private var lastDragY: Float = 0f
    private var isScrollInFlight: Boolean = false

    fun performLeftClick(x: Float, y: Float, onComplete: ((Boolean) -> Unit)? = null) {
        val path = Path().apply { moveTo(x, y) }
        val stroke = GestureDescription.StrokeDescription(path, 0L, 45L)
        dispatchSingleStroke(stroke, onComplete)
    }

    fun performDoubleClick(x: Float, y: Float, onComplete: ((Boolean) -> Unit)? = null) {
        performLeftClick(x, y) { firstSuccess ->
            if (!firstSuccess) {
                onComplete?.invoke(false)
                return@performLeftClick
            }
            mainHandler.postDelayed({
                performLeftClick(x, y, onComplete)
            }, 85L)
        }
    }

    fun performLongPress(
        x: Float,
        y: Float,
        durationMs: Long = 620L,
        onComplete: ((Boolean) -> Unit)? = null
    ) {
        val path = Path().apply { moveTo(x, y) }
        val stroke = GestureDescription.StrokeDescription(path, 0L, durationMs)
        dispatchSingleStroke(stroke, onComplete)
    }

    /**
     * Initiates a real continuous drag gesture using Android 8+ (API 26) willContinue strokes.
     */
    fun beginDrag(x: Float, y: Float, onStarted: ((Boolean) -> Unit)? = null) {
        cancelDragIfActive()
        val holdPath = Path().apply { moveTo(x, y) }
        val stroke = GestureDescription.StrokeDescription(holdPath, 0L, 120L, true)
        lastDragX = x
        lastDragY = y
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        service.dispatchGesture(
            gesture,
            object : AccessibilityService.GestureResultCallback() {
                override fun onCompleted(gestureDescription: GestureDescription?) {
                    activeDragStroke = stroke
                    onStarted?.invoke(true)
                }

                override fun onCancelled(gestureDescription: GestureDescription?) {
                    activeDragStroke = null
                    onStarted?.invoke(false)
                }
            },
            null
        )
    }

    fun updateDrag(targetX: Float, targetY: Float) {
        val current = activeDragStroke ?: return
        val movePath = Path().apply {
            moveTo(lastDragX, lastDragY)
            lineTo(targetX, targetY)
        }
        val continued = current.continueStroke(movePath, 0L, 40L, true)
        lastDragX = targetX
        lastDragY = targetY
        activeDragStroke = continued
        val gesture = GestureDescription.Builder().addStroke(continued).build()
        service.dispatchGesture(gesture, null, null)
    }

    fun endDrag(targetX: Float, targetY: Float, onComplete: ((Boolean) -> Unit)? = null) {
        val current = activeDragStroke
        if (current == null) {
            onComplete?.invoke(false)
            return
        }
        val releasePath = Path().apply {
            moveTo(lastDragX, lastDragY)
            lineTo(targetX, targetY)
        }
        val finalStroke = current.continueStroke(releasePath, 0L, 50L, false)
        activeDragStroke = null
        dispatchSingleStroke(finalStroke, onComplete)
    }

    fun performPointToPointDrag(
        startX: Float,
        startY: Float,
        endX: Float,
        endY: Float,
        durationMs: Long = 480L,
        onComplete: ((Boolean) -> Unit)? = null
    ) {
        val path = Path().apply {
            moveTo(startX, startY)
            lineTo(endX, endY)
        }
        val stroke = GestureDescription.StrokeDescription(path, 0L, durationMs)
        dispatchSingleStroke(stroke, onComplete)
    }

    fun cancelDragIfActive() {
        val current = activeDragStroke ?: return
        val path = Path().apply { moveTo(lastDragX, lastDragY) }
        val finish = current.continueStroke(path, 0L, 20L, false)
        activeDragStroke = null
        service.dispatchGesture(GestureDescription.Builder().addStroke(finish).build(), null, null)
    }

    /**
     * Scrolls content vertically at the cursor X coordinate using a real swipe gesture.
     * scrollUp = true drags finger downward so the page scrolls upward.
     */
    fun performScroll(
        cursorX: Float,
        cursorY: Float,
        screenWidth: Int,
        screenHeight: Int,
        scrollUp: Boolean,
        scrollSpeed: Float,
        onComplete: ((Boolean) -> Unit)? = null
    ) {
        if (isScrollInFlight) return
        isScrollInFlight = true

        val safeX = cursorX.coerceIn(screenWidth * 0.12f, screenWidth * 0.88f)
        val distance = (screenHeight * 0.24f * scrollSpeed).coerceIn(140f, screenHeight * 0.58f)
        val halfDist = distance / 2f
        val centerY = cursorY.coerceIn(screenHeight * 0.25f, screenHeight * 0.75f)

        val startY: Float
        val endY: Float
        if (scrollUp) {
            startY = max(screenHeight * 0.14f, centerY - halfDist)
            endY = min(screenHeight * 0.86f, centerY + halfDist)
        } else {
            startY = min(screenHeight * 0.86f, centerY + halfDist)
            endY = max(screenHeight * 0.14f, centerY - halfDist)
        }

        val path = Path().apply {
            moveTo(safeX, startY)
            lineTo(safeX, endY)
        }
        val durationMs = (280L / scrollSpeed.coerceAtLeast(0.6f)).toLong().coerceIn(130L, 380L)
        val stroke = GestureDescription.StrokeDescription(path, 0L, durationMs)
        dispatchSingleStroke(stroke) { success ->
            isScrollInFlight = false
            onComplete?.invoke(success)
        }
    }

    /**
     * Honest Android Right-Click Equivalent:
     * 1. Searches active interactive windows for the deepest AccessibilityNodeInfo under (x, y)
     *    that exposes ACTION_CONTEXT_CLICK.
     * 2. If found, executes native context-click to open the app's context menu.
     * 3. Otherwise dispatches a real 600ms long-press gesture at (x, y) to invoke Android's
     *    contextual menu / action mode where supported by the target app.
     */
    fun performRightClickEquivalent(
        x: Float,
        y: Float,
        onResult: (RightClickResult) -> Unit
    ) {
        val targetNode = findDeepestNodeAt(x.toInt(), y.toInt())
        if (targetNode != null) {
            val supportsContextClick = targetNode.actionList.any {
                it.id == AccessibilityNodeInfo.AccessibilityAction.ACTION_CONTEXT_CLICK.id
            }
            if (supportsContextClick) {
                val handled = targetNode.performAction(
                    AccessibilityNodeInfo.AccessibilityAction.ACTION_CONTEXT_CLICK.id
                )
                targetNode.recycle()
                if (handled) {
                    onResult(RightClickResult.ContextClickPerformed)
                    return
                }
            } else {
                targetNode.recycle()
            }
        }

        // Fallback to native Android long-press gesture for context menus
        performLongPress(x, y, durationMs = 600L) { dispatched ->
            if (dispatched) {
                onResult(RightClickResult.LongPressFallbackDispatched)
            } else {
                onResult(
                    RightClickResult.Unsupported(
                        "Android blocked gesture dispatch on this protected surface."
                    )
                )
            }
        }
    }

    private fun findDeepestNodeAt(x: Int, y: Int): AccessibilityNodeInfo? {
        val roots = mutableListOf<AccessibilityNodeInfo>()
        service.windows?.forEach { window ->
            window.root?.let { roots.add(it) }
        }
        if (roots.isEmpty()) {
            service.rootInActiveWindow?.let { roots.add(it) }
        }

        var bestNode: AccessibilityNodeInfo? = null
        var bestArea = Long.MAX_VALUE

        for (root in roots) {
            searchNodeRecursive(root, x, y) { candidate, area ->
                if (area <= bestArea) {
                    bestNode?.recycle()
                    bestNode = AccessibilityNodeInfo.obtain(candidate)
                    bestArea = area
                }
            }
            root.recycle()
        }
        return bestNode
    }

    private fun searchNodeRecursive(
        node: AccessibilityNodeInfo,
        x: Int,
        y: Int,
        onMatch: (AccessibilityNodeInfo, Long) -> Unit
    ) {
        val bounds = Rect()
        node.getBoundsInScreen(bounds)
        if (!bounds.contains(x, y)) return

        val area = bounds.width().toLong() * bounds.height().toLong()
        if (node.isVisibleToUser && area > 0L) {
            val hasContextOrLongClick = node.isLongClickable || node.actionList.any {
                it.id == AccessibilityNodeInfo.AccessibilityAction.ACTION_CONTEXT_CLICK.id
            }
            if (hasContextOrLongClick) {
                onMatch(node, area)
            }
        }

        for (i in 0 until node.childCount) {
            val child = node.getChild(i) ?: continue
            searchNodeRecursive(child, x, y, onMatch)
            child.recycle()
        }
    }

    private fun dispatchSingleStroke(
        stroke: GestureDescription.StrokeDescription,
        onComplete: ((Boolean) -> Unit)?
    ) {
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        val accepted = service.dispatchGesture(
            gesture,
            object : AccessibilityService.GestureResultCallback() {
                override fun onCompleted(gestureDescription: GestureDescription?) {
                    onComplete?.invoke(true)
                }

                override fun onCancelled(gestureDescription: GestureDescription?) {
                    onComplete?.invoke(false)
                }
            },
            null
        )
        if (!accepted) {
            onComplete?.invoke(false)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/overlay/FloatingOverlayManager.kt',
    language: 'kotlin',
    category: 'Accessibility & Overlay',
    summary: 'WindowManager TYPE_APPLICATION_OVERLAY manager rendering the non-touchable cursor and movable monochrome touchpad panel.',
    content: `package com.virtualmouse.app.overlay

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import android.util.DisplayMetrics
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import com.virtualmouse.app.accessibility.GestureDispatcher
import com.virtualmouse.app.accessibility.RightClickResult
import com.virtualmouse.app.model.MouseSettings
import kotlin.math.abs
import kotlin.math.hypot

class FloatingOverlayManager(
    private val context: Context,
    private val gestureDispatcher: GestureDispatcher,
    private val onPanelResized: ((widthDp: Float, heightDp: Float) -> Unit)? = null
) {
    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val mainHandler = Handler(Looper.getMainLooper())

    private var settings = MouseSettings()
    private var isOverlayAttached = false
    private var isMinimized = false
    private var isDragLocked = false

    private var cursorX = 360f
    private var cursorY = 640f

    private var cursorView: CursorPointerView? = null
    private var cursorParams: WindowManager.LayoutParams? = null

    private var panelView: View? = null
    private var panelParams: WindowManager.LayoutParams? = null

    private var leftButtonView: TextView? = null
    private var rightButtonView: TextView? = null
    private var dragLockButtonView: TextView? = null
    private var cursorToggleButtonView: TextView? = null

    fun applySettings(newSettings: MouseSettings) {
        settings = newSettings
        if (!Settings.canDrawOverlays(context)) {
            detach()
            return
        }
        if (newSettings.floatingModeEnabled) {
            if (!isOverlayAttached) {
                attach()
            }
            updateCursorAppearance()
            updatePanelAppearance()
        } else {
            detach()
        }
    }

    fun getCursorCoordinates(): Pair<Float, Float> = cursorX to cursorY

    fun moveCursorBy(dx: Float, dy: Float) {
        val (w, h) = getDisplayBounds()
        val factor = settings.cursorSensitivity * settings.touchpadSensitivity
        cursorX = (cursorX + dx * factor).coerceIn(4f, (w - 4).toFloat())
        cursorY = (cursorY + dy * factor).coerceIn(4f, (h - 4).toFloat())

        cursorParams?.let { params ->
            params.x = cursorX.toInt()
            params.y = cursorY.toInt()
            cursorView?.let { view ->
                if (view.isAttachedToWindow) {
                    windowManager.updateViewLayout(view, params)
                }
            }
        }

        if (isDragLocked) {
            gestureDispatcher.updateDrag(cursorX, cursorY)
        }
    }

    fun triggerLeftClick() {
        vibrateLight()
        cursorView?.pulseFeedback()
        gestureDispatcher.performLeftClick(cursorX, cursorY)
    }

    fun triggerDoubleClick() {
        vibrateLight()
        cursorView?.pulseFeedback()
        gestureDispatcher.performDoubleClick(cursorX, cursorY)
    }

    fun triggerLongPress() {
        vibrateMedium()
        cursorView?.pulseFeedback()
        gestureDispatcher.performLongPress(cursorX, cursorY)
    }

    fun triggerRightClick() {
        vibrateMedium()
        cursorView?.pulseFeedback()
        gestureDispatcher.performRightClickEquivalent(cursorX, cursorY) { result ->
            if (result is RightClickResult.Unsupported) {
                mainHandler.post {
                    Toast.makeText(context, result.reason, Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    fun triggerScroll(scrollUp: Boolean) {
        val (w, h) = getDisplayBounds()
        gestureDispatcher.performScroll(
            cursorX = cursorX,
            cursorY = cursorY,
            screenWidth = w,
            screenHeight = h,
            scrollUp = scrollUp,
            scrollSpeed = settings.scrollSpeed
        )
    }

    fun toggleDragLock() {
        isDragLocked = !isDragLocked
        vibrateMedium()
        if (isDragLocked) {
            gestureDispatcher.beginDrag(cursorX, cursorY)
        } else {
            gestureDispatcher.endDrag(cursorX, cursorY)
        }
        cursorView?.setDragLocked(isDragLocked)
        dragLockButtonView?.text = if (isDragLocked) "DROP" else "DRAG"
    }

    fun attach() {
        if (isOverlayAttached || !Settings.canDrawOverlays(context)) return
        val (w, h) = getDisplayBounds()
        cursorX = w * 0.5f
        cursorY = h * 0.35f

        attachCursorOverlay()
        attachControlPanel()
        isOverlayAttached = true
    }

    fun detach() {
        if (!isOverlayAttached) return
        if (isDragLocked) {
            gestureDispatcher.cancelDragIfActive()
            isDragLocked = false
        }
        cursorView?.let { if (it.isAttachedToWindow) windowManager.removeView(it) }
        panelView?.let { if (it.isAttachedToWindow) windowManager.removeView(it) }
        cursorView = null
        panelView = null
        isOverlayAttached = false
    }

    private fun attachCursorOverlay() {
        val view = CursorPointerView(context).apply {
            setPointerSizeDp(settings.cursorSizeDp)
            visibility = if (settings.cursorVisible) View.VISIBLE else View.GONE
        }
        val sizePx = dpToPx(settings.cursorSizeDp + 16f)
        val params = WindowManager.LayoutParams(
            sizePx,
            sizePx,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = cursorX.toInt()
            y = cursorY.toInt()
        }
        windowManager.addView(view, params)
        cursorView = view
        cursorParams = params
    }

    private fun attachControlPanel() {
        val (w, h) = getDisplayBounds()
        val view = if (isMinimized) buildMinimizedHandle() else buildExpandedPanel()
        val params = WindowManager.LayoutParams(
            if (isMinimized) dpToPx(48f) else dpToPx(settings.panelWidthDp),
            if (isMinimized) dpToPx(48f) else dpToPx(settings.panelHeightDp),
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = (w * 0.12f).toInt()
            y = (h * 0.54f).toInt()
        }
        view.alpha = settings.overlayAlpha
        windowManager.addView(view, params)
        panelView = view
        panelParams = params
    }

    private fun rebuildPanelInPlace() {
        val existingParams = panelParams ?: return
        panelView?.let { if (it.isAttachedToWindow) windowManager.removeView(it) }
        existingParams.width = if (isMinimized) dpToPx(48f) else dpToPx(settings.panelWidthDp)
        existingParams.height = if (isMinimized) dpToPx(48f) else dpToPx(settings.panelHeightDp)
        val (screenW, screenH) = getDisplayBounds()
        existingParams.x = existingParams.x.coerceIn(0, (screenW - existingParams.width).coerceAtLeast(0))
        existingParams.y = existingParams.y.coerceIn(0, (screenH - existingParams.height).coerceAtLeast(0))
        val replacement = if (isMinimized) buildMinimizedHandle() else buildExpandedPanel()
        replacement.alpha = settings.overlayAlpha
        windowManager.addView(replacement, existingParams)
        panelView = replacement
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun buildMinimizedHandle(): View {
        val button = TextView(context).apply {
            text = "VM"
            setTextColor(Color.BLACK)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            gravity = Gravity.CENTER
            val size = dpToPx(48f)
            layoutParams = LinearLayout.LayoutParams(size, size)
            width = size
            height = size
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.WHITE)
                setStroke(dpToPx(2f), Color.BLACK)
            }
        }
        attachDragBehavior(button) {
            isMinimized = false
            rebuildPanelInPlace()
        }
        return button
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun buildExpandedPanel(): View {
        val container = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dpToPx(12f), dpToPx(10f), dpToPx(12f), dpToPx(12f))
            background = GradientDrawable().apply {
                cornerRadius = dpToPx(18f).toFloat()
                setColor(Color.parseColor("#0D0D0F"))
                setStroke(dpToPx(1.2f), Color.parseColor("#3F3F46"))
            }
        }

        // Header bar (draggable handle + Drag Lock + Show/Hide + Minimize)
        val header = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, 0, 0, dpToPx(8f))
        }
        val title = TextView(context).apply {
            text = "VIRTUAL MOUSE"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
            letterSpacing = 0.12f
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }
        attachDragBehavior(title, onTap = null)

        val dragBtn = createMiniHeaderButton(if (isDragLocked) "DROP" else "DRAG") {
            toggleDragLock()
        }
        dragLockButtonView = dragBtn

        val eyeBtn = createMiniHeaderButton(if (settings.cursorVisible) "HIDE" else "SHOW") {
            settings = settings.copy(cursorVisible = !settings.cursorVisible)
            updateCursorAppearance()
            cursorToggleButtonView?.text = if (settings.cursorVisible) "HIDE" else "SHOW"
        }
        cursorToggleButtonView = eyeBtn

        val minBtn = createMiniHeaderButton("—") {
            isMinimized = true
            rebuildPanelInPlace()
        }

        header.addView(title)
        header.addView(dragBtn)
        header.addView(eyeBtn)
        header.addView(minBtn)
        container.addView(header)

        // Multi-touch Touchpad surface (expands/shrinks automatically when GUI is resized)
        val touchpad = TouchpadSurfaceView(context)
        val touchpadLp = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            0,
            1f
        ).apply {
            bottomMargin = dpToPx(8f)
        }
        container.addView(touchpad, touchpadLp)

        // Left & Right Click Row (respects left-handed mode)
        val clickRow = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { bottomMargin = dpToPx(6f) }
        }

        val leftBtn = createActionButton(
            label = if (settings.leftHandedMode) "RIGHT CLICK" else "LEFT CLICK",
            isPrimary = !settings.leftHandedMode
        )
        val rightBtn = createActionButton(
            label = if (settings.leftHandedMode) "LEFT CLICK" else "RIGHT CLICK",
            isPrimary = settings.leftHandedMode
        )
        leftButtonView = leftBtn
        rightButtonView = rightBtn

        bindClickButtonGestures(leftBtn, isLogicalLeft = !settings.leftHandedMode)
        bindClickButtonGestures(rightBtn, isLogicalLeft = settings.leftHandedMode)

        clickRow.addView(
            leftBtn,
            LinearLayout.LayoutParams(0, dpToPx(40f), 1f).apply { marginEnd = dpToPx(6f) }
        )
        clickRow.addView(
            rightBtn,
            LinearLayout.LayoutParams(0, dpToPx(40f), 1f)
        )
        container.addView(clickRow)

        // Scroll Up / Scroll Down buttons + Bottom-Right Corner Resize Handle
        val bottomRow = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val scrollUpBtn = createActionButton("SCROLL ↑", isPrimary = false).apply {
            setOnClickListener { triggerScroll(scrollUp = true) }
        }
        val scrollDownBtn = createActionButton("SCROLL ↓", isPrimary = false).apply {
            setOnClickListener { triggerScroll(scrollUp = false) }
        }
        val resizeHandle = createResizeHandle()

        bottomRow.addView(
            scrollUpBtn,
            LinearLayout.LayoutParams(0, dpToPx(36f), 1f).apply { marginEnd = dpToPx(6f) }
        )
        bottomRow.addView(
            scrollDownBtn,
            LinearLayout.LayoutParams(0, dpToPx(36f), 1f).apply { marginEnd = dpToPx(6f) }
        )
        bottomRow.addView(
            resizeHandle,
            LinearLayout.LayoutParams(dpToPx(36f), dpToPx(36f))
        )
        container.addView(bottomRow)

        return container
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun bindClickButtonGestures(button: TextView, isLogicalLeft: Boolean) {
        if (!isLogicalLeft) {
            button.setOnClickListener { triggerRightClick() }
            return
        }
        var lastTapTime = 0L
        var longPressTriggered = false
        val longPressRunnable = Runnable {
            longPressTriggered = true
            triggerLongPress()
        }

        button.setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    longPressTriggered = false
                    mainHandler.postDelayed(longPressRunnable, 480L)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    mainHandler.removeCallbacks(longPressRunnable)
                    if (!longPressTriggered) {
                        val now = System.currentTimeMillis()
                        if (now - lastTapTime < 280L) {
                            lastTapTime = 0L
                            triggerDoubleClick()
                        } else {
                            lastTapTime = now
                            triggerLeftClick()
                        }
                    }
                    true
                }
                MotionEvent.ACTION_CANCEL -> {
                    mainHandler.removeCallbacks(longPressRunnable)
                    true
                }
                else -> false
            }
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun attachDragBehavior(handle: View, onTap: (() -> Unit)?) {
        var initialX = 0
        var initialY = 0
        var touchStartX = 0f
        var touchStartY = 0f
        var moved = false

        handle.setOnTouchListener { _, event ->
            val params = panelParams ?: return@setOnTouchListener false
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    touchStartX = event.rawX
                    touchStartY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX - touchStartX
                    val dy = event.rawY - touchStartY
                    if (hypot(dx.toDouble(), dy.toDouble()) > 8.0) {
                        moved = true
                    }
                    val (screenW, screenH) = getDisplayBounds()
                    val panelW = if (params.width > 0) params.width else (panelView?.width ?: 0)
                    val panelH = if (params.height > 0) params.height else (panelView?.height ?: 0)
                    params.x = (initialX + dx.toInt()).coerceIn(0, (screenW - panelW).coerceAtLeast(0))
                    params.y = (initialY + dy.toInt()).coerceIn(0, (screenH - panelH).coerceAtLeast(0))
                    panelView?.let { windowManager.updateViewLayout(it, params) }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) onTap?.invoke()
                    true
                }
                else -> false
            }
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun createResizeHandle(): View {
        val grip = TextView(context).apply {
            text = "⤡"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                cornerRadius = dpToPx(8f).toFloat()
                setColor(Color.parseColor("#18181B"))
                setStroke(dpToPx(1f), Color.parseColor("#52525B"))
            }
        }

        var startW = 0
        var startH = 0
        var startRawX = 0f
        var startRawY = 0f

        grip.setOnTouchListener { _, event ->
            val params = panelParams ?: return@setOnTouchListener false
            val (screenW, screenH) = getDisplayBounds()
            val minW = dpToPx(210f)
            val maxW = minOf(dpToPx(360f), screenW - params.x)
            val minH = dpToPx(210f)
            val maxH = minOf(dpToPx(440f), screenH - params.y)

            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    startW = if (params.width > 0) params.width else dpToPx(settings.panelWidthDp)
                    startH = if (params.height > 0) params.height else dpToPx(settings.panelHeightDp)
                    startRawX = event.rawX
                    startRawY = event.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val nextW = (startW + (event.rawX - startRawX).toInt()).coerceIn(minW, maxOf(minW, maxW))
                    val nextH = (startH + (event.rawY - startRawY).toInt()).coerceIn(minH, maxOf(minH, maxH))
                    params.width = nextW
                    params.height = nextH
                    panelView?.let { windowManager.updateViewLayout(it, params) }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    val density = context.resources.displayMetrics.density
                    val widthDp = (params.width / density).coerceIn(210f, 360f)
                    val heightDp = (params.height / density).coerceIn(210f, 440f)
                    settings = settings.copy(panelWidthDp = widthDp, panelHeightDp = heightDp)
                    onPanelResized?.invoke(widthDp, heightDp)
                    true
                }
                else -> false
            }
        }
        return grip
    }

    private fun createMiniHeaderButton(label: String, onClick: () -> Unit): TextView {
        return TextView(context).apply {
            text = label
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 10f)
            gravity = Gravity.CENTER
            setPadding(dpToPx(8f), dpToPx(4f), dpToPx(8f), dpToPx(4f))
            background = GradientDrawable().apply {
                cornerRadius = dpToPx(6f).toFloat()
                setColor(Color.parseColor("#18181B"))
                setStroke(dpToPx(1f), Color.parseColor("#3F3F46"))
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginStart = dpToPx(4f) }
            setOnClickListener { onClick() }
        }
    }

    private fun createActionButton(label: String, isPrimary: Boolean): TextView {
        return TextView(context).apply {
            text = label
            setTextColor(if (isPrimary) Color.BLACK else Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                cornerRadius = dpToPx(10f).toFloat()
                setColor(if (isPrimary) Color.WHITE else Color.parseColor("#18181B"))
                setStroke(dpToPx(1f), if (isPrimary) Color.WHITE else Color.parseColor("#3F3F46"))
            }
        }
    }

    private fun updateCursorAppearance() {
        cursorView?.let { view ->
            view.setPointerSizeDp(settings.cursorSizeDp)
            view.visibility = if (settings.cursorVisible) View.VISIBLE else View.GONE
            cursorParams?.let { params ->
                val sizePx = dpToPx(settings.cursorSizeDp + 16f)
                params.width = sizePx
                params.height = sizePx
                if (view.isAttachedToWindow) {
                    windowManager.updateViewLayout(view, params)
                }
            }
        }
    }

    private fun updatePanelAppearance() {
        panelView?.alpha = settings.overlayAlpha
        if (!isMinimized) {
            panelParams?.let { params ->
                val targetW = dpToPx(settings.panelWidthDp)
                val targetH = dpToPx(settings.panelHeightDp)
                if (params.width != targetW || params.height != targetH) {
                    params.width = targetW
                    params.height = targetH
                    panelView?.let { view ->
                        if (view.isAttachedToWindow) {
                            windowManager.updateViewLayout(view, params)
                        }
                    }
                }
            }
        }
        leftButtonView?.let { btn ->
            btn.text = if (settings.leftHandedMode) "RIGHT CLICK" else "LEFT CLICK"
            bindClickButtonGestures(btn, isLogicalLeft = !settings.leftHandedMode)
        }
        rightButtonView?.let { btn ->
            btn.text = if (settings.leftHandedMode) "LEFT CLICK" else "RIGHT CLICK"
            bindClickButtonGestures(btn, isLogicalLeft = settings.leftHandedMode)
        }
    }

    private fun getDisplayBounds(): Pair<Int, Int> {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val bounds = windowManager.currentWindowMetrics.bounds
            bounds.width() to bounds.height()
        } else {
            val metrics = DisplayMetrics()
            @Suppress("DEPRECATION")
            windowManager.defaultDisplay.getRealMetrics(metrics)
            metrics.widthPixels to metrics.heightPixels
        }
    }

    private fun vibrateLight() {
        if (!settings.vibrationEnabled) return
        vibrateMs(18L)
    }

    private fun vibrateMedium() {
        if (!settings.vibrationEnabled) return
        vibrateMs(34L)
    }

    private fun vibrateMs(durationMs: Long) {
        val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        } ?: return
        vibrator.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
    }

    private fun dpToPx(dp: Float): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            dp,
            context.resources.displayMetrics
        ).toInt()
    }

    /**
     * Custom multi-touch touchpad supporting:
     * - 1-finger drag: cursor movement
     * - 1-finger tap / double-tap: left click / double-click
     * - 2-finger vertical drag: scroll up / down
     * - 2-finger tap: right-click equivalent
     */
    private inner class TouchpadSurfaceView(context: Context) : View(context) {
        private var lastX = 0f
        private var lastY = 0f
        private var downX = 0f
        private var downY = 0f
        private var downTime = 0L
        private var lastSingleTapTime = 0L
        private var maxPointers = 0
        private var twoFingerLastY = 0f
        private var twoFingerScrollAccum = 0f
        private var didScroll = false

        private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#27272A")
            strokeWidth = 2f
        }
        private val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#71717A")
            textSize = dpToPx(11f).toFloat()
            textAlign = Paint.Align.CENTER
            letterSpacing = 0.14f
        }

        init {
            background = GradientDrawable().apply {
                cornerRadius = dpToPx(12f).toFloat()
                setColor(Color.parseColor("#141416"))
                setStroke(dpToPx(1f), Color.parseColor("#27272A"))
            }
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val step = dpToPx(24f).toFloat()
            var x = step
            while (x < width) {
                var y = step
                while (y < height) {
                    canvas.drawPoint(x, y, gridPaint)
                    y += step
                }
                x += step
            }
            canvas.drawText("TOUCHPAD", width / 2f, height / 2f + dpToPx(4f), labelPaint)
        }

        @SuppressLint("ClickableViewAccessibility")
        override fun onTouchEvent(event: MotionEvent): Boolean {
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    downX = event.x
                    downY = event.y
                    lastX = event.x
                    lastY = event.y
                    downTime = System.currentTimeMillis()
                    maxPointers = 1
                    twoFingerScrollAccum = 0f
                    didScroll = false
                    return true
                }
                MotionEvent.ACTION_POINTER_DOWN -> {
                    maxPointers = maxOf(maxPointers, event.pointerCount)
                    if (event.pointerCount == 2) {
                        twoFingerLastY = (event.getY(0) + event.getY(1)) / 2f
                    }
                    return true
                }
                MotionEvent.ACTION_MOVE -> {
                    if (event.pointerCount == 2) {
                        val avgY = (event.getY(0) + event.getY(1)) / 2f
                        val dy = avgY - twoFingerLastY
                        twoFingerLastY = avgY
                        twoFingerScrollAccum += dy
                        if (abs(twoFingerScrollAccum) > dpToPx(26f)) {
                            didScroll = true
                            triggerScroll(scrollUp = twoFingerScrollAccum > 0f)
                            twoFingerScrollAccum = 0f
                        }
                    } else if (event.pointerCount == 1 && maxPointers == 1) {
                        val dx = event.x - lastX
                        val dy = event.y - lastY
                        lastX = event.x
                        lastY = event.y
                        moveCursorBy(dx, dy)
                    }
                    return true
                }
                MotionEvent.ACTION_UP -> {
                    val elapsed = System.currentTimeMillis() - downTime
                    val totalMove = hypot((event.x - downX).toDouble(), (event.y - downY).toDouble())
                    if (maxPointers >= 2 && !didScroll && elapsed < 320L) {
                        triggerRightClick()
                    } else if (maxPointers == 1 && totalMove < dpToPx(10f) && elapsed < 240L) {
                        val now = System.currentTimeMillis()
                        if (now - lastSingleTapTime < 280L) {
                            lastSingleTapTime = 0L
                            triggerDoubleClick()
                        } else {
                            lastSingleTapTime = now
                            triggerLeftClick()
                        }
                    }
                    return true
                }
            }
            return super.onTouchEvent(event)
        }
    }

    /**
     * High-contrast monochrome on-screen mouse cursor rendered on TYPE_APPLICATION_OVERLAY.
     */
    private inner class CursorPointerView(context: Context) : View(context) {
        private var sizePx = dpToPx(28f).toFloat()
        private var dragLocked = false
        private var showPulse = false

        private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            style = Paint.Style.FILL
        }
        private val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK
            style = Paint.Style.STROKE
            strokeWidth = 4f
            strokeJoin = Paint.Join.ROUND
        }
        private val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            style = Paint.Style.STROKE
            strokeWidth = 3f
        }

        fun setPointerSizeDp(dp: Float) {
            sizePx = dpToPx(dp).toFloat()
            invalidate()
        }

        fun setDragLocked(locked: Boolean) {
            dragLocked = locked
            invalidate()
        }

        fun pulseFeedback() {
            showPulse = true
            invalidate()
            postDelayed({
                showPulse = false
                invalidate()
            }, 150L)
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val s = sizePx
            if (showPulse || dragLocked) {
                canvas.drawCircle(s * 0.2f, s * 0.2f, s * 0.28f, ringPaint)
            }
            val arrow = Path().apply {
                moveTo(4f, 4f)
                lineTo(4f, s * 0.86f)
                lineTo(s * 0.28f, s * 0.66f)
                lineTo(s * 0.44f, s * 0.96f)
                lineTo(s * 0.56f, s * 0.90f)
                lineTo(s * 0.40f, s * 0.60f)
                lineTo(s * 0.72f, s * 0.60f)
                close()
            }
            canvas.drawPath(arrow, fillPaint)
            canvas.drawPath(arrow, strokePaint)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/accessibility/VirtualMouseAccessibilityService.kt',
    language: 'kotlin',
    category: 'Accessibility & Overlay',
    summary: 'Foreground AccessibilityService connecting SettingsRepository, GestureDispatcher, and FloatingOverlayManager.',
    content: `package com.virtualmouse.app.accessibility

import android.accessibilityservice.AccessibilityService
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.view.accessibility.AccessibilityEvent
import androidx.core.app.NotificationCompat
import com.virtualmouse.app.MainActivity
import com.virtualmouse.app.R
import com.virtualmouse.app.data.SettingsRepository
import com.virtualmouse.app.overlay.FloatingOverlayManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class VirtualMouseAccessibilityService : AccessibilityService() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private lateinit var settingsRepository: SettingsRepository
    private lateinit var gestureDispatcher: GestureDispatcher
    private lateinit var overlayManager: FloatingOverlayManager

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        _isConnected.value = true

        settingsRepository = SettingsRepository(applicationContext)
        gestureDispatcher = GestureDispatcher(this)
        overlayManager = FloatingOverlayManager(
            context = applicationContext,
            gestureDispatcher = gestureDispatcher,
            onPanelResized = { widthDp, heightDp ->
                serviceScope.launch {
                    settingsRepository.update {
                        it.copy(panelWidthDp = widthDp, panelHeightDp = heightDp)
                    }
                }
            }
        )

        startForegroundSafely()

        serviceScope.launch {
            settingsRepository.settingsFlow.collect { settings ->
                overlayManager.applySettings(settings)
            }
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Window state updates are inspected on demand during context-click lookup.
    }

    override fun onInterrupt() {
        if (::gestureDispatcher.isInitialized) {
            gestureDispatcher.cancelDragIfActive()
        }
    }

    override fun onUnbind(intent: Intent?): Boolean {
        cleanupOverlay()
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        cleanupOverlay()
        super.onDestroy()
    }

    private fun cleanupOverlay() {
        _isConnected.value = false
        if (instance == this) instance = null
        if (::overlayManager.isInitialized) {
            overlayManager.detach()
        }
        serviceScope.cancel()
    }

    fun moveCursorFromActivity(dx: Float, dy: Float) {
        if (::overlayManager.isInitialized) overlayManager.moveCursorBy(dx, dy)
    }

    fun leftClickFromActivity() {
        if (::overlayManager.isInitialized) overlayManager.triggerLeftClick()
    }

    fun doubleClickFromActivity() {
        if (::overlayManager.isInitialized) overlayManager.triggerDoubleClick()
    }

    fun longPressFromActivity() {
        if (::overlayManager.isInitialized) overlayManager.triggerLongPress()
    }

    fun rightClickFromActivity() {
        if (::overlayManager.isInitialized) overlayManager.triggerRightClick()
    }

    fun scrollFromActivity(scrollUp: Boolean) {
        if (::overlayManager.isInitialized) overlayManager.triggerScroll(scrollUp)
    }

    fun toggleDragLockFromActivity() {
        if (::overlayManager.isInitialized) overlayManager.toggleDragLock()
    }

    private fun startForegroundSafely() {
        val manager = getSystemService(NotificationManager::class.java)
        val channel = NotificationChannel(
            CHANNEL_ID,
            getString(R.string.notification_channel_name),
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = getString(R.string.notification_channel_desc)
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)

        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_cursor_arrow)
            .setContentTitle(getString(R.string.notification_title))
            .setContentText(getString(R.string.notification_body))
            .setContentIntent(openIntent)
            .setOngoing(true)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    companion object {
        private const val CHANNEL_ID = "virtual_mouse_overlay_channel"
        private const val NOTIFICATION_ID = 1001

        @Volatile
        var instance: VirtualMouseAccessibilityService? = null
            private set

        private val _isConnected = MutableStateFlow(false)
        val isConnected: StateFlow<Boolean> = _isConnected.asStateFlow()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/virtualmouse/app/receiver/BootReceiver.kt',
    language: 'kotlin',
    category: 'Accessibility & Overlay',
    summary: 'Respects Android boot policies to re-enable floating overlay state when Start on Boot is active.',
    content: `package com.virtualmouse.app.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.virtualmouse.app.data.SettingsRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

/**
 * Android automatically reconnects user-enabled AccessibilityServices after reboot.
 * This receiver ensures the stored floatingModeEnabled flag aligns with the user's
 * Start on Boot preference once the device finishes unlocking.
 */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        if (action != Intent.ACTION_BOOT_COMPLETED && action != Intent.ACTION_LOCKED_BOOT_COMPLETED) {
            return
        }

        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val repo = SettingsRepository(context.applicationContext)
                val current = repo.settingsFlow.first()
                if (!current.startOnBoot && current.floatingModeEnabled) {
                    repo.update { it.copy(floatingModeEnabled = false) }
                }
            } finally {
                pendingResult.finish()
            }
        }
    }
}
`,
  },
];
