---
title: "Create a kind cluster"
description: "Create a two-node local cluster and verify the kubeconfig context, node readiness, and CoreDNS."
---

## Setup

You need a running Docker engine with Linux containers, kind, and kubectl. Use Bash or WSL with Docker access. Check `docker info`, `kind version`, and `kubectl version --client` before creating the cluster. If using WSL, install the tools in the same environment.

## Steps

Save this configuration as `kind-cka.yaml`. If `kind get clusters` already lists `cka-lab` and it belongs to this course, reuse it and proceed to verification.

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
```

```bash
kind create cluster --name cka-lab --config kind-cka.yaml --wait 120s
k() { kubectl --context kind-cka-lab "$@"; }
k cluster-info
```

## Verification

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k get nodes -o wide
k -n kube-system rollout status deployment/coredns --timeout=120s
```

Record both `Ready` nodes and the successful CoreDNS rollout. Note the Kubernetes version in the journal.

## Cleanup

Keep the cluster for the remaining labs. After finishing the path and saving your evidence, run `kind delete cluster --name cka-lab` to remove the lab cluster.

## References

- [kind Quick Start](https://kind.sigs.k8s.io/docs/user/quick-start/)
