---
title: "Bound temporary S3 storage with a lifecycle rule"
description: "Apply lifecycle to the scratch prefix and verify that reporting data is outside the rule."
---

## Prerequisites

Create a dedicated lab bucket with Block Public Access and synthetic data. Upload an object to `scratch/sample.json` and another to `retained/report.json`. Use a new lab bucket because applying lifecycle replaces the bucket's existing configuration.

## Implementation

Save the following as `lifecycle.json`.

```json
{
  "Rules": [
    {
      "ID": "expire-lab-scratch",
      "Status": "Enabled",
      "Filter": { "Prefix": "scratch/" },
      "Expiration": { "Days": 7 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 3 }
    }
  ]
}
```

Replace `LAB_BUCKET` with your lab bucket and verify your caller identity.

```bash
aws sts get-caller-identity --profile saa-sandbox
aws s3api put-bucket-lifecycle-configuration --bucket LAB_BUCKET \
  --lifecycle-configuration file://lifecycle.json --profile saa-sandbox
aws s3api get-bucket-lifecycle-configuration --bucket LAB_BUCKET --profile saa-sandbox
```

## Validation

Check that the filter is `scratch/`, expiration is seven days, and incomplete multipart uploads are aborted after three days. Compare both keys with the filter and record the expected behavior. S3 schedules lifecycle actions, so this step verifies configuration and scope.

## Troubleshooting

If the rule is missing, check the Region, bucket and sandbox identity. For a syntax error, inspect the field names and the `Rules` structure.

## Cleanup

Remove the configuration with `aws s3api delete-bucket-lifecycle --bucket LAB_BUCKET --profile saa-sandbox`. Empty and delete the lab bucket. If continuing, save the JSON and redacted evidence first.

[AWS lifecycle filters](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-filters.html)
