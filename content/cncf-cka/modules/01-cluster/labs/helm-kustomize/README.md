---
title: "Quản lý manifest với Helm và Kustomize"
description: "Render Helm chart cục bộ, cài release và tạo biến thể Deployment bằng Kustomize."
id: "helm-kustomize"
moduleId: "cluster-architecture"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 30
prerequisites: ["kind-sandbox"]
services: ["Helm","Kustomize","Deployment"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL. Cài Helm trong cùng terminal.

## Các bước

```bash
k() { kubectl --context kind-cka-lab "$@"; }
WORKDIR=$(mktemp -d)
cd "$WORKDIR"
helm create demo
helm template demo ./demo --namespace cka-release > rendered.yaml
helm upgrade --install demo ./demo --kube-context kind-cka-lab \
  --namespace cka-release --create-namespace --wait --timeout 3m
k -n cka-release create deployment patch-demo --image=nginx:alpine \
  --dry-run=client -o yaml > deployment.yaml
```

Trong thư mục tạm, tạo `kustomization.yaml` với nội dung sau.

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
namePrefix: lab-
replicas:
  - name: patch-demo
    count: 2
```

## Kiểm tra và ghi bằng chứng

Lưu trạng thái release deployed và Deployment lab-patch-demo có đủ 2 replica. Đối chiếu output render với tài nguyên đã tạo.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k kustomize .
k -n cka-release apply -k .
helm --kube-context kind-cka-lab -n cka-release status demo
k -n cka-release rollout status deployment/lab-patch-demo --timeout=120s
k -n cka-release get deployment lab-patch-demo
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
helm --kube-context kind-cka-lab -n cka-release uninstall demo
k delete namespace cka-release
```

## Đọc thêm

- [Helm Quickstart](https://helm.sh/docs/intro/quickstart/)
- [Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/)
