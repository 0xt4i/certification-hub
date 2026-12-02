---
title: "Tích hợp: khám phá Service giữa hai namespace"
description: "Dùng DNS liên namespace và kiểm tra hai Pod backend xuất hiện trong EndpointSlice."
id: "service-discovery-integration"
moduleId: "services-networking"
type: "integration"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 1000
prerequisites: ["service-dns"]
services: ["CoreDNS","Service","EndpointSlice"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Tạo backend và Pod kiểm tra ở hai namespace riêng. Dùng tên Service có namespace để tránh phụ thuộc DNS search path của client.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-network-int
k create namespace cka-network-probe
k -n cka-network-int create deployment web --image=nginx:alpine --replicas=2
k -n cka-network-int rollout status deployment/web --timeout=120s
k -n cka-network-int expose deployment web --port=80
k -n cka-network-probe run check --image=busybox:1.36 --restart=Never -- sleep 3600
k -n cka-network-probe wait --for=condition=ready pod/check --timeout=120s
```

## Kiểm tra và ghi bằng chứng

Lưu DNS, kết quả HTTP và hai địa chỉ backend. Đối chiếu các địa chỉ trong EndpointSlice với Pod IP. Xóa thêm namespace client sau khi lưu bằng chứng.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-network-probe exec check -- nslookup web.cka-network-int.svc
k -n cka-network-probe exec check -- wget -T 5 -qO- http://web.cka-network-int.svc
k -n cka-network-int get endpointslices -l kubernetes.io/service-name=web
k -n cka-network-int get pods -o wide
k delete namespace cka-network-probe
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-network-int --ignore-not-found
```
