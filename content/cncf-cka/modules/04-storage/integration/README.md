---
title: "Tích hợp: lưu trạng thái với StatefulSet"
description: "Cấp PVC theo từng replica và kiểm tra claim được tái sử dụng khi scale xuống rồi lên."
id: "stateful-storage-integration"
moduleId: "storage"
type: "integration"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 1000
prerequisites: ["persistent-data","static-volume-reclaim"]
services: ["StatefulSet","Headless Service","PVC"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Dùng StorageClass có provisioner đang hoạt động, như trong bài PVC. Lưu manifest vào `notes.yaml`. Nếu cluster không có lớp mặc định, đặt storageClassName đang dùng vào spec của volumeClaimTemplates.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: notes
spec:
  clusterIP: None
  selector: {app: notes}
  ports:
    - name: placeholder
      port: 8080
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: notes
spec:
  serviceName: notes
  replicas: 1
  selector:
    matchLabels: {app: notes}
  template:
    metadata:
      labels: {app: notes}
    spec:
      containers:
        - name: notes
          image: busybox:1.36
          command: ["sleep", "3600"]
          volumeMounts:
            - name: data
              mountPath: /data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 128Mi
```

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-storage-int
k -n cka-storage-int apply -f notes.yaml
k -n cka-storage-int rollout status statefulset/notes --timeout=120s
```

## Kiểm tra và ghi bằng chứng

Ghi PV gắn với data-notes-0. Scale về 0, kiểm tra PVC còn Bound, scale lên và xác nhận vẫn là cùng PV và dữ liệu.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-storage-int exec notes-0 -- sh -c "echo cka-stateful > /data/notes.txt"
k -n cka-storage-int get pvc data-notes-0 -o wide
k -n cka-storage-int scale statefulset/notes --replicas=0
k -n cka-storage-int wait --for=delete pod/notes-0 --timeout=120s
k -n cka-storage-int get pvc data-notes-0
k -n cka-storage-int scale statefulset/notes --replicas=1
k -n cka-storage-int rollout status statefulset/notes --timeout=120s
k -n cka-storage-int exec notes-0 -- cat /data/notes.txt
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-storage-int --ignore-not-found
```
