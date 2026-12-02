---
title: "Tích hợp: triển khai với quyền tối thiểu"
description: "Gắn ServiceAccount riêng cho workload và đối chiếu quyền đọc Deployment với quyền truy cập Secret."
id: "cluster-operations-integration"
moduleId: "cluster-architecture"
type: "integration"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 1000
prerequisites: ["namespace-rbac","helm-kustomize"]
services: ["RBAC","ServiceAccount","Deployment"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Triển khai nginx rồi gắn ServiceAccount có quyền chỉ đọc Deployment tại namespace này.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-cluster-int
k -n cka-cluster-int create serviceaccount observer
k -n cka-cluster-int create role deployment-reader --resource=deployments.apps --verb=get,list
k -n cka-cluster-int create rolebinding deployment-reader --role=deployment-reader --serviceaccount=cka-cluster-int:observer
k -n cka-cluster-int create deployment web --image=nginx:alpine
k -n cka-cluster-int set serviceaccount deployment/web observer
k -n cka-cluster-int rollout status deployment/web --timeout=120s
```

## Kiểm tra và ghi bằng chứng

Lưu tên ServiceAccount từ Pod template và ba kết quả yes/no/no. Giải thích vì sao binding không cấp quyền trong namespace default.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
SA=system:serviceaccount:cka-cluster-int:observer
k -n cka-cluster-int get deployment web -o jsonpath="{.spec.template.spec.serviceAccountName}{\n}"
k -n cka-cluster-int auth can-i list deployments --as="$SA"
k -n cka-cluster-int auth can-i list secrets --as="$SA"
k -n default auth can-i list deployments --as="$SA"
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-cluster-int --ignore-not-found
```
