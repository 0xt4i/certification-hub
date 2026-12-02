---
domain: "Secure architectures"
title: "Verify a temporary session with AWS STS"
objective: "Verify the caller, STS session expiration and prefix-scoped read permissions."
duration: "20 min"
costNote: "Reuse the existing role and bucket. Verification incurs S3 request charges."
---

## Overview

The operations team needs to prove that booking read access comes from a short-lived session and that the identity can be traced in logs.

## Architecture

`iam-lab-user → STS AssumeRole → S3ReadOnlyRole session → bookings/`. This lab reuses the role, policy and fixtures from IAM Fundamentals and Least Privilege.

## Prerequisites

Complete the prefix access checks. Use the `iam-lab-user` and `iam-lab-readonly` profiles. Replace `ACCOUNT_ID` with the sandbox account ID and `LAB_BUCKET` with the previous lab's bucket. If the local session expired, sign in again with `aws login --profile iam-lab-user`.

## Steps

```bash
aws sts get-caller-identity --profile iam-lab-user
aws sts assume-role --role-arn arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole --role-session-name booking-sts-check --duration-seconds 900 --query '{SessionArn:AssumedRoleUser.Arn,Expiration:Credentials.Expiration}' --output json --profile iam-lab-user
```

The second command prints only the session ARN and expiration time. The role's CLI profile manages a separate session for the S3 read commands below.

## Validation

```bash
aws sts get-caller-identity --profile iam-lab-readonly
aws s3api list-objects-v2 --bucket LAB_BUCKET --prefix bookings/ --profile iam-lab-readonly
aws s3api list-objects-v2 --bucket LAB_BUCKET --prefix restricted/ --profile iam-lab-readonly
aws sts assume-role --role-arn arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole --role-session-name too-short --duration-seconds 899 --query '{SessionArn:AssumedRoleUser.Arn,Expiration:Credentials.Expiration}' --output json --profile iam-lab-user
```

The role ARN has the form `assumed-role/S3ReadOnlyRole/...`. The booking prefix can be listed and the restricted prefix is denied. The 899-second test fails because it is below the minimum duration. Record the redacted ARN, expiration and negative test results. [AWS STS AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

## Troubleshooting

If AssumeRole returns `AccessDenied`, check the caller profile, trust policy and role ARN. If the source session has expired, sign in again. CLI profiles can refresh credentials automatically, so a successful request after the recorded expiration does not prove the older session is still valid.

## Cleanup

There are no new cloud resources. Keep the source profile and sandbox user for the cross-account lab. If you stop here, sign out and follow the IAM Fundamentals cleanup steps.

## Capstone Integration

Use a consistent way to audit both the original caller and the workload's API session before extending access across accounts.
