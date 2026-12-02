---
title: "IAM Lab: Users, Groups, Policies, and Roles"
domain: Secure architectures
duration: 40 min
objective: "Use an IAM group to list S3 buckets, then assume a role to read objects in one private bucket."
scenario: "A developer needs to discover S3 buckets during daily work and read files from a single bucket when required."
costNote: "One SSE-S3 bucket and a small test file for about 40 minutes. Check storage and request charges before starting."
---

## Overview

Set up a sandbox developer who can list bucket names and assume a temporary read-only role for one private bucket. Record which identity passes each S3 check.

## Architecture

| Component | Purpose in the lab |
| --- | --- |
| `developer-user` | Individual identity |
| `developers` | Shares bucket listing permissions among its members |
| `DevelopersListS3Buckets` | Allows listing bucket names in the account |
| `S3ReadOnlyRole` | Provides a temporary session to list and read objects in one private bucket |

## 2. Prepare the sandbox

Use an AWS sandbox account and sign in with an administrator identity for setup. On your computer, check that AWS CLI v2.32.0 or later is installed with `aws --version`. In the S3 console, create a general-purpose bucket in `us-east-1` with a globally unique name. Keep **Block Public Access** enabled and select **SSE-S3** encryption. Upload a small, non-sensitive text file with the object key `readme.txt`.

| Placeholder | Replace with |
| --- | --- |
| `ACCOUNT_ID` | The 12-digit sandbox account ID |
| `LAB_BUCKET` | Your actual bucket name |

## 3. Create the user, group, and listing policy

In IAM, open **Users → Create user**. Create `developer-user` with console sign-in, under the default path. Skip S3 access and access keys in the wizard. Under **User groups**, create `developers` and add the user. Then go to **Policies → Create policy → JSON**, paste the policy below and save it as `DevelopersListS3Buckets`. Attach it to `developers`. Attach the AWS managed policy `SignInLocalDevelopmentAccess` to `developer-user` so the user can authenticate with `aws login` and receive temporary CLI credentials.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListBucketNamesInAccount",
      "Effect": "Allow",
      "Action": "s3:ListAllMyBuckets",
      "Resource": "*"
    }
  ]
}
```

`ListAllMyBuckets` is an account-level action, so it uses `Resource: "*"`. `s3:ListBucket` lists objects inside a specific bucket. Reading a file requires `s3:GetObject`.

## 4. Create the read-only role

### Trust policy

In **IAM → Roles → Create role**, select **Custom trust policy**. Replace `ACCOUNT_ID`, paste the JSON below and create `S3ReadOnlyRole` without selecting a permissions policy yet. If your user has a custom path, copy its exact ARN from IAM.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "TrustDeveloperUser",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::ACCOUNT_ID:user/developer-user"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### Role permissions

Open the role’s **Permissions → Add permissions → Create inline policy**. Replace `LAB_BUCKET` in both statements and save as `ReadLabBucketOnly`. The bucket ARN grants listing. The ARN ending in `/*` grants reads on objects in that bucket.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListObjectsInLabBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::LAB_BUCKET"
    },
    {
      "Sid": "ReadObjectsInLabBucket",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::LAB_BUCKET/*"
    }
  ]
}
```

### Caller permissions

On `developer-user`, create an inline policy named `AssumeLabReadOnlyRole` using the role’s exact ARN. This exercise shows the caller-side permission explicitly. In the same account, a trust policy that names the IAM user directly can grant access by itself. For cross-account access, the caller also needs an identity-based grant.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AssumeLabReadOnlyRole",
      "Effect": "Allow",
      "Action": "sts:AssumeRole",
      "Resource": "arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole"
    }
  ]
}
```

## 5. Verify both identities

### IAM user

Run the commands in a local terminal. In the browser opened by `aws login`, choose the sandbox account and sign in as `developer-user`. Confirm the caller ARN ends in `user/developer-user` before running any S3 command.

```bash
aws login --profile iam-lab-user --region us-east-1
aws sts get-caller-identity --profile iam-lab-user
```

```bash
aws s3api list-buckets --query 'Buckets[].Name' --profile iam-lab-user
aws s3api list-objects-v2 --bucket LAB_BUCKET --profile iam-lab-user
aws s3api get-object --bucket LAB_BUCKET --key readme.txt ./iam-lab-user-readme.txt --profile iam-lab-user
```

Listing bucket names succeeds. Listing objects and downloading `readme.txt` return `AccessDenied`.

### Temporary role session

Append this section to the AWS CLI `config` file. Use `~/.aws/config` on Linux or macOS, or `%USERPROFILE%\.aws\config` on Windows. Leave the existing `iam-lab-user` profile in place. The CLI uses it to call STS and manages the resulting role session.

```ini
[profile iam-lab-readonly]
role_arn = arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole
source_profile = iam-lab-user
role_session_name = saa-iam-lab
region = us-east-1
```

Run the commands below. Check that the first command returns an ARN containing `assumed-role/S3ReadOnlyRole/saa-iam-lab`. Use a new local filename for the download.

```bash
aws sts get-caller-identity --profile iam-lab-readonly
```

```bash
aws s3api list-objects-v2 --bucket LAB_BUCKET --profile iam-lab-readonly
aws s3api get-object --bucket LAB_BUCKET --key readme.txt ./iam-lab-readme.txt --profile iam-lab-readonly
aws s3api list-buckets --profile iam-lab-readonly
aws s3api put-object --bucket LAB_BUCKET --key iam-lab-write-probe.txt --body ./iam-lab-readme.txt --profile iam-lab-readonly
```

| Test | `iam-lab-user` | `iam-lab-readonly` |
| --- | --- | --- |
| List bucket names | Allowed | Denied |
| List objects in `LAB_BUCKET` | Denied | Allowed |
| Download `readme.txt` | Denied | Allowed |
| Upload a test file | Denied | Denied |

## Troubleshooting

A role session uses the role’s permissions. It does not inherit the user’s group permissions. If a read fails right after setup, wait for IAM changes to propagate and retry. If it still fails, verify the caller ARN, bucket and object names, resource ARNs and any applicable explicit deny.

## 6. Clean up

If you continue the series, keep the developer user, group, role, lab bucket and local profiles. Clean up after the labs that reuse them. For a standalone run, follow the steps below.

1. Run `aws logout --profile iam-lab-user` and remove the two lab profile sections from your local AWS CLI config.

2. From the administrator session, remove the lab user from the group and detach `DevelopersListS3Buckets` from the group. Delete the lab user, group, role and customer-managed policy.

3. Empty and delete the lab bucket, including the probe object if the write test unexpectedly succeeded. Remove any local download you no longer need.

## Capstone Integration

Keep logical IDs for the IAM user, role and bucket in your inventory. The Least Privilege lab restricts the role policy, and the STS lab verifies the resulting access.

## Further reading

- [AWS CLI login with console credentials](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sign-in.html)
- [Using an IAM role in AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-role.html)
- [IAM best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
