---
domain: "Resilient architectures"
title: "Design a fault-tolerant multitier website"
objective: "Combine an Application Load Balancer, Auto Scaling and Amazon RDS Multi-AZ for a web application."
duration: "35 min"
scenario: "An online store needs to keep serving customers if an Availability Zone fails."
steps:
  - "Draw requests flowing from users through the Application Load Balancer to EC2 instances."
  - "Place the instances in an Auto Scaling group spanning at least two Availability Zones."
  - "Put the data tier in Amazon RDS and enable Multi-AZ."
  - "Label the components that recover automatically and those that fail over."
---
