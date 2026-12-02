---
title: "Giới hạn truy cập Pod bằng NetworkPolicy"
description: "Dùng NetworkPolicy cho phép đúng một nhóm Pod gọi web backend, rồi so sánh kết quả kết nối."
id: "network-policy"
moduleId: "services-networking"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 20
prerequisites: ["service-dns"]
services: ["NetworkPolicy","CNI","Service"]
sourceType: "original"
---

## Chuẩn bị

Chọn một kubeconfig context dành riêng cho lab. Thay tên bên dưới bằng context của cluster thử nghiệm. Xác nhận node và quyền trước khi tạo tài nguyên. Cluster phải có CNI thực thi NetworkPolicy. Mở terminal mới để dùng biến context xuyên suốt bài.

## Các bước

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

Trước khi áp dụng policy, xác nhận cả hai Pod gọi được web. Lưu policy vào `network-policy.yaml`.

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

## Kiểm tra và ghi bằng chứng

Chạy lại cùng hai phép thử sau khi CNI cập nhật policy. Kỳ vọng allowed vẫn kết nối, denied timeout hoặc thất bại. Nếu cả hai vẫn kết nối, kiểm tra CNI và nhãn Pod.

```bash
k -n cka-policy exec allowed -- wget -T 5 -qO /dev/null http://web && echo "allowed reached web"
k -n cka-policy exec denied -- wget -T 5 -qO /dev/null http://web && echo "denied reached web"
k -n cka-policy describe networkpolicy allow-probe
```

## Dọn dẹp

```bash
k delete namespace cka-policy
```

## Đọc thêm

- [Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
