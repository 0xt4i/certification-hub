import { useId, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/hub-ui";
import type { LearningMaterial } from "../certifications/domain";
import { MaterialAccess } from "./material-access";
import { MaterialForm } from "./material-form";
import type { NewMaterialInput } from "./material-form";

export function LabMaterials({ title, materials, availableMaterials, onUpload, onAttach, onDetach }: {
  title: string;
  materials: LearningMaterial[];
  availableMaterials: LearningMaterial[];
  onUpload: (input: NewMaterialInput) => Promise<void>;
  onAttach: (id: string) => Promise<void>;
  onDetach: (id: string) => Promise<void>;
}) {
  const selectId = useId();
  const [mode, setMode] = useState<"upload" | "library">();
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function update(action: () => Promise<void>, success: string) {
    setBusy(true);
    setMessage(undefined);
    try {
      await action();
      setSelected("");
      setMessage({ text: success });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Không thể cập nhật tài liệu.", error: true });
    } finally {
      setBusy(false);
    }
  }
  function attach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected) void update(() => onAttach(selected), "Đã gắn tài liệu vào lab.");
  }
  return <section className="mt-5 border-t border-line pt-4" aria-label={`Tài liệu lab ${title}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="font-semibold">Tài liệu thực hành</h4>
      <div className="hub-actions">
        <Button variant="quiet" icon="upload" aria-expanded={mode === "upload"} disabled={busy}
          onClick={() => setMode(mode === "upload" ? undefined : "upload")}>Tải tệp cho lab</Button>
        <Button variant="quiet" aria-expanded={mode === "library"} disabled={busy}
          onClick={() => setMode(mode === "library" ? undefined : "library")}>Chọn từ thư viện</Button>
      </div>
    </div>
    {message && <p role={message.error ? "alert" : "status"} className="mt-2 text-sm text-muted">{message.text}</p>}
    {mode === "upload" && <div className="mt-3"><MaterialForm onAdd={async (input) => {
      await onUpload(input);
      setMessage({ text: "Đã tải tài liệu vào lab." });
    }}/></div>}
    {mode === "library" && (availableMaterials.length ? (
      <form className="hub-panel hub-form mt-3" onSubmit={attach}>
        <div><label htmlFor={selectId}>Tài liệu trong thư viện</label>
          <select id={selectId} value={selected} onChange={(event) => setSelected(event.target.value)} required>
            <option value="">Chọn một tài liệu</option>
            {availableMaterials.map((material) => <option value={material.id} key={material.id}>{material.title}</option>)}
          </select>
        </div>
        <div><Button type="submit" variant="primary" disabled={busy || !availableMaterials.some(({ id }) => id === selected)}>Gắn vào lab</Button></div>
      </form>
    ) : <p className="mt-3 text-sm text-muted">Thư viện chưa có tài liệu sẵn để gắn vào lab này.</p>)}
    {materials.length > 0 ? <ul className="mt-3 space-y-2">
      {materials.map((material) => <li key={material.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-muted p-3">
        <span className="min-w-0 break-words text-sm font-semibold">{material.title}</span>
        <div className="hub-actions">
          <MaterialAccess material={material}/>
          <Button variant="quiet" disabled={busy} aria-label={`Gỡ ${material.title} khỏi lab`}
            onClick={() => void update(() => onDetach(material.id), "Đã gỡ khỏi lab. Tài liệu vẫn nằm trong thư viện.")}>Gỡ khỏi lab</Button>
        </div>
      </li>)}
    </ul> : <p className="mt-2 text-sm text-muted">Chưa có tệp hướng dẫn cho lab này.</p>}
  </section>;
}
