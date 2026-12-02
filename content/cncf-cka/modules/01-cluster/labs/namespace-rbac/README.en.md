---
title: "Scope RBAC to a namespace"
description: "Configure a Role and RoleBinding, then test both permitted and denied actions."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL.

## Steps

Create a ServiceAccount that can read Pods within the lab namespace.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-rbac
k -n cka-rbac create serviceaccount pod-reader
k -n cka-rbac create role pod-read --verb=get,list --resource=pods
k -n cka-rbac create rolebinding pod-read --role=pod-read --serviceaccount=cka-rbac:pod-reader
```

## Verification

Expect yes, no, no in that order. Save all three results and identify the scope of the Role.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
SA=system:serviceaccount:cka-rbac:pod-reader
k -n cka-rbac auth can-i list pods --as="$SA"
k -n cka-rbac auth can-i delete pods --as="$SA"
k -n cka-rbac auth can-i list secrets --as="$SA"
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-rbac --ignore-not-found
```

## References

- [Kubernetes RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)
