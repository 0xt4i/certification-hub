---
title: "Cordon, drain, and restore a worker"
description: "Maintain the kind worker, observe a Pending replacement Pod, then restore scheduling."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL. Drain only the worker in the lab cluster. Finish any other exercises running on that worker first.

## Steps

Label the worker and constrain the Deployment to that label. Drain ignores DaemonSets. If drain fails, investigate which Pods block eviction before continuing.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-node
k label node cka-lab-worker cka-drain=lab --overwrite
k -n cka-node create deployment web --image=nginx:alpine --dry-run=client -o yaml |\
  k -n cka-node patch -f - --dry-run=client --type=merge \
  -p '{"spec":{"template":{"spec":{"nodeSelector":{"cka-drain":"lab"}}}}}' -o yaml |\
  k -n cka-node apply -f -
k -n cka-node rollout status deployment/web --timeout=120s
k cordon cka-lab-worker
k drain cka-lab-worker --ignore-daemonsets --timeout=90s
```

## Verification

Record the replacement Pod scheduling event. Re-enable scheduling and capture the recovered Pod status.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-node get pods -o wide
k -n cka-node get events --sort-by=.metadata.creationTimestamp
k uncordon cka-lab-worker
k -n cka-node rollout status deployment/web --timeout=120s
k -n cka-node get pods -o wide
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k uncordon cka-lab-worker
k delete namespace cka-node
k label node cka-lab-worker cka-drain-
```

## References

- [Safely drain a node](https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/)
