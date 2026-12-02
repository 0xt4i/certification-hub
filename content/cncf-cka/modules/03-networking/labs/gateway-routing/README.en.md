---
title: "Route HTTP using Gateway API"
description: "Attach an HTTPRoute to a Gateway, verify backend references, and send a request through the data plane."
---

## Setup

Choose a kubeconfig context reserved for this exercise. Replace the name below with your test cluster context. Confirm the nodes and permissions before creating resources. Install the Gateway API CRDs and a working controller with an Accepted GatewayClass first. Use a single terminal. Choose an implementation from the official list if you need to prepare a cluster.

## Steps

```bash
CKA_CONTEXT=replace-with-gateway-sandbox
k() { kubectl --context "$CKA_CONTEXT" "$@"; }
k get nodes
k get gatewayclass
k create namespace cka-gateway
k -n cka-gateway create deployment web --image=nginx:alpine
k -n cka-gateway rollout status deployment/web --timeout=120s
k -n cka-gateway expose deployment web --port=80
```

Save this as `gateway.yaml` and insert the actual GatewayClass name before applying it.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: lab
spec:
  gatewayClassName: REPLACE_WITH_ACCEPTED_CLASS
  listeners:
    - name: http
      protocol: HTTP
      port: 80
      allowedRoutes:
        namespaces:
          from: Same
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web
spec:
  parentRefs:
    - name: lab
  rules:
    - backendRefs:
        - name: web
          port: 80
```

```bash
k -n cka-gateway apply -f gateway.yaml
```

## Verification

Record Gateway Programmed and HTTPRoute Accepted and ResolvedRefs. Use the Gateway's assigned address or port-forward its data-plane Service as documented by the controller. Curl / and record the HTTP status. Verify the lab only after the request reaches nginx.

```bash
k -n cka-gateway wait --for=condition=Programmed gateway/lab --timeout=180s
k -n cka-gateway get gateway lab
k -n cka-gateway describe httproute web
```

## Cleanup

```bash
k delete namespace cka-gateway
```

## References

- [Gateway implementations](https://gateway-api.sigs.k8s.io/implementations/)
- [Deploy a simple Gateway](https://gateway-api.sigs.k8s.io/guides/getting-started/simple-gateway/)
