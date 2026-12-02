---
title: "Tích hợp: phát hành cấu hình và rollback"
description: "Phát hành cấu hình mới qua Pod template và phục hồi bản đã chạy ổn định."
id: "workload-release-integration"
moduleId: "workloads-scheduling"
type: "integration"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 1000
prerequisites: ["deployment-rollout","config-scheduling"]
services: ["ConfigMap","Deployment","Rollout"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Dùng hai ConfigMap riêng để rollback phục hồi cả tham chiếu cấu hình. Tạo Deployment chạy busybox và xuất CHANNEL ra log khi Pod khởi động. Sau mỗi lệnh set env, chờ rollout rồi xem log.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-release-int
k -n cka-release-int create configmap app-v1 --from-literal=CHANNEL=stable
k -n cka-release-int create configmap app-v2 --from-literal=CHANNEL=candidate
k -n cka-release-int create deployment app --image=busybox:1.36 -- sh -c 'echo "$CHANNEL"; sleep 3600'
k -n cka-release-int set env deployment/app --from=configmap/app-v1
k -n cka-release-int rollout status deployment/app --timeout=120s
k -n cka-release-int logs deployment/app
k -n cka-release-int set env deployment/app --from=configmap/app-v2
k -n cka-release-int rollout status deployment/app --timeout=120s
k -n cka-release-int logs deployment/app
```

## Kiểm tra và ghi bằng chứng

Lưu chuỗi stable → candidate → stable. Dùng rollout history để đối chiếu revision. Kiểm tra Pod mới thực sự log stable sau undo.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-release-int rollout undo deployment/app
k -n cka-release-int rollout status deployment/app --timeout=120s
k -n cka-release-int logs deployment/app
k -n cka-release-int rollout history deployment/app
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-release-int --ignore-not-found
```
