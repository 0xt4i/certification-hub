---
title: "Integration: discover a Service across namespaces"
description: "Use cross-namespace DNS and verify that two backend Pods appear in the EndpointSlice."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../01-cluster/labs/kind-sandbox/README.en.md). Run in Bash or WSL.

## Steps

Create the backend and probe Pod in separate namespaces. Use a namespace-qualified Service name so discovery does not depend on the client search path.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-network-int
k create namespace cka-network-probe
k -n cka-network-int create deployment web --image=nginx:alpine --replicas=2
k -n cka-network-int rollout status deployment/web --timeout=120s
k -n cka-network-int expose deployment web --port=80
k -n cka-network-probe run check --image=busybox:1.36 --restart=Never -- sleep 3600
k -n cka-network-probe wait --for=condition=ready pod/check --timeout=120s
```

## Verification

Save DNS, HTTP output, and both backend addresses. Match the EndpointSlice addresses to Pod IPs. Delete the additional client namespace after recording the evidence.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-network-probe exec check -- nslookup web.cka-network-int.svc
k -n cka-network-probe exec check -- wget -T 5 -qO- http://web.cka-network-int.svc
k -n cka-network-int get endpointslices -l kubernetes.io/service-name=web
k -n cka-network-int get pods -o wide
k delete namespace cka-network-probe
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-network-int --ignore-not-found
```
