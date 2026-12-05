import React from "react";

interface FieldWrapperProps {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

function FieldWrapper({
  id,
  label,
  helperText,
  error,
  required,
  children,
}: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-charcoal">
        {label}
        {required && <span className="text-burnt ml-1" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-risk-high">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-xs text-olive">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
}

export function Input({
  id,
  label,
  helperText,
  error,
  required,
  className = "",
  ...props
}: InputProps) {
  return (
    <FieldWrapper
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
    >
      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
        className={`w-full rounded-[9px] bg-surface px-3.5 py-2.5 text-sm text-charcoal placeholder:text-olive/70 border transition-colors ${
          error
            ? "border-risk-high focus:border-risk-high"
            : "border-border-strong focus:border-forest"
        } focus:outline-none ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
}

export function Textarea({
  id,
  label,
  helperText,
  error,
  required,
  className = "",
  rows = 5,
  ...props
}: TextareaProps) {
  return (
    <FieldWrapper
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
    >
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
        className={`w-full rounded-[9px] bg-surface px-3.5 py-2.5 text-sm text-charcoal placeholder:text-olive/70 border transition-colors resize-y ${
          error
            ? "border-risk-high focus:border-risk-high"
            : "border-border-strong focus:border-forest"
        } focus:outline-none ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
}

export function Select({
  id,
  label,
  options,
  helperText,
  error,
  required,
  className = "",
  ...props
}: SelectProps) {
  return (
    <FieldWrapper
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
    >
      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-[9px] bg-surface px-3.5 py-2.5 text-sm text-charcoal border transition-colors ${
          error
            ? "border-risk-high focus:border-risk-high"
            : "border-border-strong focus:border-forest"
        } focus:outline-none ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}
