---
title: "Giữ dữ liệu qua vòng đời Pod"
description: "Dùng StorageClass và PVC cấp volume động, rồi xác nhận dữ liệu sau khi tạo lại Pod."
id: "persistent-data"
moduleId: "storage"
type: "hands-on"
difficulty: "beginner"
estimatedMinutes: 30
mode: "sandbox"
order: 10
prerequisites: ["kind-sandbox"]
services: ["StorageClass","PVC","PV"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL. Cần StorageClass có provisioner đang chạy. Nếu không có lớp mặc định, thêm storageClassName của lớp đang hoạt động vào spec của claim.

## Các bước

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k get storageclass
k create namespace cka-volume
```

Lưu manifest lần lượt thành `claim.yaml` và `writer.yaml`.

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: cache
spec:
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 128Mi
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: writer
spec:
  containers:
    - name: writer
      image: busybox:1.36
      command: ["sleep", "3600"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: cache
```

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-volume apply -f claim.yaml -f writer.yaml
k -n cka-volume wait --for=condition=ready pod/writer --timeout=120s
```

## Kiểm tra và ghi bằng chứng

Lưu tên PV, trạng thái Bound và dòng dữ liệu còn sau khi Pod được tạo lại. Giữ nguyên PVC trong phép thử.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-volume get pvc cache -o wide
k -n cka-volume exec writer -- sh -c "echo cka-persisted > /data/evidence.txt"
k -n cka-volume delete pod writer
k -n cka-volume apply -f writer.yaml
k -n cka-volume wait --for=condition=ready pod/writer --timeout=120s
k -n cka-volume exec writer -- cat /data/evidence.txt
```

## Dọn dẹp

Ghi reclaim policy của PV trước khi xóa namespace, rồi kiểm tra trạng thái PV sau khi PVC được xóa.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-volume --ignore-not-found
```

## Đọc thêm

- [Persistent Volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- [Storage Classes](https://kubernetes.io/docs/concepts/storage/storage-classes/)
