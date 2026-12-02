---
title: "Inject configuration and control scheduling"
description: "Inject a ConfigMap and a dummy Secret, then use nodeSelector and resource requests."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL.

## Steps

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-placement
k label node cka-lab-worker cka-lab-zone=practice --overwrite
k -n cka-placement create configmap app-settings --from-literal=region=local
k -n cka-placement create secret generic app-example --from-literal=DEMO_TOKEN=example-only
```

Save the manifest as `app.yaml`.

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

## Verification

Confirm the Pod lands on the labeled worker, logs region=local, and records the selected node in Events. Verify the Secret reference without printing its value.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-placement wait --for=condition=ready pod/app --timeout=120s
k -n cka-placement get pod app -o wide
k -n cka-placement logs app
k -n cka-placement describe pod app
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-placement
k label node cka-lab-worker cka-lab-zone-
```

## References

- [Assign Pods to nodes](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/)
- [Configure a Pod with a ConfigMap](https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/)
