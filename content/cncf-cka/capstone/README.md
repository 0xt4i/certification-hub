---
title: "Diễn tập tổng hợp: Vận hành cluster Kubernetes"
description: "Tự triển khai, xác minh và sửa lỗi ứng dụng theo phiếu công việc giới hạn thời gian."
id: "cluster-operator-capstone"
type: "capstone"
difficulty: "advanced"
estimatedMinutes: 90
mode: "simulation"
order: 2000
prerequisites: ["cluster-operations-integration","workload-release-integration","service-discovery-integration","stateful-storage-integration","incident-recovery-integration"]
services: ["RBAC","Deployment","Service","PVC","Troubleshooting"]
sourceType: "original"
---

## Chuẩn bị

Đây là bài mô phỏng tự kiểm tra. Đặt hẹn giờ 90 phút và làm trong cluster từ bài [Khởi tạo cluster kind](../modules/01-cluster/labs/kind-sandbox/README.md). Cluster cần StorageClass đang hoạt động. Dùng namespace `cka-capstone` và lưu manifest trong thư mục làm việc riêng.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k get nodes
k get storageclass
k create namespace cka-capstone
```

```mermaid
flowchart LR
  Probe[Probe Pod] --> Svc[ClusterIP Service]
  Svc --> Web[Web Deployment]
  Web --> Config[ConfigMap]
  Writer[Writer Pod] --> PVC[PersistentVolumeClaim]
  SA[ServiceAccount] --> Role[Namespace Role]
```

## Các bước

1. Tạo ServiceAccount `observer` và cấp quyền `get/list` Pod trong `cka-capstone`.
2. Triển khai nginx với hai replica, readiness probe HTTP trên cổng 80 và ConfigMap chứa biến `STAGE=capstone`. Gắn ServiceAccount đã tạo.
3. Tạo ClusterIP Service `web` và Pod probe. Kiểm tra DNS, HTTP và EndpointSlice.
4. Tạo PVC động 128Mi, mount vào Pod writer và ghi chuỗi `cka-capstone-ok`. Tạo lại Pod để kiểm tra dữ liệu.
5. Trên Service của bài, chủ động đặt selector sai. Ghi output lúc lỗi, tìm nguyên nhân rồi sửa. Đọc Events và logs để lưu bằng chứng phục hồi.

## Kiểm tra và ghi bằng chứng

| Hạng mục | Bằng chứng đạt |
| --- | --- |
| RBAC | can-i list pods trả yes, can-i list secrets trả no |
| Workload | Deployment sẵn sàng 2/2, ConfigMap được tham chiếu |
| Network | DNS phân giải, HTTP thành công, EndpointSlice có hai backend |
| Storage | PVC Bound, chuỗi giữ nguyên sau khi tạo lại Pod |
| Recovery | Lưu triệu chứng, nguyên nhân, bản sửa và HTTP probe thành công |

Ghi thời gian thực hiện và mục còn thiếu vào nhật ký. Chọn môi trường mô phỏng khi lưu checklist của bài.

## Dọn dẹp

Lưu output đã lược bỏ thông tin nhạy cảm rồi xóa namespace của bài.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-capstone --ignore-not-found
```

## Đọc thêm

- [CKA exam outline](https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/)
