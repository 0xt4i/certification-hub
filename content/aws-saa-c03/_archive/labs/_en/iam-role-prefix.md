---
domain: "Secure architectures"
title: "Limit an IAM role to the booking prefix"
objective: "Restrict S3ReadOnlyRole to reading synthetic booking data."
duration: "25 min"
costNote: "Reuse the existing bucket for two very small fixtures and a few S3 requests over about 25 minutes."
---

## Overview

The operations team only needs to read bookings. Use restricted data to test the boundary. Narrow a role that currently reads the whole bucket and capture evidence before and after.

## Architecture

`developer-user → S3ReadOnlyRole → S3 bookings/*`. The IAM Fundamentals lab owns the user, role and bucket. Update the `ReadLabBucketOnly` inline policy and add two fixture objects for reuse in the STS lab.

## Prerequisites

Complete IAM Fundamentals and retain its sandbox resources. Use a sandbox administrator profile and the `iam-lab-readonly` profile from the earlier lab. Prepare a `sample.json` file containing `{"eventId":"booking-demo-001"}`. Replace `LAB_BUCKET`, use the bucket's existing Region and verify that `lab-admin` is the sandbox administrator before writing.

## Steps

Use the administrator profile to add both fixtures. Record what the role can read before changing the policy.

```bash
aws sts get-caller-identity --profile lab-admin
aws s3api put-object --bucket LAB_BUCKET --key bookings/sample.json --body sample.json --profile lab-admin
aws s3api put-object --bucket LAB_BUCKET --key restricted/sample.json --body sample.json --profile lab-admin
aws s3api head-object --bucket LAB_BUCKET --key restricted/sample.json --profile iam-lab-readonly
```

In IAM, open `S3ReadOnlyRole` and edit the `ReadLabBucketOnly` inline policy with the JSON below. Replace the bucket name in both ARNs.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::LAB_BUCKET",
      "Condition": { "StringLike": { "s3:prefix": "bookings/*" } }
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::LAB_BUCKET/bookings/*"
    }
  ]
}
```

## Validation

```bash
aws s3api list-objects-v2 --bucket LAB_BUCKET --prefix bookings/ --profile iam-lab-readonly
aws s3api get-object --bucket LAB_BUCKET --key bookings/sample.json ./booking-role-result.json --profile iam-lab-readonly
aws s3api get-object --bucket LAB_BUCKET --key restricted/sample.json ./restricted-role-result.json --profile iam-lab-readonly
```

The first two commands succeed. Reading the restricted object returns `AccessDenied`. Record output with account information redacted and compare it with the earlier checks. Explain the prefix restriction in your architecture decision log.

## Troubleshooting

Verify the actual role with `sts get-caller-identity`. If booking reads return `AccessDenied`, check that the ARN includes `/bookings/*`, the object key has the correct casing and the listing prefix is `bookings/`. Wait for IAM changes to propagate and retry.

## Cleanup

Delete the two local downloads when finished. Keep the role, updated policy and both fixtures for the STS lab. If you stop here, remove the fixtures as an administrator, then follow the IAM Fundamentals cleanup order. The original lab still owns those resources.

## Capstone Integration

The prefix policy provides a pattern for scoping producers and workers by data zone and data classification.
