---
domain: "Secure architectures"
title: "Read S3 across accounts with an IAM role"
objective: "Verify cross-account access through a session of the destination role."
duration: "35 min"
costNote: "The two-account sandbox uses one small SSE-S3 bucket and a few requests over about 35 minutes. You can submit simulated evidence for a design exercise."
---

## Overview

Application account A produces bookings. Data account B owns a private bucket where team A reads a fixture by assuming a role in B. With one sandbox, draw both accounts and prepare an Allow/Deny matrix. Label the evidence as simulated.

## Architecture

`A: developer-user → STS AssumeRole → B: BookingReadFromSource → B: bookings/sample.json`. Reuse the previous user and session verification process. The bucket and role in B belong to this lab. The sandbox B administrator manages resource policies and ownership in B.

## Prerequisites

Use two sandboxes in the same AWS partition and an authorized administrator in each. Complete the STS lab first. Prepare `ACCOUNT_A`, `ACCOUNT_B`, `BOOKING_BUCKET_B` and the bucket Region. Verify the caller for each administrator profile before changing IAM or data.

## Steps

1. In B, create a general-purpose S3 bucket with Block Public Access and SSE-S3, then upload a synthetic JSON file as `bookings/sample.json`. Keep the bucket private with the default policy. The role and bucket are in the same account.
2. In B, create the `BookingReadFromSource` role with the custom trust policy below. Replace `ACCOUNT_A` and use the exact user ARN if it has a custom path.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::ACCOUNT_A:user/developer-user" },
    "Action": "sts:AssumeRole"
  }]
}
```

3. Attach an inline permissions policy to the role in B. Replace the bucket name in B.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::BOOKING_BUCKET_B/bookings/*"
  }]
}
```

4. In A, attach a separate `AssumeBookingReaderInB` inline policy to the existing user. Keep the previous policy that lets the user assume the role in A.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "sts:AssumeRole",
    "Resource": "arn:aws:iam::ACCOUNT_B:role/BookingReadFromSource"
  }]
}
```

5. Add the role profile for B to the AWS CLI configuration, replacing the account ID and Region. Keep the signed-in source profile from the previous lab.

```ini
[profile booking-reader-b]
role_arn = arn:aws:iam::ACCOUNT_B:role/BookingReadFromSource
source_profile = iam-lab-user
role_session_name = booking-cross-account
region = us-east-1
```

## Validation

```bash
aws sts get-caller-identity --profile booking-reader-b
aws s3api get-object --bucket BOOKING_BUCKET_B --key bookings/sample.json ./booking-from-b.json --profile booking-reader-b
aws s3api get-object --bucket BOOKING_BUCKET_B --key bookings/sample.json ./booking-direct-a.json --profile iam-lab-user
```

The role profile reports account B and downloads the file. A request directly from the user in A is denied. Record both results and explain why the trust policy in B and permission to call STS in A are required. For a design exercise, record the expected outcomes and describe both requirements.

## Troubleshooting

If AssumeRole fails, verify the permission in A, the trusted principal in B and the partition. If you have a role session in B but reading fails, check the object key, Region, resource ARN and applicable guardrails. [AWS cross-account IAM tutorial](https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html)

## Cleanup

Delete the local B profile and downloaded file. As the administrator in A, remove `AssumeBookingReaderInB` from the user. As the administrator in B, delete the role, then empty and delete **the lab's bucket in B**. Keep the earlier role and bucket in A while other labs depend on them.

## Capstone Integration

This branch demonstrates an application team reading a dataset through a role in the data account. With one sandbox, use same-account results from the STS lab and document the multi-account branch as a design.
