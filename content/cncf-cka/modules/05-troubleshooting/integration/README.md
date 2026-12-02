---
title: "Tích hợp: xử lý Pod khởi động lặp lại"
description: "Dùng Events và log lần chạy trước để xác định nguyên nhân, rồi xác nhận rollout đã phục hồi."
id: "incident-recovery-integration"
moduleId: "troubleshooting"
type: "integration"
difficulty: "intermediate"
estimatedMinutes: 40
mode: "sandbox"
order: 1000
prerequisites: ["recover-service","node-drain"]
services: ["CrashLoopBackOff","Events","kubectl logs"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Lưu fixture sau thành `worker.yaml`, áp dụng và đợi Pod khởi động lại ít nhất một lần.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels: {app: worker}
  template:
    metadata:
      labels: {app: worker}
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sh", "-c", "if [ \"$MODE\" = \"ok\" ]; then echo healthy; sleep 3600; else echo invalid-mode; exit 1; fi"]
          env:
            - name: MODE
              value: broken
```

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-triage-int
k -n cka-triage-int apply -f worker.yaml
k -n cka-triage-int get pods
```

## Kiểm tra và ghi bằng chứng

Lưu log lần chạy trước và Events. Sửa MODE, chờ rollout và xác nhận log healthy. Ghi triệu chứng, nguyên nhân và thay đổi đã áp dụng vào nhật ký.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-triage-int logs deployment/worker --previous
k -n cka-triage-int get events --sort-by=.metadata.creationTimestamp
k -n cka-triage-int set env deployment/worker MODE=ok
k -n cka-triage-int rollout status deployment/worker --timeout=120s
k -n cka-triage-int logs deployment/worker
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-triage-int --ignore-not-found
```
