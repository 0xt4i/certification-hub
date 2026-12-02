---
title: "Capstone simulation: Operate a Kubernetes cluster"
description: "Deploy, verify, and troubleshoot an application from a timeboxed work order."
---

## Setup

This is a self-checked practice simulation. Set a 90-minute timer and use the cluster from [Create a kind cluster](../modules/01-cluster/labs/kind-sandbox/README.en.md). It needs a working StorageClass. Work in the `cka-capstone` namespace and save manifests to a dedicated directory.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k get nodes
k get storageclass
k create namespace cka-capstone
```

```mermaid
flowchart LR
  Probe[Probe Pod] --> Svc[ClusterIP Service]
  Svc --> Web[Web Deployment]
  Web --> Config[ConfigMap]
  Writer[Writer Pod] --> PVC[PersistentVolumeClaim]
  SA[ServiceAccount] --> Role[Namespace Role]
```

## Steps

1. Create an `observer` ServiceAccount and grant it `get/list` on Pods within `cka-capstone`.
2. Deploy nginx with two replicas, an HTTP readiness probe on port 80, and a ConfigMap containing `STAGE=capstone`. Assign the ServiceAccount.
3. Create the `web` ClusterIP Service and a probe Pod. Verify DNS, HTTP, and EndpointSlices.
4. Provision a 128Mi dynamic PVC, mount it in a writer Pod, and write `cka-capstone-ok`. Recreate the Pod to verify persistence.
5. Set an incorrect selector on the exercise Service. Capture the failure, diagnose it, and fix it. Inspect Events and logs for recovery evidence.

## Verification

| Area | Evidence |
| --- | --- |
| RBAC | can-i list pods returns yes, can-i list secrets returns no |
| Workload | Deployment ready 2/2, ConfigMap referenced |
| Network | DNS resolves, HTTP succeeds, EndpointSlice has two backends |
| Storage | PVC Bound, data survives Pod replacement |
| Recovery | Symptom, cause, remediation, and successful HTTP probe recorded |

Record your elapsed time and any gaps in the journal. Select the simulation environment when you save the checklist.

## Cleanup

Save redacted output, then delete the exercise namespace.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-capstone --ignore-not-found
```

## References

- [CKA exam outline](https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/)
