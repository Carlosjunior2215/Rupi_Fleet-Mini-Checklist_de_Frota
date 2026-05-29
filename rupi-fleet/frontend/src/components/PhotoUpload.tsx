import { useRef, useState } from "react";

interface Props {
  onFileSelected: (file: File) => void;
}

export function PhotoUpload({ onFileSelected }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onFileSelected(file);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="photo-upload">
      <button type="button" onClick={() => inputRef.current?.click()}>
        {preview ? "Trocar foto" : "Selecionar foto"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleChange}
      />
      {preview && (
        <img src={preview} alt="Preview" className="photo-preview" />
      )}
    </div>
  );
}
