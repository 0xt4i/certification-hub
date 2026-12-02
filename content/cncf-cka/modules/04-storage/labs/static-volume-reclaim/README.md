---
title: "Quan sát reclaim policy Retain"
description: "Bind tĩnh PVC với PV, xóa claim và kiểm tra trạng thái Released."
id: "static-volume-reclaim"
moduleId: "storage"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 25
mode: "sandbox"
order: 20
prerequisites: ["kind-sandbox"]
services: ["PersistentVolume","PersistentVolumeClaim","Retain"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL. Dùng hostPath minh họa cho việc bind metadata trên cluster cục bộ. Bài này không tạo Pod mount đường dẫn.

## Các bước

Lưu hai tài nguyên vào `retain.yaml`.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: cka-retain-pv
spec:
  capacity: {storage: 128Mi}
  accessModes: [ReadWriteOnce]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: ""
  hostPath:
    path: /var/local/cka-retain-fixture
    type: DirectoryOrCreate
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: retain
  namespace: cka-retain
spec:
  storageClassName: ""
  volumeName: cka-retain-pv
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 128Mi
```

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-retain
k apply -f retain.yaml
```

## Kiểm tra và ghi bằng chứng

Chờ claim Bound trước khi xóa. Sau khi xóa claim, đợi PV chuyển sang Released. Ghi lại hai trạng thái và claimRef còn lại.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-retain wait --for=jsonpath="{.status.phase}"=Bound pvc/retain --timeout=60s
k -n cka-retain delete pvc retain
k wait --for=jsonpath="{.status.phase}"=Released pv/cka-retain-pv --timeout=60s
k describe pv cka-retain-pv
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete pv cka-retain-pv
k delete namespace cka-retain
```

## Đọc thêm

- [Persistent Volume reclaiming](https://kubernetes.io/docs/concepts/storage/persistent-volumes/#reclaiming)
