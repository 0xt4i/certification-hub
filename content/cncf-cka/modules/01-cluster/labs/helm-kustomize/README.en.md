---
title: "Manage manifests with Helm and Kustomize"
description: "Render a local Helm chart, install a release, and produce a Deployment variant with Kustomize."
---

## Setup

Use the disposable cluster from [Create a kind cluster](../../../01-cluster/labs/kind-sandbox/README.en.md). Run the shell commands in Bash or WSL. Install Helm in the same terminal.

## Steps

```bash
k() { kubectl --context kind-cka-lab "$@"; }
WORKDIR=$(mktemp -d)
cd "$WORKDIR"
helm create demo
helm template demo ./demo --namespace cka-release > rendered.yaml
helm upgrade --install demo ./demo --kube-context kind-cka-lab \
  --namespace cka-release --create-namespace --wait --timeout 3m
k -n cka-release create deployment patch-demo --image=nginx:alpine \
  --dry-run=client -o yaml > deployment.yaml
```

In the temporary directory, create `kustomization.yaml` with the following content.

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
namePrefix: lab-
replicas:
  - name: patch-demo
    count: 2
```

## Verification

Record the deployed release and both ready lab-patch-demo replicas. Compare the rendered output with the deployed resource.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k kustomize .
k -n cka-release apply -k .
helm --kube-context kind-cka-lab -n cka-release status demo
k -n cka-release rollout status deployment/lab-patch-demo --timeout=120s
k -n cka-release get deployment lab-patch-demo
```

## Cleanup

```bash
k() { kubectl --context kind-cka-lab "$@"; }
helm --kube-context kind-cka-lab -n cka-release uninstall demo
k delete namespace cka-release
```

## References

- [Helm Quickstart](https://helm.sh/docs/intro/quickstart/)
- [Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/)
