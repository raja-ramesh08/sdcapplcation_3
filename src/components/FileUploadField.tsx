import { useRef, useState } from "react";
import { Upload, X, Check, FileText, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadFieldProps {
  label: string;
  accept: string;
  helpText: string;
  error?: string;
  onFileChange: (file: File | null) => void;
  showPreview?: boolean;
}

const FileUploadField = ({
  label,
  accept,
  helpText,
  error,
  onFileChange,
  showPreview = false,
}: FileUploadFieldProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    onFileChange(selected);

    if (selected && showPreview && selected.type.startsWith("image/")) {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setPreviewUrl(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const isImage = file?.type.startsWith("image/");
  const isPdf = file?.type === "application/pdf";

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-foreground">{label}</label>
      <p className="text-xs text-muted-foreground">{helpText}</p>

      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 transition-colors",
            error
              ? "border-destructive bg-destructive/5"
              : "border-border hover:border-primary/50 hover:bg-secondary/50"
          )}
        >
          <Upload className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Click to upload
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
          {showPreview && previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview"
              className="h-16 w-16 rounded-md border object-cover"
            />
          ) : isPdf ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-destructive/10">
              <FileText className="h-5 w-5 text-destructive" />
            </div>
          ) : isImage ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
              <ImageIcon className="h-5 w-5 text-primary" />
            </div>
          ) : null}

          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {file.name}
            </p>
            <div className="flex items-center gap-1 text-xs text-success">
              <Check className="h-3 w-3" />
              Uploaded
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};

export default FileUploadField;
