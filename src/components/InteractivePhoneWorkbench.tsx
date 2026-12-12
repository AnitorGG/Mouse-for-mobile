import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  Eye,
  EyeOff,
  GripHorizontal,
  Hand,
  Minus,
  MousePointer2,
  RotateCcw,
  Settings as SettingsIcon,
  Star,
  Trash2,
} from 'lucide-react';
import { GestureDispatchEvent, MouseSettings } from '../types/mouse';

interface InteractivePhoneWorkbenchProps {
  settings: MouseSettings;
  onUpdateSettings: (updater: (prev: MouseSettings) => MouseSettings) => void;
}

interface DemoCard {
  id: string;
  title: string;
  subtitle: string;
  starred: boolean;
  pinned: boolean;
  taps: number;
}

const INITIAL_DEMO_CARDS: DemoCard[] = [
  {
    id: 'card-1',
    title: 'Android Accessibility Gesture Target',
    subtitle: 'Single click to increment · Double click to star · Right click for menu',
    starred: false,
    pinned: true,
    taps: 0,
  },
  {
    id: 'card-2',
    title: 'Draggable Priority Queue Item',
    subtitle: 'Toggle DRAG on the floating panel, glide cursor, then press DROP',
    starred: true,
    pinned: false,
    taps: 0,
  },
  {
    id: 'card-3',
    title: 'Document Reader Viewport',
    subtitle: 'Test Scroll ↑ / Scroll ↓ buttons or two-finger touchpad scroll',
    starred: false,
    pinned: false,
    taps: 0,
  },
  {
    id: 'card-4',
    title: 'Context Action Sheet Surface',
    subtitle: 'Right click invokes ACTION_CONTEXT_CLICK or 600ms long-press',
    starred: false,
    pinned: false,
    taps: 0,
  },
  {
    id: 'card-5',
    title: 'One-Handed Reachability Target',
    subtitle: 'Reach top-corner controls without repositioning your thumb',
    starred: false,
    pinned: false,
    taps: 0,
  },
  {
    id: 'card-6',
    title: 'Bottom Feed Verification Item',
    subtitle: 'Scroll down to confirm continuous dispatchGesture swipe coverage',
    starred: false,
    pinned: false,
    taps: 0,
  },
];

const PHONE_WIDTH = 368;
const PHONE_HEIGHT = 720;

export const InteractivePhoneWorkbench: React.FC<InteractivePhoneWorkbenchProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [phoneScreen, setPhoneScreen] = useState<'controller' | 'settings'>('controller');
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragLocked, setIsDragLocked] = useState(false);
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 184, y: 168 });
  const [cursorPulse, setCursorPulse] = useState(false);
  const [panelPos, setPanelPos] = useState({ x: 34, y: 400 });
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const [isResizingPanel, setIsResizingPanel] = useState(false);
  const [cards, setCards] = useState<DemoCard[]>(INITIAL_DEMO_CARDS);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    cardId: string;
    cardTitle: string;
  } | null>(null);
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [dispatchLog, setDispatchLog] = useState<GestureDispatchEvent[]>([]);
  const [quickToggles, setQuickToggles] = useState({
    focusMode: false,
    readingLayout: true,
  });

  const phoneContainerRef = useRef<HTMLDivElement | null>(null);
  const feedScrollRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const leftBtnLongPressTimerRef = useRef<number | null>(null);
  const leftBtnLongPressedRef = useRef(false);
  const leftBtnLastTapRef = useRef(0);

  // Touchpad tracking refs
  const padActiveRef = useRef(false);
  const padLastPosRef = useRef({ x: 0, y: 0 });
  const padDownPosRef = useRef({ x: 0, y: 0 });
  const padDownTimeRef = useRef(0);
  const padLastTapTimeRef = useRef(0);
  const padTwoFingerRef = useRef(false);
  const padTwoFingerLastYRef = useRef(0);
  const padTwoFingerMovedRef = useRef(false);

  // Floating panel drag & resize tracking refs
  const panelDraggingRef = useRef(false);
  const panelDragStartRef = useRef({ pointerX: 0, pointerY: 0, origX: 0, origY: 0, moved: false });
  const panelResizingRef = useRef(false);
  const panelResizeStartRef = useRef({ pointerX: 0, pointerY: 0, origW: 300, origH: 276 });

  const cursorPosRef = useRef(cursorPos);
  cursorPosRef.current = cursorPos;

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const pushLog = useCallback((action: string, apiCall: string, detail: string) => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    setDispatchLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time,
        action,
        apiCall,
        detail,
      },
      ...prev.slice(0, 17),
    ]);
  }, []);

  const showNotice = useCallback((message: string) => {
    setToastNotice(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastNotice(null), 2800);
  }, []);

  const triggerHapticAndPulse = useCallback((durationMs = 18) => {
    setCursorPulse(true);
    window.setTimeout(() => setCursorPulse(false), 160);
    if (settingsRef.current.vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(durationMs);
      } catch {
        // Ignore browsers blocking vibration without user gesture
      }
    }
  }, []);

  const moveCursorBy = useCallback(
    (dx: number, dy: number) => {
      const factor = settingsRef.current.cursorSensitivity * settingsRef.current.touchpadSensitivity;
      setCursorPos((prev) => {
        const nextX = Math.max(8, Math.min(PHONE_WIDTH - 10, prev.x + dx * factor));
        const nextY = Math.max(36, Math.min(PHONE_HEIGHT - 12, prev.y + dy * factor));
        return { x: nextX, y: nextY };
      });
    },
    []
  );

  // Find target inside phone viewport at virtual cursor coordinates
  const hitTestUnderCursor = useCallback(() => {
    const phoneEl = phoneContainerRef.current;
    if (!phoneEl) return null;
    const rect = phoneEl.getBoundingClientRect();
    const clientX = rect.left + cursorPosRef.current.x;
    const clientY = rect.top + cursorPosRef.current.y;

    const elements = document.elementsFromPoint(clientX, clientY);
    for (const el of elements) {
      if (el instanceof HTMLElement && el.dataset.vmTarget) {
        return {
          type: el.dataset.vmTarget,
          id: el.dataset.vmId ?? '',
          title: el.dataset.vmTitle ?? '',
        };
      }
    }
    return null;
  }, []);

  const performLeftClick = useCallback(() => {
    const { x, y } = cursorPosRef.current;
    triggerHapticAndPulse(16);

    if (contextMenu) {
      const hit = hitTestUnderCursor();
      if (hit?.type === 'context-action') {
        if (hit.id === 'pin') {
          setCards((prev) =>
            prev.map((c) => (c.id === contextMenu.cardId ? { ...c, pinned: !c.pinned } : c))
          );
          showNotice('Toggled pin via Context Menu');
        } else if (hit.id === 'star') {
          setCards((prev) =>
            prev.map((c) => (c.id === contextMenu.cardId ? { ...c, starred: !c.starred } : c))
          );
          showNotice('Toggled star via Context Menu');
        } else if (hit.id === 'delete') {
          setCards((prev) => prev.filter((c) => c.id !== contextMenu.cardId));
          showNotice('Removed item via Context Menu');
        }
        setContextMenu(null);
        pushLog(
          'Left Click',
          `dispatchGesture(tap 45ms @ ${Math.round(x)}, ${Math.round(y)})`,
          `Activated context action: ${hit.id}`
        );
        return;
      }
      setContextMenu(null);
    }

    const hit = hitTestUnderCursor();
    if (hit?.type === 'demo-card') {
      setCards((prev) =>
        prev.map((c) => (c.id === hit.id ? { ...c, taps: c.taps + 1 } : c))
      );
      showNotice(`Clicked "${hit.title}"`);
      pushLog(
        'Left Click',
        `dispatchGesture(tap 45ms @ ${Math.round(x)}, ${Math.round(y)})`,
        `Real tap hit "${hit.title}"`
      );
    } else if (hit?.type === 'quick-toggle') {
      if (hit.id === 'focus') {
        setQuickToggles((prev) => ({ ...prev, focusMode: !prev.focusMode }));
      } else if (hit.id === 'reading') {
        setQuickToggles((prev) => ({ ...prev, readingLayout: !prev.readingLayout }));
      }
      pushLog(
        'Left Click',
        `dispatchGesture(tap 45ms @ ${Math.round(x)}, ${Math.round(y)})`,
        `Toggled Android control "${hit.id}"`
      );
    } else if (hit?.type === 'reset-cards') {
      setCards(INITIAL_DEMO_CARDS);
      showNotice('Restored demo cards');
      pushLog(
        'Left Click',
        `dispatchGesture(tap 45ms @ ${Math.round(x)}, ${Math.round(y)})`,
        'Reset Android demo feed'
      );
    } else {
      pushLog(
        'Left Click',
        `dispatchGesture(tap 45ms @ ${Math.round(x)}, ${Math.round(y)})`,
        'Dispatched single tap at cursor coordinates'
      );
    }
  }, [contextMenu, hitTestUnderCursor, pushLog, showNotice, triggerHapticAndPulse]);

  const performDoubleClick = useCallback(() => {
    const { x, y } = cursorPosRef.current;
    triggerHapticAndPulse(22);
    const hit = hitTestUnderCursor();

    if (hit?.type === 'demo-card') {
      setCards((prev) =>
        prev.map((c) => (c.id === hit.id ? { ...c, starred: !c.starred } : c))
      );
      showNotice(`Double-clicked "${hit.title}" (toggled star)`);
      pushLog(
        'Double Click',
        `dispatchGesture(2×40ms, 85ms gap @ ${Math.round(x)}, ${Math.round(y)})`,
        `Starred/unstarred "${hit.title}"`
      );
    } else {
      showNotice('Dispatched double-click at cursor');
      pushLog(
        'Double Click',
        `dispatchGesture(2×40ms, 85ms gap @ ${Math.round(x)}, ${Math.round(y)})`,
        'Chained dual tap via GestureResultCallback'
      );
    }
  }, [hitTestUnderCursor, pushLog, showNotice, triggerHapticAndPulse]);

  const performLongPress = useCallback(() => {
    const { x, y } = cursorPosRef.current;
    triggerHapticAndPulse(36);
    const hit = hitTestUnderCursor();
    if (hit?.type === 'demo-card') {
      setContextMenu({
        x: Math.min(PHONE_WIDTH - 178, Math.max(14, x)),
        y: Math.min(PHONE_HEIGHT - 150, Math.max(64, y)),
        cardId: hit.id,
        cardTitle: hit.title,
      });
      showNotice(`Long-pressed "${hit.title}"`);
      pushLog(
        'Long Press',
        `dispatchGesture(hold 620ms @ ${Math.round(x)}, ${Math.round(y)})`,
        `Opened contextual action menu for "${hit.title}"`
      );
    } else {
      showNotice('Dispatched 620ms long-press gesture');
      pushLog(
        'Long Press',
        `dispatchGesture(hold 620ms @ ${Math.round(x)}, ${Math.round(y)})`,
        'Completed long-press hold stroke'
      );
    }
  }, [hitTestUnderCursor, pushLog, showNotice, triggerHapticAndPulse]);

  const performRightClick = useCallback(() => {
    const { x, y } = cursorPosRef.current;
    triggerHapticAndPulse(30);
    const hit = hitTestUnderCursor();

    if (hit?.type === 'demo-card') {
      setContextMenu({
        x: Math.min(PHONE_WIDTH - 178, Math.max(14, x)),
        y: Math.min(PHONE_HEIGHT - 150, Math.max(64, y)),
        cardId: hit.id,
        cardTitle: hit.title,
      });
      showNotice(`Context menu opened for "${hit.title}"`);
      pushLog(
        'Right Click',
        `node.performAction(ACTION_CONTEXT_CLICK @ ${Math.round(x)}, ${Math.round(y)})`,
        `Native context menu supported on "${hit.title}"`
      );
    } else {
      setContextMenu(null);
      showNotice('No native right-click on surface — sent 600ms long-press fallback');
      pushLog(
        'Right Click Fallback',
        `dispatchGesture(longPress 600ms @ ${Math.round(x)}, ${Math.round(y)})`,
        'Android non-root limitation: target lacked ACTION_CONTEXT_CLICK'
      );
    }
  }, [hitTestUnderCursor, pushLog, showNotice, triggerHapticAndPulse]);

  const performScroll = useCallback(
    (scrollUp: boolean) => {
      const { x, y } = cursorPosRef.current;
      const delta = Math.round(140 * settingsRef.current.scrollSpeed);
      if (feedScrollRef.current) {
        feedScrollRef.current.scrollBy({
          top: scrollUp ? -delta : delta,
          behavior: 'smooth',
        });
      }
      pushLog(
        scrollUp ? 'Scroll Up' : 'Scroll Down',
        `dispatchGesture(swipe ${scrollUp ? 'down→up content' : 'up→down content'} @ x=${Math.round(x)})`,
        `Distance scaled by ${settingsRef.current.scrollSpeed.toFixed(1)}× (${delta}px)`
      );
    },
    [pushLog]
  );

  const toggleDragLock = useCallback(() => {
    const { x, y } = cursorPosRef.current;
    triggerHapticAndPulse(28);
    if (!isDragLocked) {
      const hit = hitTestUnderCursor();
      setIsDragLocked(true);
      if (hit?.type === 'demo-card') {
        setDraggingCardId(hit.id);
        showNotice(`Holding "${hit.title}" — move cursor, then tap DROP`);
        pushLog(
          'Drag Start',
          `StrokeDescription(willContinue=true @ ${Math.round(x)}, ${Math.round(y)})`,
          `Picked up "${hit.title}" for drag-and-drop`
        );
      } else {
        setDraggingCardId(null);
        showNotice('Drag Lock ON — move cursor and tap DROP to release');
        pushLog(
          'Drag Start',
          `StrokeDescription(willContinue=true @ ${Math.round(x)}, ${Math.round(y)})`,
          'Continuous drag stroke started'
        );
      }
    } else {
      const dropHit = hitTestUnderCursor();
      if (draggingCardId && dropHit?.type === 'demo-card' && dropHit.id !== draggingCardId) {
        setCards((prev) => {
          const fromIndex = prev.findIndex((c) => c.id === draggingCardId);
          const toIndex = prev.findIndex((c) => c.id === dropHit.id);
          if (fromIndex === -1 || toIndex === -1) return prev;
          const next = [...prev];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return next;
        });
        showNotice('Dropped item in new position');
        pushLog(
          'Drag End',
          `continueStroke(willContinue=false @ ${Math.round(x)}, ${Math.round(y)})`,
          `Reordered card onto "${dropHit.title}"`
        );
      } else {
        showNotice('Drag gesture released');
        pushLog(
          'Drag End',
          `continueStroke(willContinue=false @ ${Math.round(x)}, ${Math.round(y)})`,
          'Released continuous drag stroke'
        );
      }
      setIsDragLocked(false);
      setDraggingCardId(null);
    }
  }, [draggingCardId, hitTestUnderCursor, isDragLocked, pushLog, showNotice, triggerHapticAndPulse]);

  // Logical Left button handlers (tap, double-tap, long-press)
  const handleLogicalLeftDown = () => {
    leftBtnLongPressedRef.current = false;
    leftBtnLongPressTimerRef.current = window.setTimeout(() => {
      leftBtnLongPressedRef.current = true;
      performLongPress();
    }, 460);
  };

  const handleLogicalLeftUp = () => {
    if (leftBtnLongPressTimerRef.current) {
      window.clearTimeout(leftBtnLongPressTimerRef.current);
      leftBtnLongPressTimerRef.current = null;
    }
    if (leftBtnLongPressedRef.current) return;
    const now = Date.now();
    if (now - leftBtnLastTapRef.current < 280) {
      leftBtnLastTapRef.current = 0;
      performDoubleClick();
    } else {
      leftBtnLastTapRef.current = now;
      performLeftClick();
    }
  };

  const handleLogicalLeftCancel = () => {
    if (leftBtnLongPressTimerRef.current) {
      window.clearTimeout(leftBtnLongPressTimerRef.current);
      leftBtnLongPressTimerRef.current = null;
    }
  };

  // Touchpad mouse/pointer handlers (1-finger glide, tap, double-tap, wheel scroll, right-click)
  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) {
      e.preventDefault();
      performRightClick();
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    padActiveRef.current = true;
    padLastPosRef.current = { x: e.clientX, y: e.clientY };
    padDownPosRef.current = { x: e.clientX, y: e.clientY };
    padDownTimeRef.current = Date.now();
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!padActiveRef.current || padTwoFingerRef.current) return;
    const dx = e.clientX - padLastPosRef.current.x;
    const dy = e.clientY - padLastPosRef.current.y;
    padLastPosRef.current = { x: e.clientX, y: e.clientY };
    if (e.shiftKey && Math.abs(dy) > 10) {
      performScroll(dy > 0);
      return;
    }
    moveCursorBy(dx, dy);
  };

  const handlePadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!padActiveRef.current) return;
    padActiveRef.current = false;
    const dist = Math.hypot(
      e.clientX - padDownPosRef.current.x,
      e.clientY - padDownPosRef.current.y
    );
    const elapsed = Date.now() - padDownTimeRef.current;
    if (dist < 7 && elapsed < 260 && !padTwoFingerRef.current) {
      const now = Date.now();
      if (now - padLastTapTimeRef.current < 280) {
        padLastTapTimeRef.current = 0;
        performDoubleClick();
      } else {
        padLastTapTimeRef.current = now;
        performLeftClick();
      }
    }
  };

  // Real multi-touch support on touchscreens (2-finger scroll & 2-finger tap right-click)
  const handlePadTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      padTwoFingerRef.current = true;
      padTwoFingerMovedRef.current = false;
      padTwoFingerLastYRef.current = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      padDownTimeRef.current = Date.now();
    }
  };

  const handlePadTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && padTwoFingerRef.current) {
      const avgY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const dy = avgY - padTwoFingerLastYRef.current;
      if (Math.abs(dy) > 22) {
        padTwoFingerMovedRef.current = true;
        padTwoFingerLastYRef.current = avgY;
        performScroll(dy > 0);
      }
    }
  };

  const handlePadTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (padTwoFingerRef.current && e.touches.length === 0) {
      const elapsed = Date.now() - padDownTimeRef.current;
      if (!padTwoFingerMovedRef.current && elapsed < 320) {
        performRightClick();
      }
      padTwoFingerRef.current = false;
    }
  };

  const handlePadWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    performScroll(e.deltaY < 0);
  };

  // Movable Floating Panel drag handlers
  const handlePanelDragStart = (e: React.PointerEvent<HTMLElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    panelDraggingRef.current = true;
    setIsDraggingPanel(true);
    panelDragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: panelPos.x,
      origY: panelPos.y,
      moved: false,
    };
  };

  const handlePanelDragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!panelDraggingRef.current) return;
    const dx = e.clientX - panelDragStartRef.current.pointerX;
    const dy = e.clientY - panelDragStartRef.current.pointerY;
    if (Math.hypot(dx, dy) > 5) {
      panelDragStartRef.current.moved = true;
    }
    const activeW = isMinimized ? 48 : settingsRef.current.panelWidth;
    const activeH = isMinimized ? 48 : settingsRef.current.panelHeight;
    const maxX = Math.max(8, PHONE_WIDTH - activeW - 8);
    const maxY = Math.max(44, PHONE_HEIGHT - activeH - 8);
    setPanelPos({
      x: Math.max(8, Math.min(maxX, panelDragStartRef.current.origX + dx)),
      y: Math.max(44, Math.min(maxY, panelDragStartRef.current.origY + dy)),
    });
  };

  const handlePanelDragEnd = (expandIfNotMoved = false) => {
    if (!panelDraggingRef.current) return;
    const moved = panelDragStartRef.current.moved;
    panelDraggingRef.current = false;
    setIsDraggingPanel(false);
    if (moved) {
      pushLog(
        'Move GUI',
        `windowManager.updateViewLayout(x=${Math.round(panelPos.x)}, y=${Math.round(panelPos.y)})`,
        'Repositioned floating Virtual Mouse overlay'
      );
    } else if (expandIfNotMoved) {
      setIsMinimized(false);
    }
  };

  // Floating Panel bottom-right corner resize handlers
  const handlePanelResizeStart = (e: React.PointerEvent<HTMLElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    panelResizingRef.current = true;
    setIsResizingPanel(true);
    panelResizeStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origW: settingsRef.current.panelWidth,
      origH: settingsRef.current.panelHeight,
    };
  };

  const handlePanelResizeMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!panelResizingRef.current) return;
    const dx = e.clientX - panelResizeStartRef.current.pointerX;
    const dy = e.clientY - panelResizeStartRef.current.pointerY;
    const maxAllowedW = Math.min(352, PHONE_WIDTH - panelPos.x - 8);
    const maxAllowedH = Math.min(440, PHONE_HEIGHT - panelPos.y - 8);
    const nextW = Math.round(
      Math.max(216, Math.min(Math.max(216, maxAllowedW), panelResizeStartRef.current.origW + dx))
    );
    const nextH = Math.round(
      Math.max(214, Math.min(Math.max(214, maxAllowedH), panelResizeStartRef.current.origH + dy))
    );
    onUpdateSettings((prev) => ({
      ...prev,
      panelWidth: nextW,
      panelHeight: nextH,
    }));
  };

  const handlePanelResizeEnd = () => {
    if (!panelResizingRef.current) return;
    panelResizingRef.current = false;
    setIsResizingPanel(false);
    pushLog(
      'Resize GUI',
      `windowManager.updateViewLayout(w=${settingsRef.current.panelWidth}, h=${settingsRef.current.panelHeight})`,
      'Updated floating panel dimensions'
    );
  };

  // Keep panel inside phone bounds whenever resized via Settings sliders
  useEffect(() => {
    if (isMinimized) return;
    const maxX = Math.max(8, PHONE_WIDTH - settings.panelWidth - 8);
    const maxY = Math.max(44, PHONE_HEIGHT - settings.panelHeight - 8);
    setPanelPos((prev) => {
      const clampedX = Math.max(8, Math.min(maxX, prev.x));
      const clampedY = Math.max(44, Math.min(maxY, prev.y));
      if (clampedX === prev.x && clampedY === prev.y) return prev;
      return { x: clampedX, y: clampedY };
    });
  }, [settings.panelWidth, settings.panelHeight, isMinimized]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (leftBtnLongPressTimerRef.current) window.clearTimeout(leftBtnLongPressTimerRef.current);
    };
  }, []);

  const leftButtonIsPrimary = !settings.leftHandedMode;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-8 items-start">
      {/* Left/Main Stage: Interactive Android Phone Viewport + Live Overlay */}
      <div className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight">
              On-Device Android Simulator
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Glide the touchpad to move the cursor, click targets, right-click for context menus, or drag items across the screen.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-lg">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({ ...prev, floatingModeEnabled: true }))
              }
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                settings.floatingModeEnabled
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Floating Overlay
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateSettings((prev) => ({ ...prev, floatingModeEnabled: false }));
                setPhoneScreen('controller');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !settings.floatingModeEnabled
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Full-Screen App
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8">
          {/* Interactive Android Device Frame */}
          <div
            ref={phoneContainerRef}
            style={{ width: PHONE_WIDTH, height: PHONE_HEIGHT }}
            className="relative shrink-0 rounded-[36px] border-[3px] border-zinc-700 bg-[#09090B] overflow-hidden select-none shadow-2xl shadow-black/60"
          >
            {/* Android Status Bar */}
            <div className="h-9 px-6 flex items-center justify-between text-[11px] font-mono tabular-nums text-zinc-400 border-b border-zinc-900 bg-[#09090B] relative z-10">
              <span>10:17</span>
              <div className="w-16 h-3.5 rounded-full bg-zinc-900 border border-zinc-800" />
              <span>API 35</span>
            </div>

            {settings.floatingModeEnabled ? (
              /* Mode A: Underlying Android App Screen with Floating Virtual Mouse Overlay */
              <div className="relative w-full h-[calc(100%-36px)] bg-[#09090B]">
                {/* Underlying Android App Content */}
                <div
                  ref={feedScrollRef}
                  className="h-full overflow-y-auto px-4 pt-4 pb-80 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-500">Android Workspace · Test Target</p>
                      <h3 className="text-base font-semibold text-white mt-0.5">
                        Interactive Surface
                      </h3>
                    </div>
                    <button
                      type="button"
                      data-vm-target="reset-cards"
                      onClick={() => setCards(INITIAL_DEMO_CARDS)}
                      className="h-9 px-3 rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 hover:text-white flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  </div>

                  {/* Quick Interactive Android Switches */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div
                      data-vm-target="quick-toggle"
                      data-vm-id="focus"
                      onClick={() =>
                        setQuickToggles((prev) => ({ ...prev, focusMode: !prev.focusMode }))
                      }
                      className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                        quickToggles.focusMode
                          ? 'bg-white text-black border-white'
                          : 'bg-[#121214] text-zinc-300 border-zinc-800'
                      }`}
                    >
                      <div className="text-xs font-semibold">Focus Filter</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          quickToggles.focusMode ? 'text-zinc-700' : 'text-zinc-500'
                        }`}
                      >
                        {quickToggles.focusMode ? 'Enabled' : 'Tap via cursor'}
                      </div>
                    </div>
                    <div
                      data-vm-target="quick-toggle"
                      data-vm-id="reading"
                      onClick={() =>
                        setQuickToggles((prev) => ({
                          ...prev,
                          readingLayout: !prev.readingLayout,
                        }))
                      }
                      className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                        quickToggles.readingLayout
                          ? 'bg-white text-black border-white'
                          : 'bg-[#121214] text-zinc-300 border-zinc-800'
                      }`}
                    >
                      <div className="text-xs font-semibold">Compact Feed</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          quickToggles.readingLayout ? 'text-zinc-700' : 'text-zinc-500'
                        }`}
                      >
                        {quickToggles.readingLayout ? 'Active' : 'Standard'}
                      </div>
                    </div>
                  </div>

                  {/* Scrollable / Clickable / Right-Clickable / Draggable Demo Cards */}
                  <div className="space-y-2.5 pt-1">
                    {cards.map((card) => {
                      const isBeingDragged = draggingCardId === card.id;
                      return (
                        <div
                          key={card.id}
                          data-vm-target="demo-card"
                          data-vm-id={card.id}
                          data-vm-title={card.title}
                          className={`p-3.5 rounded-xl border transition-colors ${
                            isBeingDragged
                              ? 'bg-zinc-800 border-white border-dashed'
                              : 'bg-[#121214] border-zinc-800/90 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">
                                {card.title}
                              </div>
                              <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                                {card.subtitle}
                              </p>
                            </div>
                            <Star
                              className={`w-4 h-4 shrink-0 ${
                                card.starred
                                  ? 'fill-white text-white'
                                  : 'text-zinc-600'
                              }`}
                            />
                          </div>
                          <div className="mt-2.5 flex items-center gap-2 text-[11px] font-mono tabular-nums text-zinc-500">
                            <span>{card.taps} clicks</span>
                            <span aria-hidden="true">·</span>
                            <span>{card.pinned ? 'Pinned' : 'Unpinned'}</span>
                            {isBeingDragged && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-white">Dragging</span>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Native-Style Android Context Menu (Opened by Right Click / Long Press) */}
                {contextMenu && (
                  <div
                    style={{ left: contextMenu.x, top: contextMenu.y - 36 }}
                    className="absolute z-30 w-44 rounded-xl border border-zinc-700 bg-[#141416] shadow-2xl overflow-hidden"
                  >
                    <div className="px-3 py-2 border-b border-zinc-800 text-[11px] text-zinc-400 truncate">
                      {contextMenu.cardTitle}
                    </div>
                    <button
                      type="button"
                      data-vm-target="context-action"
                      data-vm-id="pin"
                      onClick={() => {
                        setCards((prev) =>
                          prev.map((c) =>
                            c.id === contextMenu.cardId ? { ...c, pinned: !c.pinned } : c
                          )
                        );
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs text-white hover:bg-zinc-800 transition-colors"
                    >
                      Toggle Pin
                    </button>
                    <button
                      type="button"
                      data-vm-target="context-action"
                      data-vm-id="star"
                      onClick={() => {
                        setCards((prev) =>
                          prev.map((c) =>
                            c.id === contextMenu.cardId ? { ...c, starred: !c.starred } : c
                          )
                        );
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs text-white hover:bg-zinc-800 transition-colors border-t border-zinc-800/70"
                    >
                      Toggle Star
                    </button>
                    <button
                      type="button"
                      data-vm-target="context-action"
                      data-vm-id="delete"
                      onClick={() => {
                        setCards((prev) => prev.filter((c) => c.id !== contextMenu.cardId));
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-2.5 text-left text-xs text-zinc-300 hover:bg-zinc-800 transition-colors border-t border-zinc-800/70 flex items-center gap-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove Item
                    </button>
                  </div>
                )}

                {/* Toast Notice Banner */}
                {toastNotice && (
                  <div className="absolute top-3 left-3 right-3 z-40 pointer-events-none flex justify-center">
                    <div className="px-3.5 py-2 rounded-lg bg-white text-black text-xs font-medium shadow-lg text-center max-w-[92%]">
                      {toastNotice}
                    </div>
                  </div>
                )}

                {/* LAYER 2: Floating Movable & Resizable Virtual Mouse Control Panel */}
                <div
                  style={{
                    transform: `translate3d(${panelPos.x}px, ${panelPos.y - 36}px, 0)`,
                    opacity: settings.overlayAlpha,
                  }}
                  className="absolute top-0 left-0 z-30"
                >
                  {isMinimized ? (
                    <button
                      type="button"
                      onPointerDown={handlePanelDragStart}
                      onPointerMove={handlePanelDragMove}
                      onPointerUp={() => handlePanelDragEnd(true)}
                      aria-label="Expand Virtual Mouse panel"
                      className="w-12 h-12 rounded-full bg-white text-black border-2 border-black shadow-xl flex items-center justify-center font-semibold text-xs cursor-grab active:cursor-grabbing touch-none"
                    >
                      <MousePointer2 className="w-5 h-5" />
                    </button>
                  ) : (
                    <div
                      style={{
                        width: settings.panelWidth,
                        height: settings.panelHeight,
                      }}
                      className={`relative rounded-2xl border bg-[#0D0D0F]/95 backdrop-blur-md p-2.5 shadow-2xl flex flex-col transition-colors ${
                        isDraggingPanel || isResizingPanel
                          ? 'border-white'
                          : 'border-zinc-700'
                      }`}
                    >
                      {/* Draggable Header Bar */}
                      <div className="flex items-center justify-between gap-1.5 pb-2 shrink-0">
                        <div
                          onPointerDown={handlePanelDragStart}
                          onPointerMove={handlePanelDragMove}
                          onPointerUp={() => handlePanelDragEnd(false)}
                          title="Drag to move GUI"
                          className="flex items-center gap-1.5 flex-1 min-w-0 cursor-grab active:cursor-grabbing py-1 px-1.5 -ml-1 rounded-md hover:bg-zinc-800/70 transition-colors touch-none"
                        >
                          <GripHorizontal className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span className="text-[10px] font-semibold tracking-[0.12em] text-white truncate">
                            {settings.panelWidth < 250 ? 'MOUSE' : 'VIRTUAL MOUSE'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={toggleDragLock}
                            title="Toggle Drag and Drop Lock"
                            className={`h-7 px-2 rounded-md text-[10px] font-semibold border transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                              isDragLocked
                                ? 'bg-white text-black border-white'
                                : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:text-white'
                            }`}
                          >
                            <Hand className="w-3 h-3" />
                            {isDragLocked ? 'Drop' : 'Drag'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings((prev) => ({
                                ...prev,
                                cursorVisible: !prev.cursorVisible,
                              }))
                            }
                            aria-label={settings.cursorVisible ? 'Hide cursor' : 'Show cursor'}
                            className="h-7 w-7 rounded-md border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white flex items-center justify-center"
                          >
                            {settings.cursorVisible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsMinimized(true)}
                            aria-label="Minimize floating panel"
                            className="h-7 w-7 rounded-md border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Interactive Touchpad (grows/shrinks cleanly with GUI resize) */}
                      <div
                        onPointerDown={handlePadPointerDown}
                        onPointerMove={handlePadPointerMove}
                        onPointerUp={handlePadPointerUp}
                        onTouchStart={handlePadTouchStart}
                        onTouchMove={handlePadTouchMove}
                        onTouchEnd={handlePadTouchEnd}
                        onWheel={handlePadWheel}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          performRightClick();
                        }}
                        className="flex-1 min-h-[64px] rounded-xl border border-zinc-800 bg-[#141417] relative overflow-hidden cursor-crosshair touch-none flex flex-col items-center justify-center px-2"
                        style={{
                          backgroundImage:
                            'radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)',
                          backgroundSize: '18px 18px',
                        }}
                      >
                        <span className="text-[11px] font-medium tracking-[0.18em] text-zinc-300 pointer-events-none">
                          TOUCHPAD
                        </span>
                        {settings.panelHeight >= 250 && settings.panelWidth >= 255 && (
                          <span className="text-[10px] text-zinc-500 mt-1 pointer-events-none text-center">
                            Drag cursor · Wheel / 2-finger scroll
                          </span>
                        )}
                      </div>

                      {/* Left Click & Right Click Row */}
                      <div className="grid grid-cols-2 gap-1.5 mt-2 shrink-0">
                        <button
                          type="button"
                          onPointerDown={
                            leftButtonIsPrimary ? handleLogicalLeftDown : undefined
                          }
                          onPointerUp={
                            leftButtonIsPrimary ? handleLogicalLeftUp : undefined
                          }
                          onPointerCancel={
                            leftButtonIsPrimary ? handleLogicalLeftCancel : undefined
                          }
                          onClick={!leftButtonIsPrimary ? performRightClick : undefined}
                          className={`h-10 rounded-xl text-[10px] font-semibold tracking-wider transition-transform active:scale-[0.98] whitespace-nowrap px-1 truncate ${
                            leftButtonIsPrimary
                              ? 'bg-white text-black hover:bg-zinc-200'
                              : 'bg-zinc-900 text-white border border-zinc-700 hover:border-zinc-500'
                          }`}
                        >
                          {leftButtonIsPrimary ? 'LEFT CLICK' : 'RIGHT CLICK'}
                        </button>

                        <button
                          type="button"
                          onPointerDown={
                            !leftButtonIsPrimary ? handleLogicalLeftDown : undefined
                          }
                          onPointerUp={
                            !leftButtonIsPrimary ? handleLogicalLeftUp : undefined
                          }
                          onPointerCancel={
                            !leftButtonIsPrimary ? handleLogicalLeftCancel : undefined
                          }
                          onClick={leftButtonIsPrimary ? performRightClick : undefined}
                          className={`h-10 rounded-xl text-[10px] font-semibold tracking-wider transition-transform active:scale-[0.98] whitespace-nowrap px-1 truncate ${
                            !leftButtonIsPrimary
                              ? 'bg-white text-black hover:bg-zinc-200'
                              : 'bg-zinc-900 text-white border border-zinc-700 hover:border-zinc-500'
                          }`}
                        >
                          {leftButtonIsPrimary ? 'RIGHT CLICK' : 'LEFT CLICK'}
                        </button>
                      </div>

                      {/* Scroll Up & Scroll Down Row + Bottom-Right Resize Grip */}
                      <div className="flex items-center gap-1.5 mt-1.5 shrink-0">
                        <div className="grid grid-cols-2 gap-1.5 flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => performScroll(true)}
                            className="h-8 rounded-lg border border-zinc-800 bg-[#141417] text-[10px] font-medium text-zinc-200 hover:border-zinc-600 hover:text-white flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <ArrowUp className="w-3 h-3 shrink-0" />
                            <span>{settings.panelWidth < 250 ? '↑' : 'SCROLL ↑'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => performScroll(false)}
                            className="h-8 rounded-lg border border-zinc-800 bg-[#141417] text-[10px] font-medium text-zinc-200 hover:border-zinc-600 hover:text-white flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <ArrowDown className="w-3 h-3 shrink-0" />
                            <span>{settings.panelWidth < 250 ? '↓' : 'SCROLL ↓'}</span>
                          </button>
                        </div>

                        {/* Interactive Bottom-Right Corner Resize Handle */}
                        <div
                          onPointerDown={handlePanelResizeStart}
                          onPointerMove={handlePanelResizeMove}
                          onPointerUp={handlePanelResizeEnd}
                          onPointerCancel={handlePanelResizeEnd}
                          role="slider"
                          aria-label="Resize floating Virtual Mouse GUI"
                          aria-valuenow={settings.panelWidth}
                          title="Drag corner to resize GUI"
                          className="w-8 h-8 rounded-lg border border-zinc-700 bg-zinc-900 hover:border-white hover:bg-zinc-800 flex items-center justify-center cursor-nwse-resize touch-none shrink-0 transition-colors"
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M11 3L3 11M11 7L7 11M11 10.5L10.5 11"
                              stroke="#FAFAFA"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* LAYER 1: Non-Touchable On-Screen Mouse Cursor */}
                {settings.cursorVisible && (
                  <div
                    style={{
                      transform: `translate3d(${cursorPos.x}px, ${cursorPos.y - 36}px, 0)`,
                    }}
                    className="absolute top-0 left-0 z-40 pointer-events-none"
                  >
                    {(cursorPulse || isDragLocked) && (
                      <span
                        className={`absolute -top-2 -left-2 w-6 h-6 rounded-full border-2 border-white transition-transform duration-150 ${
                          cursorPulse ? 'scale-125 opacity-90' : 'scale-100 opacity-70'
                        }`}
                      />
                    )}
                    <svg
                      width={settings.cursorSizeDp}
                      height={settings.cursorSizeDp}
                      viewBox="0 0 32 32"
                      fill="none"
                      className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                    >
                      <path
                        d="M4 3L4 26L10.2 20.1L14.5 29L18.2 27.2L13.9 18.3L22.8 18.3L4 3Z"
                        fill="#FFFFFF"
                        stroke="#000000"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            ) : phoneScreen === 'controller' ? (
              /* Mode B: Full-Screen In-App Virtual Mouse Layout (Exact Requested Blueprint) */
              <div className="h-[calc(100%-36px)] px-5 py-5 flex flex-col justify-between bg-[#09090B]">
                <div className="w-full py-3.5 rounded-xl border border-zinc-800 bg-[#111113] text-center text-xs font-semibold tracking-[0.2em] text-white">
                  VIRTUAL MOUSE
                </div>

                <div
                  onPointerDown={handlePadPointerDown}
                  onPointerMove={handlePadPointerMove}
                  onPointerUp={handlePadPointerUp}
                  onWheel={handlePadWheel}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    performRightClick();
                  }}
                  className="flex-1 my-4 rounded-2xl border border-zinc-800 bg-[#111113] flex flex-col items-center justify-center cursor-crosshair touch-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, rgba(255,255,255,0.10) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                >
                  <span className="text-sm font-medium tracking-[0.22em] text-white">
                    TOUCHPAD
                  </span>
                  <span className="text-[11px] text-zinc-500 mt-2">
                    Enable Floating Mode to overlay over apps
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={leftButtonIsPrimary ? performLeftClick : performRightClick}
                      className={`h-13 rounded-xl text-xs font-semibold tracking-wider whitespace-nowrap ${
                        leftButtonIsPrimary
                          ? 'bg-white text-black'
                          : 'border border-zinc-700 bg-zinc-900 text-white'
                      }`}
                    >
                      {leftButtonIsPrimary ? 'LEFT CLICK' : 'RIGHT CLICK'}
                    </button>
                    <button
                      type="button"
                      onClick={leftButtonIsPrimary ? performRightClick : performLeftClick}
                      className={`h-13 rounded-xl text-xs font-semibold tracking-wider whitespace-nowrap ${
                        !leftButtonIsPrimary
                          ? 'bg-white text-black'
                          : 'border border-zinc-700 bg-zinc-900 text-white'
                      }`}
                    >
                      {leftButtonIsPrimary ? 'RIGHT CLICK' : 'LEFT CLICK'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => performScroll(true)}
                    className="w-full h-11 rounded-xl border border-zinc-800 bg-[#111113] text-xs font-medium tracking-widest text-white hover:border-zinc-600"
                  >
                    SCROLL ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => performScroll(false)}
                    className="w-full h-11 rounded-xl border border-zinc-800 bg-[#111113] text-xs font-medium tracking-widest text-white hover:border-zinc-600"
                  >
                    SCROLL ↓
                  </button>

                  <div className="pt-3 mt-2 border-t border-zinc-800 flex items-center justify-evenly text-xs">
                    <button
                      type="button"
                      onClick={() => setPhoneScreen('settings')}
                      className="py-2 px-3 text-zinc-300 hover:text-white flex items-center gap-1.5"
                    >
                      <SettingsIcon className="w-3.5 h-3.5" />
                      Settings
                    </button>
                    <span className="text-zinc-700">|</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          floatingModeEnabled: true,
                        }))
                      }
                      className="py-2 px-3 font-semibold text-white hover:text-zinc-200"
                    >
                      Floating Mode
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Mode C: In-App Settings Screen inside Phone Viewport */
              <div className="h-[calc(100%-36px)] px-5 py-4 overflow-y-auto bg-[#09090B] space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setPhoneScreen('controller')}
                    className="text-xs text-zinc-300 hover:text-white flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <span className="text-xs font-semibold tracking-wider text-white">
                    SETTINGS
                  </span>
                  <span className="w-10" />
                </div>

                <div className="space-y-4 text-xs">
                  <CompactSlider
                    label="Cursor sensitivity"
                    valueDisplay={`${settings.cursorSensitivity.toFixed(1)}×`}
                    value={settings.cursorSensitivity}
                    min={0.5}
                    max={3.0}
                    step={0.1}
                    onChange={(v) =>
                      onUpdateSettings((p) => ({ ...p, cursorSensitivity: v }))
                    }
                  />
                  <CompactSlider
                    label="Cursor size"
                    valueDisplay={`${Math.round(settings.cursorSizeDp)} dp`}
                    value={settings.cursorSizeDp}
                    min={18}
                    max={48}
                    step={1}
                    onChange={(v) =>
                      onUpdateSettings((p) => ({ ...p, cursorSizeDp: v }))
                    }
                  />
                  <CompactSlider
                    label="Touchpad sensitivity"
                    valueDisplay={`${settings.touchpadSensitivity.toFixed(1)}×`}
                    value={settings.touchpadSensitivity}
                    min={0.5}
                    max={3.0}
                    step={0.1}
                    onChange={(v) =>
                      onUpdateSettings((p) => ({ ...p, touchpadSensitivity: v }))
                    }
                  />
                  <CompactSlider
                    label="Scroll speed"
                    valueDisplay={`${settings.scrollSpeed.toFixed(1)}×`}
                    value={settings.scrollSpeed}
                    min={0.5}
                    max={3.0}
                    step={0.1}
                    onChange={(v) =>
                      onUpdateSettings((p) => ({ ...p, scrollSpeed: v }))
                    }
                  />
                  <CompactSlider
                    label="Floating GUI width"
                    valueDisplay={`${settings.panelWidth} dp`}
                    value={settings.panelWidth}
                    min={216}
                    max={352}
                    step={4}
                    onChange={(v) =>
                      onUpdateSettings((p) => ({ ...p, panelWidth: v }))
                    }
                  />
                  <CompactSlider
                    label="Floating GUI height"
                    valueDisplay={`${settings.panelHeight} dp`}
                    value={settings.panelHeight}
                    min={214}
                    max={440}
                    step={4}
                    onChange={(v) =>
                      onUpdateSettings((p) => ({ ...p, panelHeight: v }))
                    }
                  />
                  <CompactToggle
                    label="Left-handed mode"
                    checked={settings.leftHandedMode}
                    onChange={(c) =>
                      onUpdateSettings((p) => ({ ...p, leftHandedMode: c }))
                    }
                  />
                  <CompactToggle
                    label="Vibration"
                    checked={settings.vibrationEnabled}
                    onChange={(c) =>
                      onUpdateSettings((p) => ({ ...p, vibrationEnabled: c }))
                    }
                  />
                  <CompactToggle
                    label="Floating mode"
                    checked={settings.floatingModeEnabled}
                    onChange={(c) =>
                      onUpdateSettings((p) => ({ ...p, floatingModeEnabled: c }))
                    }
                  />
                  <CompactToggle
                    label="Start on boot"
                    checked={settings.startOnBoot}
                    onChange={(c) =>
                      onUpdateSettings((p) => ({ ...p, startOnBoot: c }))
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Gesture Reference & Live Pointer Readout beside the Phone */}
          <div className="flex-1 w-full max-w-sm space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-white">Live Pointer State</h3>
              <div className="mt-3 grid grid-cols-2 gap-4 py-3 border-y border-zinc-800">
                <div>
                  <div className="text-xs text-zinc-500">Cursor Position</div>
                  <div className="text-sm font-mono tabular-nums text-white mt-1">
                    {Math.round(cursorPos.x)} px, {Math.round(cursorPos.y)} px
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500">Floating GUI Size</div>
                  <div className="text-sm font-mono tabular-nums text-white mt-1">
                    {settings.panelWidth} × {settings.panelHeight} dp
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">How to Test Every Gesture</h3>
              <dl className="mt-3 space-y-3 text-xs leading-relaxed">
                <div className="flex justify-between gap-4 border-b border-zinc-800/70 pb-2.5">
                  <dt className="text-zinc-300 font-medium">Move floating GUI</dt>
                  <dd className="text-zinc-400 text-right">Drag the VIRTUAL MOUSE top bar</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-800/70 pb-2.5">
                  <dt className="text-zinc-300 font-medium">Resize floating GUI</dt>
                  <dd className="text-zinc-400 text-right">Drag bottom-right corner grip</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-800/70 pb-2.5">
                  <dt className="text-zinc-300 font-medium">Move cursor</dt>
                  <dd className="text-zinc-400 text-right">Drag across touchpad</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-800/70 pb-2.5">
                  <dt className="text-zinc-300 font-medium">Left / Double / Long click</dt>
                  <dd className="text-zinc-400 text-right">Tap, double-tap, or hold Left Click</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-800/70 pb-2.5">
                  <dt className="text-zinc-300 font-medium">Right-click context menu</dt>
                  <dd className="text-zinc-400 text-right">Right Click button or 2-finger tap</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-300 font-medium">Drag and Drop</dt>
                  <dd className="text-zinc-400 text-right">Hover card, tap Drag, glide, tap Drop</dd>
                </div>
              </dl>
            </div>

            <div className="pt-2">
              <div className="text-xs font-semibold text-white">Real Accessibility Dispatch Log</div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Shows the exact Kotlin API invoked for each interaction above.
              </p>

              <div className="mt-3 border border-zinc-800 rounded-xl bg-[#09090B] max-h-60 overflow-y-auto">
                {dispatchLog.length === 0 ? (
                  <div className="p-4 text-xs text-zinc-500">
                    Interact with the touchpad or buttons to inspect Android AccessibilityService calls.
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-800/70">
                    {dispatchLog.map((entry) => (
                      <div key={entry.id} className="p-3">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium text-white">{entry.action}</span>
                          <span className="font-mono tabular-nums text-zinc-500">
                            {entry.time}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-300 mt-1 break-all">
                          {entry.apiCall}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">{entry.detail}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {dispatchLog.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDispatchLog([])}
                  className="mt-2 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  Clear log
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Live Controller Settings (Synced to MouseSettings.kt) */}
      <aside className="border border-zinc-800 bg-[#111113] rounded-2xl p-6 space-y-6">
        <div className="pb-4 border-b border-zinc-800">
          <h2 className="text-base font-semibold text-white">Controller Settings</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Mirrors DataStore preferences in <span className="font-mono text-zinc-300">MouseSettings.kt</span> and updates the live overlay immediately.
          </p>
        </div>

        <div className="space-y-5">
          <CompactSlider
            label="Cursor sensitivity"
            valueDisplay={`${settings.cursorSensitivity.toFixed(1)}×`}
            value={settings.cursorSensitivity}
            min={0.5}
            max={3.0}
            step={0.1}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, cursorSensitivity: v }))}
          />
          <CompactSlider
            label="Cursor size"
            valueDisplay={`${Math.round(settings.cursorSizeDp)} dp`}
            value={settings.cursorSizeDp}
            min={18}
            max={48}
            step={1}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, cursorSizeDp: v }))}
          />
          <CompactSlider
            label="Touchpad sensitivity"
            valueDisplay={`${settings.touchpadSensitivity.toFixed(1)}×`}
            value={settings.touchpadSensitivity}
            min={0.5}
            max={3.0}
            step={0.1}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, touchpadSensitivity: v }))}
          />
          <CompactSlider
            label="Scroll speed"
            valueDisplay={`${settings.scrollSpeed.toFixed(1)}×`}
            value={settings.scrollSpeed}
            min={0.5}
            max={3.0}
            step={0.1}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, scrollSpeed: v }))}
          />
          <CompactSlider
            label="Overlay transparency"
            valueDisplay={`${Math.round(settings.overlayAlpha * 100)}%`}
            value={settings.overlayAlpha}
            min={0.35}
            max={1.0}
            step={0.05}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, overlayAlpha: v }))}
          />
          <CompactSlider
            label="Floating GUI width"
            valueDisplay={`${settings.panelWidth} dp`}
            value={settings.panelWidth}
            min={216}
            max={352}
            step={4}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, panelWidth: v }))}
          />
          <CompactSlider
            label="Floating GUI height"
            valueDisplay={`${settings.panelHeight} dp`}
            value={settings.panelHeight}
            min={214}
            max={440}
            step={4}
            onChange={(v) => onUpdateSettings((p) => ({ ...p, panelHeight: v }))}
          />
        </div>

        <div className="pt-4 border-t border-zinc-800 space-y-4">
          <CompactToggle
            label="Left-handed mode"
            subtitle="Swap Left Click and Right Click buttons"
            checked={settings.leftHandedMode}
            onChange={(c) => onUpdateSettings((p) => ({ ...p, leftHandedMode: c }))}
          />
          <CompactToggle
            label="Vibration"
            subtitle="Haptic confirmation via VibrationEffect"
            checked={settings.vibrationEnabled}
            onChange={(c) => onUpdateSettings((p) => ({ ...p, vibrationEnabled: c }))}
          />
          <CompactToggle
            label="Show mouse cursor"
            subtitle="Toggle non-touchable pointer layer"
            checked={settings.cursorVisible}
            onChange={(c) => onUpdateSettings((p) => ({ ...p, cursorVisible: c }))}
          />
          <CompactToggle
            label="Floating mode"
            subtitle="Draw cursor and panel over other apps"
            checked={settings.floatingModeEnabled}
            onChange={(c) => onUpdateSettings((p) => ({ ...p, floatingModeEnabled: c }))}
          />
          <CompactToggle
            label="Start on boot"
            subtitle="Restore floating overlay via BootReceiver"
            checked={settings.startOnBoot}
            onChange={(c) => onUpdateSettings((p) => ({ ...p, startOnBoot: c }))}
          />
        </div>
      </aside>
    </div>
  );
};

interface CompactSliderProps {
  label: string;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const CompactSlider: React.FC<CompactSliderProps> = ({
  label,
  valueDisplay,
  value,
  min,
  max,
  step,
  onChange,
}) => (
  <div>
    <div className="flex items-center justify-between text-xs mb-2">
      <span className="text-zinc-200 font-medium">{label}</span>
      <span className="font-mono tabular-nums text-zinc-400">{valueDisplay}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="mono-slider w-full"
    />
  </div>
);

interface CompactToggleProps {
  label: string;
  subtitle?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const CompactToggle: React.FC<CompactToggleProps> = ({
  label,
  subtitle,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <div className="text-xs font-medium text-zinc-200">{label}</div>
      {subtitle && <div className="text-[11px] text-zinc-500 mt-0.5">{subtitle}</div>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
        checked ? 'bg-white' : 'bg-zinc-800 border border-zinc-700'
      }`}
    >
      <span
        className={`block w-4 h-4 rounded-full transition-transform absolute top-1 ${
          checked ? 'translate-x-6 bg-black' : 'translate-x-1 bg-zinc-400'
        }`}
      />
    </button>
  </div>
);
