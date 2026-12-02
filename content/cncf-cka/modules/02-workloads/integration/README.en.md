---
title: "Integration: release and roll back configuration"
description: "Release a new configuration through the Pod template and restore a working revision."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../01-cluster/labs/kind-sandbox/README.en.md). Run in Bash or WSL.

## Steps

Use two distinct ConfigMaps so a rollback also restores the reference. Create a busybox Deployment that logs CHANNEL on startup. After each set env, wait for the rollout and inspect the log.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-release-int
k -n cka-release-int create configmap app-v1 --from-literal=CHANNEL=stable
k -n cka-release-int create configmap app-v2 --from-literal=CHANNEL=candidate
k -n cka-release-int create deployment app --image=busybox:1.36 -- sh -c 'echo "$CHANNEL"; sleep 3600'
k -n cka-release-int set env deployment/app --from=configmap/app-v1
k -n cka-release-int rollout status deployment/app --timeout=120s
k -n cka-release-int logs deployment/app
k -n cka-release-int set env deployment/app --from=configmap/app-v2
k -n cka-release-int rollout status deployment/app --timeout=120s
k -n cka-release-int logs deployment/app
```

## Verification

Save the stable → candidate → stable sequence. Compare revisions with rollout history. Verify that the replacement Pod logs stable after undo.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-release-int rollout undo deployment/app
k -n cka-release-int rollout status deployment/app --timeout=120s
k -n cka-release-int logs deployment/app
k -n cka-release-int rollout history deployment/app
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-release-int --ignore-not-found
```
