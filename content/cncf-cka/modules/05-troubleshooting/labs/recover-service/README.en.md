---
title: "Recover a Service with missing endpoints"
description: "Use labels, EndpointSlices, and an HTTP probe to isolate and fix a selector mismatch."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL.

## Steps

Introduce a configuration fault in the lab Service. After setting the selector to app=missing, the first probe is expected to fail.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-triage
k -n cka-triage create deployment web --image=nginx:alpine
k -n cka-triage rollout status deployment/web --timeout=120s
k -n cka-triage expose deployment web --port=80
k -n cka-triage run check --image=busybox:1.36 --restart=Never -- sleep 3600
k -n cka-triage wait --for=condition=ready pod/check --timeout=120s
k -n cka-triage patch service web --type=json -p '[{"op":"replace","path":"/spec/selector","value":{"app":"missing"}}]'
k -n cka-triage exec check -- wget -T 5 -qO- http://web
k -n cka-triage get pods -o wide
k -n cka-triage describe service web
k -n cka-triage get endpointslices -l kubernetes.io/service-name=web
k -n cka-triage logs deployment/web --tail=10
```

## Verification

Compare the Pod labels with kubectl get and correct the selector. Save the EndpointSlice with its backend address and the successful HTTP probe. Explain how a Running Pod can still be unreachable via its Service.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-triage get pods --show-labels
k -n cka-triage set selector service web app=web
k -n cka-triage get endpointslices -l kubernetes.io/service-name=web -o wide
k -n cka-triage exec check -- wget -T 5 -qO- http://web
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-triage --ignore-not-found
```

## References

- [Debug Services](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/)
