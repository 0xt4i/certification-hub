---
title: "Rollout và rollback Deployment"
description: "Tái hiện lỗi image trong namespace riêng và khôi phục revision hoạt động."
id: "deployment-rollout"
moduleId: "workloads-scheduling"
type: "hands-on"
difficulty: "beginner"
estimatedMinutes: 25
mode: "sandbox"
order: 10
prerequisites: ["kind-sandbox"]
services: ["Deployment","ReplicaSet","kubectl rollout"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Triển khai 2 replica, sau đó cố ý nhập tag image không tồn tại. Lệnh rollout status cuối dự kiến timeout.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-rollout
k -n cka-rollout create deployment web --image=nginx:alpine --replicas=2
k -n cka-rollout rollout status deployment/web --timeout=120s
k -n cka-rollout set image deployment/web nginx=nginx:does-not-exist-cka-lab
k -n cka-rollout rollout status deployment/web --timeout=45s
```

## Kiểm tra và ghi bằng chứng

Ghi lỗi pull image, revision đã quay về và trạng thái Deployment đủ 2 replica sau rollback.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-rollout get pods
k -n cka-rollout get events --sort-by=.metadata.creationTimestamp
k -n cka-rollout rollout history deployment/web
k -n cka-rollout rollout undo deployment/web
k -n cka-rollout rollout status deployment/web --timeout=120s
k -n cka-rollout get deployment web
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-rollout --ignore-not-found
```

## Đọc thêm

- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
