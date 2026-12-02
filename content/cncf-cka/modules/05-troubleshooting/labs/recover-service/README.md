---
title: "Chẩn đoán Service không có endpoint"
description: "Dùng nhãn, EndpointSlice và HTTP probe để tìm nguyên nhân và sửa selector."
id: "recover-service"
moduleId: "troubleshooting"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 25
mode: "sandbox"
order: 10
prerequisites: ["service-dns"]
services: ["Service","EndpointSlice","Events","Logs"]
sourceType: "original"
---

## Chuẩn bị

Dùng cluster riêng từ bài [Khởi tạo cluster kind](../../../01-cluster/labs/kind-sandbox/README.md). Chạy trong Bash hoặc WSL.

## Các bước

Tạo lỗi cấu hình trên Service của bài lab. Sau khi sửa selector thành app=missing, lần probe đầu dự kiến thất bại.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k create namespace cka-triage
k -n cka-triage create deployment web --image=nginx:alpine
k -n cka-triage rollout status deployment/web --timeout=120s
k -n cka-triage expose deployment web --port=80
k -n cka-triage run check --image=busybox:1.36 --restart=Never -- sleep 3600
k -n cka-triage wait --for=condition=ready pod/check --timeout=120s
k -n cka-triage patch service web --type=json -p '[{"op":"replace","path":"/spec/selector","value":{"app":"missing"}}]'
k -n cka-triage exec check -- wget -T 5 -qO- http://web
k -n cka-triage get pods -o wide
k -n cka-triage describe service web
k -n cka-triage get endpointslices -l kubernetes.io/service-name=web
k -n cka-triage logs deployment/web --tail=10
```

## Kiểm tra và ghi bằng chứng

Đối chiếu nhãn Pod qua kubectl get rồi sửa selector. Lưu EndpointSlice có địa chỉ backend và HTTP probe thành công. Ghi vì sao Pod Running vẫn có thể không phục vụ qua Service.

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k -n cka-triage get pods --show-labels
k -n cka-triage set selector service web app=web
k -n cka-triage get endpointslices -l kubernetes.io/service-name=web -o wide
k -n cka-triage exec check -- wget -T 5 -qO- http://web
```

## Dọn dẹp

```bash
k() { kubectl --context kind-cka-lab "$@"; }
k delete namespace cka-triage --ignore-not-found
```

## Đọc thêm

- [Debug Services](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/)
