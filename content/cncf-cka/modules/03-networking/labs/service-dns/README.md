---
title: "Service, EndpointSlice và DNS"
description: "Kết nối từ một Pod kiểm tra tới Service và đối chiếu các endpoint với Pod backend."
id: "service-dns"
moduleId: "services-networking"
type: "hands-on"
difficulty: "beginner"
estimatedMinutes: 25
mode: "sandbox"
order: 10
prerequisites: ["kind-sandbox"]
services: ["Service","CoreDNS","EndpointSlice"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Tạo Deployment, ClusterIP Service và Pod kiểm tra trong cùng namespace.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-dns
k -n cka-dns create deployment web --image=nginx:alpine
k -n cka-dns rollout status deployment/web --timeout=120s
k -n cka-dns expose deployment web --port=80
k -n cka-dns run check --image=busybox:1.36 --restart=Never -- sleep 3600
k -n cka-dns wait --for=condition=ready pod/check --timeout=120s
```

## Kiểm tra và ghi bằng chứng

Lưu tên DNS, địa chỉ Service và EndpointSlice. Kiểm tra output HTTP có trang nginx mặc định.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-dns get service web
k -n cka-dns get endpointslices -l kubernetes.io/service-name=web -o wide
k -n cka-dns exec check -- nslookup web.cka-dns.svc
k -n cka-dns exec check -- wget -T 5 -qO- http://web
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-dns --ignore-not-found
```

## Đọc thêm

- [Service](https://kubernetes.io/docs/concepts/services-networking/service/)
- [DNS for Services and Pods](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)
