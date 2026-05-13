import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import EditModule from '../EditModule/EditModule';
import { EditIcon, EyeIcon } from '../icons/Icons';
import styles from './DocumentCard.module.css'; // ← must be .module.css

// ═════════════════════════════════════════════════════════════════════════════
// PROFESSIONAL GRADE v2.0 with Apple Design Language
// ═════════════════════════════════════════════════════════════════════════════

const DEFAULT_CONFIG = {
  previewDelayMs: 80,
  contentMaxChars: 120,
  previewMaxWidth: 320,
  previewMaxHeight: 260,
  previewOffsetX: 12,
  previewOffsetY: 14,
};
const CONFIG = {
  ...DEFAULT_CONFIG,
  ...(window.__APPLE_PREVIEW_CONFIG?.settings || {}),
};

function smartTruncate(text, maxChars = CONFIG.contentMaxChars) {
  if (!text) return '';
  const str = typeof text === 'string' ? text : String(text);
  if (str.length <= maxChars) return str;
  const truncated = str.slice(0, maxChars);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxChars * 0.75) {
    return truncated.slice(0, lastSpace) + '…';
  }
  return truncated + '…';
}

function computePreviewPosition(cardEl, previewEl) {
  try {
    const cardRect = cardEl.getBoundingClientRect();
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const pw = previewEl?.offsetWidth || CONFIG.previewMaxWidth;
    const ph = previewEl?.offsetHeight || CONFIG.previewMaxHeight;

    let top = cardRect.top + CONFIG.previewOffsetY;
    let left = cardRect.left + cardRect.width + CONFIG.previewOffsetX;

    if (left + pw + 16 > vpW) {
      left = cardRect.left - pw - CONFIG.previewOffsetX;
    }
    if (left < 8) left = 8;
    if (top + ph + 16 > vpH) {
      top = cardRect.bottom - ph - CONFIG.previewOffsetY;
    }
    if (top < 8) top = 8;

    if (document.dir === 'rtl' || document.documentElement.dir === 'rtl') {
      left = cardRect.right + CONFIG.previewOffsetX;
      if (left + pw + 16 > vpW) left = cardRect.left - pw - CONFIG.previewOffsetX;
      if (left < 8) left = 8;
    }
    return { top, left };
  } catch (e) {
    if (window.__APPLE_PREVIEW_CONFIG?.debug) console.warn('Preview position error:', e);
    return { top: 16, left: 16 };
  }
}

function logPerformanceMarker(name) {
  if (!window.__APPLE_PREVIEW_CONFIG?.telemetry) return;
  try {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(`apple-preview:${name}`);
    }
  } catch {}
}

function emitAnalyticsEvent(eventName, data) {
  try {
    const event = new CustomEvent(`preview:${eventName}`, { detail: data });
    window.dispatchEvent(event);
    if (typeof window.gtag === 'function') {
      window.gtag('event', `preview_${eventName}`, data);
    }
    if (window.dataLayer && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: `preview_${eventName}`, ...data });
    }
  } catch {}
}

function PreviewPopup({ visible, position, cardData, previewRef }) {
  const popupRef = useRef(null);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!visible || !popupRef.current || !position) return;
    const rect = popupRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = position.x + 14;
    let top = position.y + 10;
    if (left + rect.width > vw - 20) left = position.x - rect.width - 14;
    if (left < 20) left = 20;
    if (top + rect.height > vh - 20) {
      top = position.y - rect.height - 10;
      popupRef.current.classList.add(styles.above);
    } else {
      popupRef.current.classList.remove(styles.above);
    }
    if (top < 20) top = 20;
    setPopupPos({ top, left });
  }, [visible, position]);

  if (!visible || !cardData) return null;

  return createPortal(
    <div
      ref={(node) => {
        popupRef.current = node;
        if (previewRef) previewRef.current = node;
      }}
      className={`${styles.previewPopup} ${visible ? styles.visible : ''}`}
      style={{ top: popupPos.top, left: popupPos.left }}
      role="tooltip"
    >
      <div className={styles.prevEyebrow}>{cardData.subject || 'Document'}</div>
      <div className={styles.prevTitle}>{cardData.title}</div>
      <div className={styles.prevPerson}>{cardData.person}</div>
      <div className={styles.prevDivider} />
      <div className={styles.prevContent}>
        {smartTruncate(cardData.content || cardData.description || 'No preview available')}
      </div>
    </div>,
    document.body
  );
}

export default React.memo(function DocumentCard({ doc, onSelect, onDocumentUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewPos, setPreviewPos] = useState({ top: 0, left: 0 });
  const [persistentMode, setPersistentMode] = useState(false);
  const [previewMousePos, setPreviewMousePos] = useState({ x: 0, y: 0 });
  const [previewCardData, setPreviewCardData] = useState(null);

  const cardRef = useRef(null);
  const previewRef = useRef(null);
  const hoverTimerRef = useRef(null);
  const resizeObserverRef = useRef(null);

  const handleEdit = (e) => { e.stopPropagation(); setIsEditing(true); };
  const handleView = (e) => { e.stopPropagation(); onSelect(doc); };
  const handleSaveEdit = (updatedDoc) => { setIsEditing(false); onDocumentUpdate?.(updatedDoc); };

  const handleMouseEnter = useCallback((e) => {
    if (window.__disableHoverPreview) return;
    if (!window.matchMedia('(hover: hover) and (min-width: 600px)').matches) return;
    if (persistentMode) return;
    logPerformanceMarker('enter-start');
    hoverTimerRef.current = setTimeout(() => {
      setPreviewMousePos({ x: e.clientX, y: e.clientY });
      setPreviewCardData({
        title: doc.filename || doc.title || 'Untitled',
        person: doc.person || 'Unknown',
        subject: doc.subject || 'General',
        content: doc.remarks || doc.description || '',
      });
      setShowPreview(true);
      logPerformanceMarker('enter-rendered');
      emitAnalyticsEvent('shown', { cardId: doc.docId, timestamp: Date.now() });
    }, CONFIG.previewDelayMs);
  }, [doc, persistentMode]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (!persistentMode) {
      setShowPreview(false);
      setPreviewCardData(null);
    }
  }, [persistentMode]);

  useEffect(() => {
    if (!showPreview || !cardRef.current) return;
    const reposition = () => {
      if (!cardRef.current) return;
      const pos = computePreviewPosition(cardRef.current, previewRef.current);
      setPreviewPos(pos);
    };
    const id = requestAnimationFrame(() => requestAnimationFrame(reposition));
    let rafId = null;
    const onViewportChange = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(reposition); };
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('scroll', onViewportChange, { passive: true, capture: true });
    if (typeof ResizeObserver !== 'undefined' && previewRef.current) {
      resizeObserverRef.current = new ResizeObserver(() => { if (showPreview) reposition(); });
      resizeObserverRef.current.observe(previewRef.current);
    }
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, { capture: true });
      resizeObserverRef.current?.disconnect();
    };
  }, [showPreview]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) { setShowPreview(false); return; }
      if (!e.shiftKey) return;
      switch (e.key) {
        case '?': console.log('%cApple Preview Shortcuts\nShift+P: Persistent\nShift+C: Collapse\nShift+D: Debug', 'color:#007aff;'); break;
        case 'P': e.preventDefault(); setPersistentMode(!persistentMode); if (!persistentMode && cardRef.current) setShowPreview(true); break;
        case 'C': e.preventDefault(); setShowPreview(false); setPersistentMode(false); break;
        case 'D': e.preventDefault(); if (window.__APPLE_PREVIEW_CONFIG) { window.__APPLE_PREVIEW_CONFIG.debug = !window.__APPLE_PREVIEW_CONFIG.debug; console.log('Debug:', window.__APPLE_PREVIEW_CONFIG.debug ? 'ON' : 'OFF'); } break;
        default: break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [persistentMode]);

  useEffect(() => {
    if (!cardRef.current) return;
    const onPointerEnter = (e) => {
      if (e.pointerType === 'pen') {
        hoverTimerRef.current = setTimeout(() => setShowPreview(true), CONFIG.previewDelayMs + 40);
      }
    };
    const onPointerLeave = () => { if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current); };
    cardRef.current.addEventListener('pointerenter', onPointerEnter);
    cardRef.current.addEventListener('pointerleave', onPointerLeave);
    return () => {
      cardRef.current?.removeEventListener('pointerenter', onPointerEnter);
      cardRef.current?.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const handleFocus = useCallback(() => setShowPreview(false), []);
  const handleMouseMove = useCallback((e) => {
    if (showPreview) setPreviewMousePos({ x: e.clientX, y: e.clientY });
  }, [showPreview]);

  useEffect(() => () => { if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current); }, []);

  const formatDate = useMemo(() => (dateString) => {
    try { return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch { return dateString; }
  }, []);

  useMemo(() => {
    if (window.__APPLE_PREVIEW_CONFIG?.debug && !doc.filename) {
      console.warn('DocumentCard: Missing "filename" field', doc);
    }
  }, [doc.filename]);

  const cardType = doc.subject || doc.label || 'Document';

  return (
    <>
      <article
        ref={cardRef}
        className={styles.documentCard}
        onClick={() => onSelect(doc)}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        role="button"
        tabIndex={0}
        data-card-id={doc.docId}
      >
        <div className={styles.cardType}>{cardType}</div>
        <div className={styles.title}>{doc.filename || doc.title}</div>
        <div className={styles.person}>{doc.person}</div>
        <div className={styles.subject}>{doc.subject}</div>
        <div className={styles.cardDivider} />
        <div className={styles.content}>
          {smartTruncate(doc.remarks || doc.description || 'No description', 100)}
        </div>
        <div className={styles.cardFooter}>
          <span className={styles.cardDate}>{formatDate(doc.uploadedDate || doc.document_date)}</span>
          <span className={styles.cardArrow} aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2.5 5h5M5 2.5l2.5 2.5L5 7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </div>
        <div className={styles.cardActions}>
          <button className={styles.actionBtn} onClick={handleView} aria-label="View" type="button"><EyeIcon size={18} /></button>
          <button className={styles.actionBtn} onClick={handleEdit} aria-label="Edit" type="button"><EditIcon size={18} /></button>
        </div>
      </article>

      <PreviewPopup
        visible={showPreview}
        position={previewMousePos}
        cardData={previewCardData}
        previewRef={previewRef}
      />

      {isEditing && <EditModule document={doc} onSave={handleSaveEdit} onCancel={() => setIsEditing(false)} />}
    </>
  );
});

/* ── Global Testing API (preserved) ── */
if (typeof window !== 'undefined') {
  window.__previewAPI = {
    enable: () => { window.__disableHoverPreview = false; console.log('%cPreview API: Enabled', 'color:green;'); },
    disable: () => { window.__disableHoverPreview = true; console.log('%cPreview API: Disabled', 'color:red;'); },
    getStatus: () => ({ enabled: !window.__disableHoverPreview, config: window.__APPLE_PREVIEW_CONFIG || {} }),
    configure: (options) => {
      window.__APPLE_PREVIEW_CONFIG = { ...(window.__APPLE_PREVIEW_CONFIG || {}), ...options, settings: { ...(window.__APPLE_PREVIEW_CONFIG?.settings || {}), ...(options.settings || {}) } };
      console.log('%cPreview API: Configured', 'color:blue;', window.__APPLE_PREVIEW_CONFIG);
    },
    forceShow: (cardElement) => { if (cardElement) cardElement.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })); console.log('Preview forced'); },
    forceHide: () => { document.querySelectorAll(`.${styles.previewPopup}`).forEach(p => p.remove?.()); console.log('All previews hidden'); },
    getMetrics: () => {
      if (typeof performance === 'undefined' || !performance.getEntriesByName) return { available: false };
      const entries = performance.getEntriesByName(/^apple-preview:/);
      return { available: true, entries: entries.map(e => ({ name: e.name.replace('apple-preview:', ''), duration: e.duration, time: e.startTime })) };
    },
    version: '2.0.0-apple',
  };
}