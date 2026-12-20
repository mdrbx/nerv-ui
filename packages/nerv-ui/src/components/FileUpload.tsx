import { useId, useRef, useState } from "react";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface FileUploadRejection {
  file: File;
  reason: string;
}

export interface FileUploadProps {
  id?: string;
  label?: string;
  sublabel?: string;
  hint?: string;
  accept?: string;
  /** Maximum allowed file size in bytes. Oversized files are rejected with an accessible alert. */
  maxSizeBytes?: number;
  multiple?: boolean;
  disabled?: boolean;
  onFilesChange?: (files: File[]) => void;
  onReject?: (rejected: FileUploadRejection[]) => void;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const nameLower = file.name.toLowerCase();
  const typeLower = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return nameLower.endsWith(rule);
    if (rule.endsWith("/*")) return typeLower.startsWith(rule.slice(0, -1));
    return typeLower === rule;
  });
}

export function FileUpload({
  id,
  label,
  sublabel,
  hint = "DROP TELEMETRY PAYLOAD OR CLICK TO SELECT",
  accept,
  maxSizeBytes,
  multiple = false,
  disabled = false,
  onFilesChange,
  onReject,
  className,
}: FileUploadProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { play } = useNervSfx();

  const commitFiles = (incoming: FileList | null) => {
    if (!incoming || disabled) return;
    const raw = Array.from(incoming);
    const accepted: File[] = [];
    const rejected: FileUploadRejection[] = [];

    for (const file of raw) {
      if (!matchesAccept(file, accept)) {
        rejected.push({ file, reason: `Unsupported type (${accept})` });
        continue;
      }
      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        rejected.push({
          file,
          reason: `Exceeds ${formatBytes(maxSizeBytes)} limit (${formatBytes(file.size)})`,
        });
        continue;
      }
      accepted.push(file);
    }

    if (rejected.length > 0) {
      setErrorMsg(
        rejected.map((r) => `${r.file.name}: ${r.reason}`).join(" · ")
      );
      play("alert");
      onReject?.(rejected);
    } else {
      setErrorMsg(null);
    }

    if (accepted.length === 0) return;
    const next = multiple ? [...files, ...accepted] : accepted.slice(0, 1);
    setFiles(next);
    play("confirm");
    onFilesChange?.(next);
  };

  const removeFile = (index: number) => {
    const next = files.filter((_, i) => i !== index);
    setFiles(next);
    setErrorMsg(null);
    play("cut");
    onFilesChange?.(next);
  };

  return (
    <div className={cx("nerv-field", className)}>
      {label && (
        <label htmlFor={inputId} className="nerv-field-label">
          {label}
          {sublabel && (
            <span style={{ marginLeft: "0.5rem", color: "var(--nerv-ink-muted)", fontWeight: 400 }}>
              {sublabel}
            </span>
          )}
        </label>
      )}

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        data-dragging={dragging ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        className="nerv-dropzone"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (!disabled && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          commitFiles(event.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          tabIndex={-1}
          style={{ display: "none" }}
          onChange={(event) => commitFiles(event.target.files)}
        />
        <span className="nerv-type-label" style={{ color: "var(--nerv-accent)" }}>
          [ ▲ UPLOAD PAYLOAD ]
        </span>
        <span className="nerv-field-hint">
          {hint}
          {maxSizeBytes !== undefined ? ` · MAX ${formatBytes(maxSizeBytes)}` : ""}
        </span>
      </div>

      {errorMsg && (
        <div role="alert" className="nerv-field-error">
          ▲ PAYLOAD REJECTED // {errorMsg}
        </div>
      )}

      {files.length > 0 && (
        <ul className="nerv-dropzone-list">
          {files.map((file, idx) => (
            <li key={`${file.name}-${idx}`} className="nerv-dropzone-item">
              <span>
                {file.name} ({formatBytes(file.size)})
              </span>
              <button
                type="button"
                className="nerv-input-clear"
                aria-label={`Remove ${file.name}`}
                onClick={() => removeFile(idx)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
