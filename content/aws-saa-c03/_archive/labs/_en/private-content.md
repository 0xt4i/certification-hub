---
domain: "Secure architectures"
title: "Distribute private S3 content"
objective: "Serve static content with CloudFront while keeping the S3 bucket private."
duration: "30 min"
scenario: "A global site needs fast image delivery while restricting access to the origin bucket to CloudFront."
steps:
  - "Block public access on the S3 bucket."
  - "Create a CloudFront distribution with the S3 origin."
  - "Configure Origin Access Control and scope the bucket policy to the distribution."
  - "Describe the cache behavior and how to invalidate cached objects."
---
