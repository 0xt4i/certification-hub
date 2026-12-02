---
title: "Integration: deploy with least privilege"
description: "Assign a dedicated ServiceAccount to a workload and compare Deployment read permissions with Secret access."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../01-cluster/labs/kind-sandbox/README.en.md). Run in Bash or WSL.

## Steps

Deploy nginx and give it a ServiceAccount with read-only access to Deployments in this namespace.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-cluster-int
k -n cka-cluster-int create serviceaccount observer
k -n cka-cluster-int create role deployment-reader --resource=deployments.apps --verb=get,list
k -n cka-cluster-int create rolebinding deployment-reader --role=deployment-reader --serviceaccount=cka-cluster-int:observer
k -n cka-cluster-int create deployment web --image=nginx:alpine
k -n cka-cluster-int set serviceaccount deployment/web observer
k -n cka-cluster-int rollout status deployment/web --timeout=120s
```

## Verification

Save the ServiceAccount name from the Pod template and the three yes/no/no results. Explain why the binding grants no access in the default namespace.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
SA=system:serviceaccount:cka-cluster-int:observer
k -n cka-cluster-int get deployment web -o jsonpath="{.spec.template.spec.serviceAccountName}{\n}"
k -n cka-cluster-int auth can-i list deployments --as="$SA"
k -n cka-cluster-int auth can-i list secrets --as="$SA"
k -n default auth can-i list deployments --as="$SA"
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-cluster-int --ignore-not-found
```
