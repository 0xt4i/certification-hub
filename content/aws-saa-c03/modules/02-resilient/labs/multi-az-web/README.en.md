---
title: Design a fault-tolerant multitier website
description: Combine an Application Load Balancer, Auto Scaling and Amazon RDS Multi-AZ for a web application.
---

## Scenario

An online store needs to keep serving customers if an Availability Zone fails.

## Implementation

1. Draw requests flowing from users through the Application Load Balancer to EC2 instances.
2. Place the instances in an Auto Scaling group spanning at least two Availability Zones.
3. Put the data tier in Amazon RDS and enable Multi-AZ.
4. Label the components that recover automatically and those that fail over.

## Architecture

```mermaid
flowchart LR
  Client --> ALB
  ALB --> AppA["AZ A · EC2"]
  ALB --> AppB["AZ B · EC2"]
  AppA --> Writer["RDS writer"]
  AppB --> Writer
  Writer -. failover .-> Standby["RDS standby"]
```

## Validation

Rehearse the failure on paper. Mark the EC2 instance in AZ A unreachable and trace a request through AZ B. Simulate losing the RDS writer, record how the application reconnects, and define the start and end conditions for each incident.

## Troubleshooting

Check load balancer health checks and the surviving subnet. If the design connects to an RDS IP address, update it to show endpoint resolution and connection retries.

## Cleanup

The design exercise uses a diagram. For a sandbox implementation, save results and remove the RDS, Auto Scaling, load balancer, and networking resources created for the exercise.
