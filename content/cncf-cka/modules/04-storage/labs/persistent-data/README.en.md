---
title: "Keep data across Pod replacement"
description: "Provision a volume dynamically with a StorageClass and PVC, then verify data after recreating the Pod."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL. A StorageClass with a working provisioner is required. If no default class exists, set storageClassName in the claim spec to a working class.

## Steps

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k get storageclass
k create namespace cka-volume
```

Save the manifests as `claim.yaml` and `writer.yaml`, respectively.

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

## Verification

Record the PV name, Bound status, and the data that remains after the Pod is recreated. Preserve the PVC during the check.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-volume get pvc cache -o wide
k -n cka-volume exec writer -- sh -c "echo cka-persisted > /data/evidence.txt"
k -n cka-volume delete pod writer
k -n cka-volume apply -f writer.yaml
k -n cka-volume wait --for=condition=ready pod/writer --timeout=120s
k -n cka-volume exec writer -- cat /data/evidence.txt
```

## Cleanup

Record the PV reclaim policy before deleting the namespace, then inspect the PV after the PVC is removed.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-volume --ignore-not-found
```

## References

- [Persistent Volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- [Storage Classes](https://kubernetes.io/docs/concepts/storage/storage-classes/)
