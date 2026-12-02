---
title: "Gắn cấu hình và điều khiển scheduling"
description: "Đưa ConfigMap và Secret giả lập vào Pod, rồi dùng nodeSelector và resource requests."
id: "config-scheduling"
moduleId: "workloads-scheduling"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 30
mode: "sandbox"
order: 20
prerequisites: ["kind-sandbox"]
services: ["ConfigMap","Secret","nodeSelector","Resources"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-placement
k label node cka-lab-worker cka-lab-zone=practice --overwrite
k -n cka-placement create configmap app-settings --from-literal=region=local
k -n cka-placement create secret generic app-example --from-literal=DEMO_TOKEN=example-only
```

Lưu manifest thành `app.yaml`.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  nodeSelector:
    cka-lab-zone: practice
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "echo region=$APP_REGION; sleep 3600"]
      env:
        - name: APP_REGION
          valueFrom:
            configMapKeyRef:
              name: app-settings
              key: region
      envFrom:
        - secretRef:
            name: app-example
      resources:
        requests: {cpu: 50m, memory: 32Mi}
        limits: {cpu: 100m, memory: 64Mi}
```

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-placement apply -f app.yaml
```

## Kiểm tra và ghi bằng chứng

Kiểm tra Pod nằm trên worker đã gắn nhãn, log có region=local và Events chỉ ra node được chọn. Kiểm tra Secret được tham chiếu mà không in giá trị.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-placement wait --for=condition=ready pod/app --timeout=120s
k -n cka-placement get pod app -o wide
k -n cka-placement logs app
k -n cka-placement describe pod app
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-placement
k label node cka-lab-worker cka-lab-zone-
```

## Đọc thêm

- [Assign Pods to nodes](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/)
- [Configure a Pod with a ConfigMap](https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/)
