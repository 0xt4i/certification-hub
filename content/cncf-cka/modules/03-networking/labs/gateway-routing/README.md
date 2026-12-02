---
title: "Định tuyến HTTP qua Gateway API"
description: "Gắn HTTPRoute vào Gateway, xác nhận backend reference và thử request HTTP qua data plane."
id: "gateway-routing"
moduleId: "services-networking"
type: "hands-on"
difficulty: "advanced"
estimatedMinutes: 40
mode: "sandbox"
order: 30
prerequisites: ["service-dns"]
services: ["GatewayClass","Gateway","HTTPRoute"]
sourceType: "original"
---

## Chuẩn bị

Chọn một kubeconfig context dành riêng cho lab. Thay tên bên dưới bằng context của cluster thử nghiệm. Xác nhận node và quyền trước khi tạo tài nguyên. Cần Gateway API CRDs và controller đã hoạt động, có GatewayClass Accepted. Dùng cùng terminal cho toàn bộ bài. Chọn controller từ danh sách triển khai chính thức nếu cần chuẩn bị cluster.

## Các bước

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

Lưu manifest thành `gateway.yaml` và nhập tên GatewayClass thực tế trước khi apply.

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

## Kiểm tra và ghi bằng chứng

Ghi Gateway Programmed, HTTPRoute Accepted và ResolvedRefs. Dùng địa chỉ Gateway do controller cấp hoặc port-forward data-plane Service theo tài liệu của controller. Gửi curl tới đường dẫn / và lưu HTTP status. Chỉ xác nhận lab khi request thực sự tới nginx.

```bash
k -n cka-gateway wait --for=condition=Programmed gateway/lab --timeout=180s
k -n cka-gateway get gateway lab
k -n cka-gateway describe httproute web
```

## Dọn dẹp

```bash
k delete namespace cka-gateway
```

## Đọc thêm

- [Gateway implementations](https://gateway-api.sigs.k8s.io/implementations/)
- [Deploy a simple Gateway](https://gateway-api.sigs.k8s.io/guides/getting-started/simple-gateway/)
