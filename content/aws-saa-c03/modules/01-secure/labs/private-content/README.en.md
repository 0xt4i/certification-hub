---
title: Distribute private S3 content
description: Serve static content with CloudFront while keeping the S3 bucket private.
---

## Scenario

A global site needs fast image delivery while restricting access to the origin bucket to CloudFront.

## Implementation

1. Block public access on the S3 bucket.
2. Create a CloudFront distribution with the S3 origin.
3. Configure Origin Access Control and scope the bucket policy to the distribution.
4. Describe the cache behavior and how to invalidate cached objects.

## Validation

Upload a sample file to the new bucket. Replace the URLs below with the CloudFront URL and S3 REST URL for the same object. Run the checks without credentials and save the HTTP responses.

```bash
curl -I https://CLOUDFRONT_DOMAIN/lab.svg
curl -I https://LAB_BUCKET.s3.REGION.amazonaws.com/lab.svg
```

After the distribution deploys, CloudFront should return `200` and direct S3 access should be denied.

## Troubleshooting

If both requests fail, check the object key, distribution status, OAC, and the distribution ARN in the bucket policy. Use an S3 REST origin with OAC.

## Cleanup

After collecting evidence, disable and delete the lab distribution. Empty and delete its dedicated bucket. Record the time in your journal.
