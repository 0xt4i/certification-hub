---
id: "secure-vpc"
moduleId: "secure-architectures"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 35
mode: "sandbox"
order: 50
awsServices: ["Amazon VPC","AWS CLI"]
title: "Thiết kế VPC bảo mật"
description: "Tạo hai subnet riêng, gắn route table riêng cho mỗi subnet và xác nhận phạm vi kết nối."
---

## Tình huống

Nền tảng đặt chỗ cần subnet cho ứng dụng và cơ sở dữ liệu. Tạo lớp mạng trong sandbox và giữ ID tài nguyên để dùng cho bài tích hợp bảo mật.

## Kiến trúc

```mermaid
flowchart LR
  subgraph VPC["VPC 10.27.0.0/16"]
    APP["App subnet 10.27.10.0/24"] --> APPRT["App route table"]
    DATA["Data subnet 10.27.20.0/24"] --> DATART["Data route table"]
  end
```

Mỗi route table chỉ có tuyến nội bộ VPC. Khi có máy chạy ứng dụng, security group sẽ giới hạn kết nối giữa các thành phần.

## Điều kiện

Dùng Bash, AWS CLI và profile sandbox được cấp quyền. Chọn Region bạn được phép sử dụng. Bài này tạo một VPC, hai subnet và hai bảng định tuyến.

## Triển khai

Chạy lệnh kiểm tra danh tính trước. Khi đã xác nhận đúng sandbox, thực hiện các lệnh còn lại trong cùng cửa sổ terminal và giữ các ID tài nguyên.

```bash
export AWS_PROFILE=saa-sandbox
export AWS_REGION=us-east-1
aws sts get-caller-identity
VPC=$(aws ec2 create-vpc --cidr-block 10.27.0.0/16 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=saa-network-lab}]' \
  --query Vpc.VpcId --output text)
aws ec2 wait vpc-available --vpc-ids "$VPC"

APP=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.27.10.0/24 \
  --query Subnet.SubnetId --output text)
DATA=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.27.20.0/24 \
  --query Subnet.SubnetId --output text)
APP_RT=$(aws ec2 create-route-table --vpc-id "$VPC" --query RouteTable.RouteTableId --output text)
DATA_RT=$(aws ec2 create-route-table --vpc-id "$VPC" --query RouteTable.RouteTableId --output text)
APP_ASSOC=$(aws ec2 associate-route-table --subnet-id "$APP" --route-table-id "$APP_RT" \
  --query AssociationId --output text)
DATA_ASSOC=$(aws ec2 associate-route-table --subnet-id "$DATA" --route-table-id "$DATA_RT" \
  --query AssociationId --output text)
```

## Xác nhận

```bash
aws ec2 describe-route-tables --route-table-ids "$APP_RT" "$DATA_RT" \
  --query 'RouteTables[].{Table:RouteTableId,Subnets:Associations[].SubnetId,Routes:Routes[].{CIDR:DestinationCidrBlock,Target:GatewayId}}'
aws ec2 describe-subnets --subnet-ids "$APP" "$DATA" \
  --query 'Subnets[].{Subnet:SubnetId,CIDR:CidrBlock,PublicIPv4:MapPublicIpOnLaunch}'
```

- [ ] Mỗi bảng gắn đúng subnet.
- [ ] Hai bảng đều không có tuyến mặc định qua internet gateway hoặc NAT.
- [ ] Cả hai subnet tắt cấp IPv4 công khai tự động.

## Xử lý lỗi

Khi CIDR xung đột, kiểm tra hai dải subnet nằm trong dải VPC và không giao nhau. Nếu thiếu association, kiểm tra đúng tài khoản và Region rồi xem bảng định tuyến đang áp dụng cho subnet.

## Dọn dẹp

Giữ lại VPC nếu bạn làm tiếp bài tích hợp. Nếu dừng, chạy các lệnh sau với ID tạo trong bài này.

```bash
aws ec2 disassociate-route-table --association-id "$APP_ASSOC"
aws ec2 disassociate-route-table --association-id "$DATA_ASSOC"
aws ec2 delete-route-table --route-table-id "$APP_RT"
aws ec2 delete-route-table --route-table-id "$DATA_RT"
aws ec2 delete-subnet --subnet-id "$APP"
aws ec2 delete-subnet --subnet-id "$DATA"
aws ec2 delete-vpc --vpc-id "$VPC"
```

[Tài liệu tạo VPC của AWS](https://docs.aws.amazon.com/vpc/latest/userguide/create-vpc.html)
