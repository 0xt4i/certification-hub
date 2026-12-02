---
title: "Verify a Service, EndpointSlice, and DNS"
description: "Connect from a probe Pod to a Service and match its endpoints to backend Pods."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL.

## Steps

Create a Deployment, ClusterIP Service, and probe Pod in the same namespace.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-dns
k -n cka-dns create deployment web --image=nginx:alpine
k -n cka-dns rollout status deployment/web --timeout=120s
k -n cka-dns expose deployment web --port=80
k -n cka-dns run check --image=busybox:1.36 --restart=Never -- sleep 3600
k -n cka-dns wait --for=condition=ready pod/check --timeout=120s
```

## Verification

Save the DNS name, Service address, and EndpointSlice. Confirm the HTTP response contains the default nginx page.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-dns get service web
k -n cka-dns get endpointslices -l kubernetes.io/service-name=web -o wide
k -n cka-dns exec check -- nslookup web.cka-dns.svc
k -n cka-dns exec check -- wget -T 5 -qO- http://web
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-dns --ignore-not-found
```

## References

- [Service](https://kubernetes.io/docs/concepts/services-networking/service/)
- [DNS for Services and Pods](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)
