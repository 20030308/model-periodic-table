export const SESSION_MANAGER_CSS = `
:is(.facet-session-menu-item, .facet-session-dialog, .facet-session-page, .facet-session-note, .facet-session-badge) {
  --facet-session-danger: color-mix(in srgb, var(--dsw-alias-state-error-primary) 72%, var(--dsw-alias-label-primary));
  --facet-session-warning: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 50%, var(--dsw-alias-label-primary));
}
.facet-session-menu-item,
.facet-session-button {
  border-radius: var(--dsw-radius-md);
  corner-shape: var(--dsw-corner-shape, squircle);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.facet-session-menu-item {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: 34px;
  padding: 6px 8px;
  border: 0;
  background: transparent;
  color: var(--facet-session-danger);
  text-align: start;
}
.facet-session-menu-item:hover,
.facet-session-menu-item:focus-visible {
  background: color-mix(in srgb, var(--facet-session-danger) 9%, transparent);
}
.facet-session-menu-item:focus-visible,
.facet-session-button:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 1px;
}
.facet-session-menu-item svg,
.facet-session-badge {
  flex: none;
}
.facet-session-badge {
  display: inline-flex;
  align-items: center;
  color: var(--facet-session-warning);
}
.facet-session-note {
  color: var(--facet-session-warning);
  font-size: 12px;
  line-height: 18px;
}
.facet-session-dialog {
  width: min(400px, calc(100% - 32px));
  max-height: calc(100% - 32px);
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-panel);
  corner-shape: var(--dsw-corner-shape, squircle);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent);
}
.facet-session-dialog::backdrop {
  background: var(--dsw-alias-bg-mask-1);
  backdrop-filter: var(--dsw-mask-blur, none);
}
.facet-session-dialog-content {
  display: grid;
  gap: 12px;
  padding: 22px;
  overflow-wrap: anywhere;
}
.facet-session-dialog h2, .facet-session-page h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  line-height: 24px;
}
.facet-session-dialog p, .facet-session-page p {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
}
.facet-session-dialog-actions,
.facet-session-row-actions {
  display: flex;
  flex: none;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.facet-session-dialog-actions {
  justify-content: flex-end;
  margin-top: 6px;
}
.facet-session-button {
  min-height: 32px;
  padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
}
.facet-session-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, var(--dsw-alias-bg-layer-1));
}
.facet-session-button:disabled {
  cursor: default;
  opacity: 0.62;
}
.facet-session-button-danger,
.facet-session-button-danger:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--facet-session-danger) 38%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--facet-session-danger) 10%, var(--dsw-alias-bg-layer-2));
  color: var(--facet-session-danger);
}
.facet-session-button-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--facet-session-danger) 15%, var(--dsw-alias-bg-layer-2));
}
.facet-session-page {
  display: grid;
  gap: 12px;
  max-width: 760px;
  color: var(--dsw-alias-label-primary);
}
.facet-session-page p,
.facet-session-meta {
  color: var(--dsw-alias-label-secondary);
}
.facet-session-error,
.facet-session-page p.facet-session-error,
.facet-session-confirm {
  color: var(--facet-session-danger);
}
.facet-session-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-panel);
  corner-shape: var(--dsw-corner-shape, squircle);
}
.facet-session-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 14px;
  padding: 11px 14px;
}
.facet-session-row + .facet-session-row {
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.facet-session-row-main {
  display: grid;
  flex: 1 1 170px;
  min-width: 0;
  gap: 2px;
  justify-items: start;
}
.facet-session-title,
.facet-session-meta {
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.facet-session-title { font-size: 14px; line-height: 22px; }
.facet-session-meta,
.facet-session-pending,
.facet-session-confirm { font-size: 12px; line-height: 18px; }
.facet-session-pending {
  margin-top: 2px;
  padding: 2px 7px;
  border-radius: var(--dsw-radius-sm);
  corner-shape: var(--dsw-corner-shape, squircle);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
}
`
