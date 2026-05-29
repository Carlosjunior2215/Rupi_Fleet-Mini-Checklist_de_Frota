#!/bin/bash
awslocal s3 mb s3://rupi-fleet-photos --region us-east-1
awslocal s3api put-bucket-cors --bucket rupi-fleet-photos --cors-configuration '{
  "CORSRules": [{
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }]
}'
echo "S3 bucket rupi-fleet-photos created."
