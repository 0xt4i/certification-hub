---
title: "Khởi tạo control plane và lập kế hoạch upgrade"
description: "Dùng kubeadm trên VM riêng, cài CNI và xác định đường nâng cấp được hỗ trợ."
id: "kubeadm-lifecycle"
moduleId: "cluster-architecture"
type: "hands-on"
difficulty: "advanced"
estimatedMinutes: 60
mode: "sandbox"
order: 40
prerequisites: ["kind-sandbox"]
services: ["kubeadm","containerd","kubelet","CNI"]
sourceType: "original"
---

## Chuẩn bị

Dùng VM Linux dùng một lần, có snapshot và ít nhất 2 vCPU. Theo hướng dẫn cài kubeadm bên dưới, chuẩn bị container runtime hoạt động, kubelet, kubeadm và kubectl tương thích. Chọn CNI trước và lấy Pod CIDR từ chính hướng dẫn của plugin. Thực hiện trên VM control plane mới.

## Các bước

Nhập CIDR đã đối chiếu. Kubeconfig quản trị sẽ nằm trong thư mục riêng chỉ chủ sở hữu đọc được.

```bash
read -r -p "Pod CIDR documented by your CNI: " POD_CIDR
sudo kubeadm init --pod-network-cidr="$POD_CIDR"
install -d -m 700 "$HOME/cka-kubeadm"
sudo install -m 600 -o "$(id -u)" -g "$(id -g)" \
  /etc/kubernetes/admin.conf "$HOME/cka-kubeadm/admin.conf"
export KUBECONFIG="$HOME/cka-kubeadm/admin.conf"
```

Cài CNI theo hướng dẫn chính thức của plugin trên cluster này. Theo quy trình upgrade chính thức, xác định phiên bản kubeadm tương ứng với minor đích và kiểm tra kế hoạch. Bài này dừng ở giai đoạn lập kế hoạch.

## Kiểm tra và ghi bằng chứng

Lưu trạng thái node Ready, CoreDNS sau khi cài CNI và các phiên bản mà kế hoạch báo. Ghi thứ tự upgrade control plane rồi worker. Nếu công cụ báo chưa có bản nâng cấp tương thích, ghi rõ kết quả đó.

```bash
kubectl get nodes -o wide
kubectl -n kube-system get pods
sudo kubeadm upgrade plan
```

## Dọn dẹp

Lưu output đã lược bỏ token và thông tin nhạy cảm, rồi hủy VM dùng một lần hoặc hoàn nguyên snapshot.

## Đọc thêm

- [Install kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/)
- [Create a cluster with kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/)
- [Upgrade kubeadm clusters](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/)
