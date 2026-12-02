---
title: "Restrict Pod access with a NetworkPolicy"
description: "Allow one group of client Pods to reach a web backend with NetworkPolicy and compare connectivity."
---

## Setup

Choose a kubeconfig context reserved for this exercise. Replace the name below with your test cluster context. Confirm the nodes and permissions before creating resources. The cluster must have a CNI that enforces NetworkPolicy. Use one terminal so the context variable remains available.

## Steps

```bash
CKA_CONTEXT=replace-with-policy-sandbox
k() { kubectl --context "$CKA_CONTEXT" "$@"; }
k get nodes
k create namespace cka-policy
k -n cka-policy create deployment web --image=nginx:alpine
k -n cka-policy rollout status deployment/web --timeout=120s
k -n cka-policy expose deployment web --port=80
k -n cka-policy run allowed --image=busybox:1.36 --labels=access=allowed --restart=Never -- sleep 3600
k -n cka-policy run denied --image=busybox:1.36 --labels=access=denied --restart=Never -- sleep 3600
k -n cka-policy wait --for=condition=ready pod/allowed pod/denied --timeout=120s
k -n cka-policy exec allowed -- wget -T 5 -qO /dev/null http://web && echo "allowed reached web"
k -n cka-policy exec denied -- wget -T 5 -qO /dev/null http://web && echo "denied reached web"
```

Confirm both Pods reach web before applying the policy. Save this as `network-policy.yaml`.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-probe
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              access: allowed
      ports:
        - protocol: TCP
          port: 80
```

```bash
k -n cka-policy apply -f network-policy.yaml
```

## Verification

Repeat both probes after the CNI reconciles the policy. Expect allowed to connect and denied to time out or fail. If both can still connect, check CNI support and Pod labels.

```bash
k -n cka-policy exec allowed -- wget -T 5 -qO /dev/null http://web && echo "allowed reached web"
k -n cka-policy exec denied -- wget -T 5 -qO /dev/null http://web && echo "denied reached web"
k -n cka-policy describe networkpolicy allow-probe
```

## Cleanup

```bash
k delete namespace cka-policy
```

## References

- [Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
