---
title: "Cordon, drain và khôi phục worker"
description: "Bảo trì worker trong kind, quan sát Pod thay thế Pending rồi cho phép scheduling trở lại."
id: "node-drain"
moduleId: "troubleshooting"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 30
mode: "sandbox"
order: 20
prerequisites: ["kind-sandbox"]
services: ["kubectl drain","Scheduler","Deployment"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL. Chỉ drain worker của cluster lab. Hoàn thành các bài khác đang chạy trên worker trước khi bắt đầu.

## Các bước

Gắn nhãn cho worker và buộc Deployment chỉ dùng node có nhãn này. Drain bỏ qua các DaemonSet. Nếu drain báo lỗi, kiểm tra Pod nào đang ngăn eviction trước khi tiếp tục.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-node
k label node cka-lab-worker cka-drain=lab --overwrite
k -n cka-node create deployment web --image=nginx:alpine --dry-run=client -o yaml |\
  k -n cka-node patch -f - --dry-run=client --type=merge \
  -p '{"spec":{"template":{"spec":{"nodeSelector":{"cka-drain":"lab"}}}}}' -o yaml |\
  k -n cka-node apply -f -
k -n cka-node rollout status deployment/web --timeout=120s
k cordon cka-lab-worker
k drain cka-lab-worker --ignore-daemonsets --timeout=90s
```

## Kiểm tra và ghi bằng chứng

Ghi sự kiện scheduling của Pod thay thế. Mở scheduling lại và lưu trạng thái Pod sau khi khôi phục.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-node get pods -o wide
k -n cka-node get events --sort-by=.metadata.creationTimestamp
k uncordon cka-lab-worker
k -n cka-node rollout status deployment/web --timeout=120s
k -n cka-node get pods -o wide
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k uncordon cka-lab-worker
k delete namespace cka-node
k label node cka-lab-worker cka-drain-
```

## Đọc thêm

- [Safely drain a node](https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/)
