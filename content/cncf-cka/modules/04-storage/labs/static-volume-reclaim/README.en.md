---
title: "Observe the Retain reclaim policy"
description: "Statically bind a claim to a PV, delete the claim, and verify Released status."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL. The hostPath models static binding in the local cluster. This exercise creates no Pods that mount the path.

## Steps

Save both resources as `retain.yaml`.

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

## Verification

Wait for the claim to become Bound before deleting it. After deletion, wait for the PV to become Released. Record both states and the retained claimRef.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-retain wait --for=jsonpath="{.status.phase}"=Bound pvc/retain --timeout=60s
k -n cka-retain delete pvc retain
k wait --for=jsonpath="{.status.phase}"=Released pv/cka-retain-pv --timeout=60s
k describe pv cka-retain-pv
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete pv cka-retain-pv
k delete namespace cka-retain
```

## References

- [Persistent Volume reclaiming](https://kubernetes.io/docs/concepts/storage/persistent-volumes/#reclaiming)
