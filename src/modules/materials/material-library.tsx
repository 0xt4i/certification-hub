"use client";

import { useState } from "react";
import type { Certification, LearningMaterial } from "../certifications/domain";
import { Button, EmptyState, Icon } from "@/components/hub-ui";
import { MaterialForm } from "./material-form";
import type { NewMaterialInput } from "./material-form";
import { MaterialAccess } from "./material-access";

type MaterialLibraryProps = {
  certification: Certification;
  materials: LearningMaterial[];
  onAdd: (material: NewMaterialInput) => Promise<void>;
  onDelete: (materialId: string) => Promise<void>;
};

export function MaterialLibrary({ certification, materials, onAdd, onDelete }: MaterialLibraryProps) {
  const [formError, setFormError] = useState("");
  async function removeMaterial(material: LearningMaterial) {
    if (!window.confirm(`Xóa “${material.title}” khỏi thư viện chứng chỉ này?`)) return;
    setFormError("");
    try {
      await onDelete(material.id);
    } catch (error) {
      console.error("Could not delete the learning material.", error);
      setFormError(error instanceof Error ? error.message : "Không thể xóa tài liệu.");
    }
  }

  return (
    <div className="hub-section-stack">
      <MaterialForm onAdd={onAdd}/>
      {formError && <p role="alert" className="hub-alert">{formError}</p>}

      {materials.length > 0 ? (
        <section className="hub-panel hub-records" aria-labelledby="library-list-title">
          <div className="hub-panel-heading"><div><h2 id="library-list-title">Tài liệu đã lưu</h2><p>{materials.length} tài liệu · {certification.name}</p></div></div>
          <ul>
          {materials.map((material) => (
            <li key={material.id} id={`hub-item-${material.id}`} tabIndex={-1} className="hub-record hub-material-record">
              <span className="hub-tile"><Icon name="materials"/></span>
              <div className="hub-record-copy"><h3>{material.title}</h3><p>{material.source === "link" ? material.url : `${material.fileName} · ${formatBytes(material.size ?? 0)}`}</p><p><time dateTime={material.createdAt}>{new Date(material.createdAt).toLocaleDateString("vi-VN")}</time></p></div>
              <div className="hub-actions">
                <MaterialAccess material={material}/>
                <Button variant="quiet" aria-label={`Xóa ${material.title}`} onClick={() => void removeMaterial(material)}>Xóa</Button>
              </div>
            </li>
          ))}
          </ul>
        </section>
      ) : <EmptyState icon="materials" title="Thư viện chưa có tài liệu">Thêm một tệp hoặc liên kết để bắt đầu.</EmptyState>}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
