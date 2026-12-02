---
title: 'IAM Fundamentals (Users, Groups, Roles, Policies)'
durationMinutes: 45
objective: |-
  IAM users represent individual identities
  IAM groups simplify permissions management
  IAM roles provide temporary credentials
  IAM policies define permissions using JSON
  Principal, Action, Resource, Effect, Condition
relatedLabIds:
  - iam-users-groups-roles
  - private-content
order: 10
---

## The Day Everything Was Root

Imagine your first week at Trailbase, a small startup that runs a hiking app on AWS. The whole company signs in with the same credentials: the root account email and password, taped to a note in the team chat. It works fine, right up until an intern named Theo, trying to clean up a test environment, deletes the production photo bucket. Nobody knows it was Theo. The audit log just says “root did it,” because as far as AWS is concerned, everyone at Trailbase is the same all-powerful person.

That failure is exactly what AWS Identity and Access Management (IAM) exists to prevent. IAM answers two questions for every single request that touches your AWS account: **authentication** (who is making this request?) and **authorization** (are they allowed to do this?). Everything in this lesson, users, groups, roles, and policies, is a tool for answering those two questions precisely instead of handing everyone the master key.

One more thing before we rebuild Trailbase properly: IAM is a **global service**. There is no “IAM in eu-west-1.” An identity you create exists across every region at once, which is why the exam loves asking about it in scenarios that span regions.

> Key takeaway
>
> **The One Principle That Rules Them All**
>
> IAM is built around **least privilege**: every identity should hold exactly the permissions its job requires, and nothing more. Theo should have been able to delete test buckets and nothing else. When you are unsure of an exam answer, the choice that grants the narrowest permissions is usually the right one.

> **On the exam**
>
> Design Secure Architectures accounts for 30% of the scored SAA-C03 exam. IAM shows up across domains, so practice choosing roles versus users and predicting policy evaluation. [AWS exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html)

---

## The Cast of Identities

Here is the whole IAM system on one map. Keep it in view as we meet each piece: identities on the left (users, groups, roles), policies in the middle defining what is allowed, and AWS resources on the right receiving the requests.

![IAM Architecture Overview](../../_assets/iam/iam-architecture.png "Figure 1: IAM components. Users and roles can make requests, groups organize users, and policies determine which requests reach your resources.")

---

## IAM Users: A Key for Every Human

The first fix at Trailbase is obvious once you name the problem: five people were sharing one identity, so actions could never be traced to a person and permissions could never be tailored to a job. An **IAM user** is a permanent identity for one human (or, in rare legacy cases, one application). Dana, the founder, creates a user for each teammate, locks the root credentials in a password manager, and from that day on the audit log says `theo` instead of `root`.

> Concept
>
> **IAM Users**
>
> An **IAM user** represents a single person or application with a permanent identity in your account.
>
> A user can hold two kinds of credentials. A **console password** signs them into the AWS web console. **Access keys** (an Access Key ID plus a Secret Access Key) authenticate programmatic calls from the CLI, SDKs, and APIs. Each user can have at most **2 access keys**, which exists so you can rotate: create the new key, switch your tooling over, then delete the old one.
>
> Three facts matter constantly on the exam: a new user starts with **zero permissions** unless a policy grants access, a user can belong to up to **10 groups**, and a user ARN without a path has the form `arn:aws:iam::account-id:user/username`.

The root account does not disappear. Dana protects it with MFA and reserves it for the account-level tasks that require it. For workforce access today, AWS recommends federation and temporary credentials, for example through IAM Identity Center. [IAM best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)

```check-yourself
{
  "prompt": "How many access keys can a single IAM user hold at once?",
  "options": ["1", "2", "3", "Unlimited"],
  "answer": "B",
  "explanation": "An IAM user can hold two access keys at once. That allows the old and new keys to overlap during rotation."
}
```

---

## IAM Groups: Permissions at Team Scale

Within a month Trailbase hires four more developers. Dana could attach the same policies to each new user by hand, but hand-copied permissions drift: one developer ends up with an extra permission from an old experiment, another is missing one and files a ticket. An **IAM group** solves this by being a container for users. Attach the policy to the group once, and every member inherits it. New hire? Add them to `Developers` and they are productive in one step. Someone moves to the data team? Move their membership, and their permissions follow.

> Concept
>
> **IAM Groups**
>
> An **IAM group** is a collection of IAM users that exists purely to manage permissions in one place.
>
> Groups have strict boundaries worth memorizing. They contain **users only**, never other groups, so no nesting hierarchies. They have **no credentials** of their own. And a group is **not a principal**, meaning a policy cannot name a group as the party being granted access to a resource. A user can sit in up to 10 groups, and all of those groups' policies apply when AWS evaluates the user's request.

```check-yourself
{
  "prompt": "Which statement about IAM groups is TRUE?",
  "options": [
    "Groups can contain other groups",
    "Groups can be referenced as principals in resource policies",
    "A user can belong to a maximum of 10 groups",
    "Groups have their own sign-in credentials"
  ],
  "answer": "C",
  "explanation": "An IAM user can belong to up to 10 groups. Groups contain users, have no credentials, and cannot be principals in resource policies."
}
```

---

## IAM Roles: Identities You Borrow, Not Own

Two new problems appear at Trailbase that users and groups cannot solve cleanly.

First, the app servers on EC2 need to upload hiker photos to S3. The tempting shortcut is to create a user, generate access keys, and paste them into the server's config file. Now a permanent secret lives on every instance, it never expires, and one leaked AMI or committed config file hands an attacker the keys for good.

Second, Priya, an external auditor with her own AWS account, needs read access to Trailbase's logs for two weeks. Creating a permanent user for a temporary outsider is exactly the kind of standing access that least privilege forbids.

An **IAM role** answers both. A role is an identity with permissions, just like a user, but nobody owns it and it has **no permanent credentials**. Instead, a trusted party **assumes** the role and receives **temporary security credentials** from AWS STS (Security Token Service). The EC2 instances assume a role and get short-lived credentials that AWS rotates automatically. Priya assumes an auditor role from her own account. Removing her from the trust policy blocks new sessions. Trailbase can [revoke already-issued role sessions](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_revoke-sessions.html) when access needs to end before expiration.

Every role is defined by two documents, and the exam tests whether you can keep them apart:

1. The **trust policy** answers who may assume this role.
2. The **permissions policy** answers what the role can do once assumed.

**Trust Policy: Who May Wear the Hat**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ec2.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Read it as a sentence: the EC2 service is allowed to assume this role. For Priya's cross-account case, the role trusts an AWS principal from the auditor's account, and that principal needs permission to call `sts:AssumeRole` on the role.

**Where Roles Show Up**

| Use Case | Description | Trailbase Example |
| --- | --- | --- |
| EC2 instance role | Lets instances call AWS services without stored keys | App servers uploading photos to S3 |
| Cross-account access | Lets identities from another account work in yours | Priya the auditor reading logs |
| Federation | Lets an external identity provider grant AWS access | Corporate AD users signing in via SAML |
| Service-linked role | Predefined role a service uses to act on your behalf | Auto Scaling launching EC2 instances |

> Worth remembering
>
> **Why Roles Beat Access Keys**
>
> The workload keeps no long-term key, credentials rotate automatically, and changing permissions means editing the role policy. When an exam question involves a workload calling another AWS service, look for the IAM role designed for that workload.

```check-yourself
{
  "prompt": "An application running on EC2 needs to write to S3. What is the BEST approach?",
  "options": [
    "Create an IAM user and embed its access keys in the application",
    "Create an IAM role and attach it to the EC2 instance",
    "Use the root account credentials",
    "Share one set of access keys through environment variables"
  ],
  "answer": "B",
  "explanation": "Attach a role to the instance (via an instance profile). The application picks up temporary, auto-rotating credentials from the instance metadata, and no long-lived secret ever touches the box."
}
```

---

## IAM Policies: The Language of Permission

A **policy** is a JSON document that states which **actions** are allowed or denied on which **resources**, optionally under which **conditions**. Dana attaches this identity-based policy to the `Developers` group so its members can work with the production photo bucket from the office network.

**Trailbase Photo Bucket Policy**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowPhotoBucketAccess",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::trailbase-photos",
        "arn:aws:s3:::trailbase-photos/*"
      ],
      "Condition": {
        "IpAddress": {
          "aws:SourceIp": "192.168.1.0/24"
        }
      }
    }
  ]
}
```

> **Example network**
>
> For calls over the public endpoint, replace the private CIDR above with the office's public egress CIDR. For calls through an S3 VPC endpoint, use a context key such as `aws:SourceVpce` to match that endpoint. [AWS condition keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html#condition-keys-sourceip)

Walk through it once slowly. `Version` selects the policy language. Use `2012-10-17` in new policies. `Effect` is either `Allow` or `Deny`. `Action` lists the API operations in `service:Operation` form. `Resource` pins those actions to specific ARNs: the bucket itself and the objects inside it (`/*`) are different resources, a classic exam trap. `Condition` narrows when the statement applies at all.

**Policy Elements**

| Element | Required | What It Does |
| --- | --- | --- |
| Version | Recommended | Selects the policy language version, currently `2012-10-17` |
| Statement | Yes | Holds one or more permission statements |
| Sid | No for identity-based IAM policies | Human-readable label for the statement |
| Effect | Yes | Allow or Deny |
| Principal | In resource policies such as role trust policies | Who the statement applies to |
| Action | Yes, or `NotAction` | Operations, like `s3:GetObject` |
| Resource | Depends on policy type | ARNs the actions apply to; a role trust policy already applies to its attached role |
| Condition | No | Extra requirements, like source IP or MFA |

Policies come in several flavors, and knowing which attaches where is easy exam money:

**The Five Policy Types**

| Type | Attaches To | Job |
| --- | --- | --- |
| Identity-based | Users, groups, roles | Defines what an identity may do |
| Resource-based | The resource itself (S3 bucket, SQS queue) | Defines who may access this resource, using a Principal element |
| Permissions boundary | Users and roles | Caps the permissions identity-based policies can grant |
| Service control policy (SCP) | AWS Organizations root, OUs, or accounts | Sets permission limits for principals in applicable member accounts |
| Session policy | A single assumed-role session | Further trims permissions for just that session |

One more distinction the exam leans on: **managed policies** are standalone objects you can attach to many identities, while **inline policies** are embedded in a single identity and die with it. Prefer managed policies for reuse. Save inline ones for a strict one-to-one relationship you never want reused.

**Managed vs Inline Policies**

| Aspect | Managed | Inline |
| --- | --- | --- |
| Reusability | Attach to many identities | Locked to one identity |
| Maintenance | Update once, applies everywhere | Edit each copy separately |
| Versioning | Up to 5 versions with rollback for customer managed policies | None |
| Lifecycle | Exists independently | Deleted with its identity |
| AWS-provided options | Yes, AWS managed policies | No |

---

## When Policies Collide

Mara, Trailbase's data engineer, sits in two groups. `Developers` grants `s3:GetObject` on the photo bucket's objects. A newer `DataGovernance` policy explicitly denies `s3:*` on those same objects while a privacy review is running. Mara requests a photo. What happens?

She is denied, and she would be denied even if ten other policies allowed her. Start with these rules when evaluating a request:

1. Everything starts as an **implicit deny**. A request needs an applicable grant.
2. In many same-account cases, an applicable **Allow** can come from an identity policy or a resource policy. Check applicable permission limits separately.
3. An applicable **explicit Deny** overrides every Allow.

![IAM Policy Evaluation Logic](../../_assets/iam/iam-policy-evaluation-logic.png "Figure 2: The evaluation ladder. Start with an implicit deny, look for a valid allow path, and give any applicable explicit deny precedence.")

The third box in Figure 2 represents the resource-policy check where it applies. In many same-account cases, an identity policy alone can grant access. Cross-account access typically needs permission on both sides. [AWS policy evaluation logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)

In AWS Organizations, SCPs limit what affected principals in member accounts can do, including administrators. When such a limit applies, the request must fit within it. Figure 3 shows the main decision steps and examples of policies AWS can gather:

![IAM Policy Evaluation Flow](../../_assets/iam/iam-policy-evaluation.png "Figure 3: Evaluation flow for a request, including organization-level SCPs. Other applicable limits, such as session policies and resource control policies, also affect effective permissions.")

> Watch out
>
> **Evaluation Rules Worth Tattooing**
>
> Explicit Deny always wins when it applies. Implicit deny is the silent default. Some grants combine, and guardrails such as SCPs can narrow effective access. Check which policy types and accounts the question names.

```check-yourself
{
  "prompt": "A user has one policy that allows s3:GetObject on a bucket and another policy that explicitly denies all S3 actions on it. What happens when they request an object?",
  "options": [
    "Access is granted because an Allow exists",
    "Access is denied because explicit Deny overrides any Allow",
    "The newer policy wins",
    "AWS asks the user to choose a policy"
  ],
  "answer": "B",
  "explanation": "When the explicit Deny applies to the requested object, AWS denies the request regardless of policy age or the presence of an Allow."
}
```

---

## Trailbase, Rebuilt

Six weeks after the Theo incident, every human signs in with an individual identity and MFA. The `Developers` group carries the day-to-day policies, so onboarding is one action. The EC2 fleet assumes an instance role for S3 uploads, and no server has ever seen a permanent key. Priya audits through a cross-account role with temporary credentials. Root credentials live in a vault and have been used exactly once, to enable MFA on them.

Theo still works there. His user can delete anything he likes, as long as it is in the sandbox account.

> **On the exam**
>
> Exam questions are miniature Trailbase stories: some identity needs some access under some constraint. Identify who or what requests access, which policy grants it, and which guardrails still apply. Then choose the narrowest policy that satisfies the requirement.

**Scenario Pattern Matching**

| Exam Scenario | Answer | Why |
| --- | --- | --- |
| App on EC2 needs DynamoDB access | IAM role attached through an instance profile | Temporary credentials with no long-term key on the instance |
| Admin rights needed only during incidents | A role the user assumes when needed | Separation of duties and a clean audit trail |
| Contractors need six weeks of access | Federation or a cross-account role | Temporary permissions for temporary access |
| Block bucket deletion in member accounts | SCP denying `s3:DeleteBucket` at the appropriate organization level | The guardrail applies even to administrators in affected member accounts |
| External app calls AWS APIs from a data center | Temporary credentials, for example via IAM Roles Anywhere when the workload can use X.509 certificates | The workload can use an IAM role from outside AWS |

---

## Common Pitfalls

> Common pitfall
>
> **Living as Root**
>
> Using root for daily work is the original Trailbase sin. Shared root credentials remove individual attribution. Enable MFA and reserve root for the few account-level tasks that genuinely require it.

> Common pitfall
>
> **Access Keys in Code**
>
> Hardcoded keys end up in version control, never expire, and are painful to rotate. Use temporary credentials for workloads whenever possible. For a use case that requires long-term keys, store the keys securely outside source code and update them as needed.

> Common pitfall
>
> **The Convenient Asterisk**
>
> Broad wildcards in `Action` and `Resource` increase what a leaked credential can do. Name the actions, pin the ARNs where the service supports resource-level permissions, and add conditions that restrict the request.

---

## Quick Reference

**IAM ARN Formats**

```text
arn:aws:iam::account-id:user/user-name
arn:aws:iam::account-id:group/group-name
arn:aws:iam::account-id:role/role-name
arn:aws:iam::account-id:policy/policy-name
```

**Actions You Will See in Answers**

| Action | Meaning |
| --- | --- |
| `iam:CreateUser` | Create an IAM user |
| `iam:AttachUserPolicy` | Attach a managed policy to a user |
| `iam:CreateRole` | Create a role |
| `sts:AssumeRole` | Obtain temporary credentials for a role |
| `iam:PassRole` | Allow a principal to pass a role to an AWS service when configuring a resource |

**IAM Limits That Appear on the Exam**

| Resource | Default Limit |
| --- | --- |
| Users per account | 5,000 |
| Groups per account | 300 |
| Roles per account | 1,000 |
| Customer managed policies | 1,500 |
| Groups per user | 10 |
| Access keys per user | 2 |

[AWS IAM and STS quotas](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_iam-quotas.html)

---

## Related Services

- [**AWS STS**](https://docs.aws.amazon.com/STS/latest/APIReference/welcome.html) · Security. Issues the temporary credentials behind assumed roles.
- [**AWS Organizations**](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html) · Management. Manages multiple accounts and applies permission guardrails such as SCPs.
- [**IAM Identity Center**](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html) · Security. Centralizes workforce sign-in across many accounts, formerly AWS SSO.
- [**AWS CloudTrail**](https://docs.aws.amazon.com/IAM/latest/UserGuide/cloudtrail-integration.html) · Management. Records IAM and STS API activity so you can trace who performed an action.
- [**IAM Access Analyzer**](https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html) · Security. Finds unintended access and validates policies before deployment.

---

## Further Reading

- [Hands-on IAM lab in English and Vietnamese](../../../modules/01-secure/labs/iam-users-groups-roles/README.md)
- [AWS IAM User Guide](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)
- [IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [Policy Evaluation Logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)
- [IAM JSON Policy Reference](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies.html)
- [vntechies · AWS SAA-C03 security services](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)

[Lesson reference: Preporato](https://preporato.com/study-guide/solutions-architect-associate/module-1/topic-1-1/1-1-1)
