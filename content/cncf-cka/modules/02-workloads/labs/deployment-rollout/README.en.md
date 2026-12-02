---
title: "Roll out and roll back a Deployment"
description: "Reproduce an image error in an isolated namespace and recover the working revision."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL.

## Steps

Deploy two replicas, then deliberately use a nonexistent image tag. The final rollout status command is expected to time out.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-rollout
k -n cka-rollout create deployment web --image=nginx:alpine --replicas=2
k -n cka-rollout rollout status deployment/web --timeout=120s
k -n cka-rollout set image deployment/web nginx=nginx:does-not-exist-cka-lab
k -n cka-rollout rollout status deployment/web --timeout=45s
```

## Verification

Record the image pull error, the restored revision, and both ready replicas after rollback.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-rollout get pods
k -n cka-rollout get events --sort-by=.metadata.creationTimestamp
k -n cka-rollout rollout history deployment/web
k -n cka-rollout rollout undo deployment/web
k -n cka-rollout rollout status deployment/web --timeout=120s
k -n cka-rollout get deployment web
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-rollout --ignore-not-found
```

## References

- [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
