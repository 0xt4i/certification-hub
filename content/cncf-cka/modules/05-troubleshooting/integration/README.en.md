---
title: "Integration: recover a repeatedly restarting Pod"
description: "Use Events and previous logs to find the cause, then verify recovery with rollout status."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../01-cluster/labs/kind-sandbox/README.en.md). Run in Bash or WSL.

## Steps

Save this fixture as `worker.yaml`, apply it, and wait for at least one restart.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels: {app: worker}
  template:
    metadata:
      labels: {app: worker}
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sh", "-c", "if [ \"$MODE\" = \"ok\" ]; then echo healthy; sleep 3600; else echo invalid-mode; exit 1; fi"]
          env:
            - name: MODE
              value: broken
```

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-triage-int
k -n cka-triage-int apply -f worker.yaml
k -n cka-triage-int get pods
```

## Verification

Save the previous logs and Events. Fix MODE, wait for the rollout, and confirm the healthy log. Record the symptom, cause, and change in the journal.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-triage-int logs deployment/worker --previous
k -n cka-triage-int get events --sort-by=.metadata.creationTimestamp
k -n cka-triage-int set env deployment/worker MODE=ok
k -n cka-triage-int rollout status deployment/worker --timeout=120s
k -n cka-triage-int logs deployment/worker
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-triage-int --ignore-not-found
```
