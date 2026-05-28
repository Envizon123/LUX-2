import { useEffect, useRef } from "react";

interface AutoExpandingTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  minRows?: number;
  maxRows?: number;
}

export function AutoExpandingTextarea({
  minRows = 2,
  maxRows = 8,
  onChange,
  value,
  className = "",
  ...props
}: AutoExpandingTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height to calculate scrollHeight
    textarea.style.height = "auto";
    
    // Calculate single-line height
    textarea.style.height = "0";
    const singleLineHeight = textarea.scrollHeight;
    
    // Calculate target height
    let targetHeight = Math.max(singleLineHeight * minRows, textarea.scrollHeight);
    
    // Apply max rows constraint
    if (maxRows) {
      targetHeight = Math.min(targetHeight, singleLineHeight * maxRows);
    }
    
    textarea.style.height = `${targetHeight}px`;
    
    // Set overflow-y based on whether we're at max
    if (maxRows && textarea.scrollHeight > singleLineHeight * maxRows) {
      textarea.style.overflowY = "auto";
    } else {
      textarea.style.overflowY = "hidden";
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [value, minRows, maxRows]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e);
    adjustHeight();
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      className={`resize-none overflow-hidden transition-all ${className}`}
      style={{
        minHeight: `${28 * minRows}px`, // ~28px per row baseline
      }}
      {...props}
    />
  );
}
