"use client";

import React, { useRef, useState } from "react";
import { FileCheck2, Upload, X, AlertCircle } from "lucide-react";

interface FileUploadAreaProps {
  id: string;
  label: string;
  accept: string;
  acceptedDescription: string;
  maxSizeMB?: number;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
}

export function FileUploadArea({
  id,
  label,
  accept,
  acceptedDescription,
  maxSizeMB = 10,
  selectedFile,
  onFileSelect,
}: FileUploadAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSet = (file: File | undefined) => {
    setValidationError(null);
    if (!file) return;

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setValidationError(
        `File exceeds the ${maxSizeMB} MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`
      );
      return;
    }

    const allowedTokens = accept
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (allowedTokens.length > 0) {
      const fileType = file.type.toLowerCase();
      const fileName = file.name.toLowerCase();
      const matches = allowedTokens.some((token) => {
        if (token.startsWith(".")) return fileName.endsWith(token);
        if (token.endsWith("/*")) return fileType.startsWith(token.slice(0, -1));
        return fileType === token;
      });
      if (!matches) {
        setValidationError(`Unsupported file format. Accepted: ${acceptedDescription}.`);
        return;
      }
    }

    onFileSelect(file);
  };

  const handleClear = () => {
    setValidationError(null);
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-charcoal">
        {label}
      </label>

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            validateAndSet(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-[12px] border border-dashed p-6 text-center transition-colors ${
            isDragging
              ? "border-forest bg-sage/50"
              : "border-border-strong bg-ivory/60 hover:bg-sage/25"
          }`}
        >
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={accept}
            onChange={(e) => validateAndSet(e.target.files?.[0])}
            className="sr-only"
          />
          <Upload className="w-6 h-6 text-forest mx-auto mb-2.5" aria-hidden="true" />
          <p className="text-sm text-charcoal font-medium">
            Drag and drop a file here, or{" "}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-forest underline underline-offset-4 hover:text-forest-hover cursor-pointer"
            >
              browse from device
            </button>
          </p>
          <p className="text-xs text-olive mt-1">
            {acceptedDescription} · Maximum {maxSizeMB} MB
          </p>
        </div>
      ) : (
        <div className="rounded-[12px] border border-border-subtle bg-sage/45 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <FileCheck2 className="w-5 h-5 text-forest shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-charcoal truncate">{selectedFile.name}</p>
              <p className="text-xs text-olive">
                {(selectedFile.size / 1024).toFixed(1)} KB · Ready for submission
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Remove selected file"
            className="p-1.5 rounded-[8px] hover:bg-surface text-charcoal/70 hover:text-charcoal cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {validationError && (
        <p role="alert" className="text-xs text-risk-high flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {validationError}
        </p>
      )}
    </div>
  );
}
