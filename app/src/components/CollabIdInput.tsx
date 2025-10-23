'use client';

import React, { useState } from 'react';
import { Copy, Check, Clipboard } from 'lucide-react';

interface CollabIdInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
}

const CollabIdInput: React.FC<CollabIdInputProps> = ({ 
  value, 
  onChange, 
  label = "Collab ID", 
  placeholder = "Enter Policy ID + Asset Name", 
  required = true 
}: CollabIdInputProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (value) {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      onChange(text);
    } catch (error) {
      console.error('Failed to paste:', error);
    }
  };

  return (
    <div className="collab-form-group">
      <label className="block text-sm font-medium mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="collab-input pr-20"
          required={required}
        />
        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
          <button
            type="button"
            onClick={handlePaste}
            className="p-1 hover:bg-muted rounded"
            title="Paste from clipboard"
          >
            <Clipboard size={16} />
          </button>
          {value && (
            <button
              type="button"
              onClick={handleCopy}
              className="p-1 hover:bg-muted rounded"
              title="Copy to clipboard"
            >
              {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
            </button>
          )}
        </div>
      </div>
      <div className="text-xs text-muted-foreground mt-1">
        Format: PolicyID + AssetName (concatenated)
      </div>
    </div>
  );
};

export default CollabIdInput;
