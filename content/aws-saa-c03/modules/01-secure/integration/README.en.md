---
title: "Secure Enterprise Cloud Foundation"
description: "Integrate short-lived IAM sessions, private networking, and prefix-scoped S3 reads."
---

## Scope

Combine the [STS session](../labs/iam-sts-session/README.en.md) with the [private network](../labs/secure-vpc/README.en.md). With two sandboxes, the [cross-account lab](../labs/iam-cross-account-s3/README.en.md) adds a data account.

## Implementation

1. Record the VPC, application subnet, data subnet, demo bucket, two prefixes and IAM role. Record the account and Region for each resource.
2. Sign in to the sandbox and call `aws sts get-caller-identity` with both the source and role profiles. Record redacted ARNs and the session expiration.
3. Repeat the booking and restricted reads from the STS lab. Record Allow or Deny and the tested key.
4. In the VPC console, check both associations and export the route tables. Compare the routes with the network diagram.

## Validation

- [ ] The role session reads the booking fixture and is denied under the restricted prefix.
- [ ] Neither subnet assigns public IPv4 addresses or has an internet default route.
- [ ] The inventory distinguishes operator identities from workload permissions.

## Troubleshooting

If the IAM and VPC findings differ from the diagram, check the account and Region for each profile. For an unexpected denial, inspect trust, resource ARNs, and prefix conditions.

## Cleanup

Keep evidence for the next integration. Clean up the bucket and identities using their owning lab, then remove route tables, subnets, and the VPC in dependency order.
