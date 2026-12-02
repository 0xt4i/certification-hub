---
title: "Integration: keep state with a StatefulSet"
description: "Provision a claim per replica and verify that the claim is reused after scaling down and up."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../01-cluster/labs/kind-sandbox/README.en.md). Run in Bash or WSL.

## Steps

Use a StorageClass with a working provisioner as in the PVC lab. Save the manifest as `notes.yaml`. If there is no default class, set your StorageClass in the volumeClaimTemplates spec.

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

## Verification

Record the PV bound to data-notes-0. Scale to zero, verify the claim stays Bound, then scale up and confirm the same PV and data.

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

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-storage-int --ignore-not-found
```
