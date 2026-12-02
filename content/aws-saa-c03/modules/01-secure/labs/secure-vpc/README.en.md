---
title: "Secure VPC Design"
description: "Build two private subnets with independent route tables and verify their network boundaries."
---

## Business scenario

The booking platform needs distinct application and database subnets. Create the network controls in a sandbox and retain the resource IDs for the security integration.

## Architecture

```mermaid
flowchart LR
  subgraph VPC["VPC 10.27.0.0/16"]
    APP["App subnet 10.27.10.0/24"] --> APPRT["App route table"]
    DATA["Data subnet 10.27.20.0/24"] --> DATART["Data route table"]
  end
```

Each route table has only the VPC local route. Security groups would enforce workload-to-workload permissions when instances are deployed.

## Prerequisites

Use Bash, the AWS CLI, and an authorized sandbox profile. Choose a Region you can use. The lab creates a VPC, two subnets, and two route tables.

## Implementation

Run the identity check first and confirm it identifies the intended sandbox. Run the remaining commands in the same shell and retain the resource IDs.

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

## Validation

```bash
aws ec2 describe-route-tables --route-table-ids "$APP_RT" "$DATA_RT" \
  --query 'RouteTables[].{Table:RouteTableId,Subnets:Associations[].SubnetId,Routes:Routes[].{CIDR:DestinationCidrBlock,Target:GatewayId}}'
aws ec2 describe-subnets --subnet-ids "$APP" "$DATA" \
  --query 'Subnets[].{Subnet:SubnetId,CIDR:CidrBlock,PublicIPv4:MapPublicIpOnLaunch}'
```

- [ ] Each table is associated with the intended subnet.
- [ ] Neither table has an internet or NAT default route.
- [ ] Both subnets report `false` for public IPv4 assignment.

## Troubleshooting

For a CIDR conflict, verify the subnet blocks are disjoint and inside the VPC block. If a route-table association is missing, verify the account and Region and inspect the subnet's effective table.

## Cleanup

Keep the network for the integration lab if you are continuing. Otherwise, run the following against the resource IDs created in this lab.

```bash
aws ec2 disassociate-route-table --association-id "$APP_ASSOC"
aws ec2 disassociate-route-table --association-id "$DATA_ASSOC"
aws ec2 delete-route-table --route-table-id "$APP_RT"
aws ec2 delete-route-table --route-table-id "$DATA_RT"
aws ec2 delete-subnet --subnet-id "$APP"
aws ec2 delete-subnet --subnet-id "$DATA"
aws ec2 delete-vpc --vpc-id "$VPC"
```

[AWS VPC setup](https://docs.aws.amazon.com/vpc/latest/userguide/create-vpc.html)
