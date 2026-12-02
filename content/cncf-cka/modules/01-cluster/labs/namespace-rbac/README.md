---
title: "Phân quyền RBAC trong namespace"
description: "Cấu hình Role và RoleBinding, rồi kiểm tra cả quyền được cấp và quyền bị từ chối."
id: "namespace-rbac"
moduleId: "cluster-architecture"
type: "hands-on"
difficulty: "beginner"
estimatedMinutes: 25
mode: "sandbox"
order: 20
prerequisites: ["kind-sandbox"]
services: ["RBAC","ServiceAccount","kubectl"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Tạo ServiceAccount chỉ có quyền đọc Pod trong namespace lab.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-rbac
k -n cka-rbac create serviceaccount pod-reader
k -n cka-rbac create role pod-read --verb=get,list --resource=pods
k -n cka-rbac create rolebinding pod-read --role=pod-read --serviceaccount=cka-rbac:pod-reader
```

## Kiểm tra và ghi bằng chứng

Kỳ vọng lần lượt: yes, no, no. Lưu ba dòng kết quả và ghi rõ quyền thuộc namespace nào.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
SA=system:serviceaccount:cka-rbac:pod-reader
k -n cka-rbac auth can-i list pods --as="$SA"
k -n cka-rbac auth can-i delete pods --as="$SA"
k -n cka-rbac auth can-i list secrets --as="$SA"
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-rbac --ignore-not-found
```

## Đọc thêm

- [Kubernetes RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)
