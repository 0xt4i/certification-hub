---
title: "Khởi tạo cluster kind"
description: "Tạo cluster hai node trên máy cá nhân và xác nhận kubeconfig, node Ready và CoreDNS."
id: "kind-sandbox"
moduleId: "cluster-architecture"
type: "hands-on"
difficulty: "beginner"
estimatedMinutes: 25
mode: "sandbox"
order: 10
prerequisites: []
services: ["kind","Docker","kubectl","CoreDNS"]
sourceType: "original"
---

## Chuẩn bị

Cần Docker với Linux containers đang chạy, kind và kubectl. Dùng Bash hoặc WSL có quyền truy cập Docker. Kiểm tra `docker info`, `kind version` và `kubectl version --client` trước khi tạo cluster. Nếu dùng WSL, cài công cụ trong cùng môi trường thực hành.

## Các bước

Lưu cấu hình sau thành `kind-cka.yaml`. Nếu `kind get clusters` đã liệt kê `cka-lab` và đó là cluster của lộ trình bạn đang làm, dùng lại cluster đó và chuyển sang bước kiểm tra.

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
```

```bash
kind create cluster --name cka-lab --config kind-cka.yaml --wait 120s
k() { kubectl --context kind-cka-lab "$@"; }
k cluster-info
```

## Kiểm tra và ghi bằng chứng

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k get nodes -o wide
k -n kube-system rollout status deployment/coredns --timeout=120s
```

Lưu output có hai node `Ready` và CoreDNS hoàn tất rollout. Ghi phiên bản Kubernetes vào nhật ký.

## Dọn dẹp

Giữ cluster để dùng cho các bài sau. Khi kết thúc lộ trình và đã lưu bằng chứng, chạy `kind delete cluster --name cka-lab` để xóa cluster thực hành.

## Đọc thêm

- [kind Quick Start](https://kind.sigs.k8s.io/docs/user/quick-start/)
