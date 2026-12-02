---
title: "Bootstrap a control plane and plan an upgrade"
description: "Use kubeadm on an isolated VM, install a CNI, and identify the supported upgrade path."
---

## Setup

Use a disposable Linux VM with a snapshot and at least two vCPUs. Follow the kubeadm installation guide below to prepare a working container runtime and compatible kubelet, kubeadm, and kubectl. Choose a CNI and use its documented Pod CIDR. Run this exercise on a fresh control-plane VM.

## Steps

Enter the CIDR documented by your CNI. The administrative kubeconfig stays in a private folder.

```bash
read -r -p "Pod CIDR documented by your CNI: " POD_CIDR
sudo kubeadm init --pod-network-cidr="$POD_CIDR"
install -d -m 700 "$HOME/cka-kubeadm"
sudo install -m 600 -o "$(id -u)" -g "$(id -g)" \
  /etc/kubernetes/admin.conf "$HOME/cka-kubeadm/admin.conf"
export KUBECONFIG="$HOME/cka-kubeadm/admin.conf"
```

Install the CNI using the plugin's official guide on this cluster. Follow the kubeadm upgrade guide to identify the kubeadm release for your target minor and inspect the plan. This exercise ends at the planning stage.

## Verification

Record the Ready node, CoreDNS status after CNI installation, and versions reported by the plan. Document the control-plane and worker upgrade order. If no compatible upgrade is offered, record that result.

```bash
kubectl get nodes -o wide
kubectl -n kube-system get pods
sudo kubeadm upgrade plan
```

## Cleanup

Save output with sensitive details and tokens redacted, then dispose of the VM or restore its snapshot.

## References

- [Install kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/)
- [Create a cluster with kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/)
- [Upgrade kubeadm clusters](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/)
