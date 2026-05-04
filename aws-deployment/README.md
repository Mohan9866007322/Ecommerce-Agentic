# AWS Deployment Guide

Complete guide for deploying the e-commerce application on AWS.

## 📋 Prerequisites

Before you start, ensure you have:

- ✅ AWS Account with appropriate permissions
- ✅ AWS CLI installed and configured
- ✅ Terraform >= 1.0.0
- ✅ Docker Desktop installed
- ✅ Git
- ✅ Required AWS credentials

## 🏗️ Architecture

The application is deployed across multiple AWS services:

```
┌─ Route53 (DNS) ─┐
│                 │
└──────┬──────────┘
       │
       ▼
┌─────────────────────┐
│  CloudFront (CDN)   │◄──── S3 Bucket (Static Assets)
│  Edge Locations     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  ALB (Load Balancer)│
│  Public Subnets     │
└──────────┬──────────┘
           │
     ┌─────┴──────┐
     │            │
     ▼            ▼
┌─────────┐  ┌─────────┐
│Frontend │  │ Backend │
│ Fargate │  │ Fargate │
└─────────┘  └────┬────┘
                  │
                  ▼
         ┌──────────────────┐
         │  DocumentDB      │
         │  (Managed MongoDB)
         └──────────────────┘

+──────────────────────────────────────┐
│      Monitoring & Logging            │
│  CloudWatch | VPC Flow Logs | X-Ray  │
└──────────────────────────────────────┘
```

## 🚀 Deployment Steps

### Step 1: Prepare AWS Account

#### 1.1 Create IAM User (if not using root)
```bash
aws iam create-user --user-name terraform-user
aws iam attach-user-policy --user-name terraform-user \
  --policy-arn arn:aws:iam::aws:policy/AdministratorAccess
aws iam create-access-key --user-name terraform-user
```

#### 1.2 Configure AWS CLI
```bash
aws configure
# Enter Access Key ID
# Enter Secret Access Key
# Enter Region: us-east-1
# Enter Output Format: json
```

#### 1.3 Create S3 Bucket for Terraform State (optional)
```bash
aws s3 mb s3://my-terraform-state-bucket-unique-name
aws s3api put-bucket-versioning \
  --bucket my-terraform-state-bucket-unique-name \
  --versioning-configuration Status=Enabled
```

### Step 2: Prepare Environment

```bash
# Navigate to terraform directory
cd aws-deployment/terraform

# Copy example variables file
cp terraform.tfvars.example terraform.tfvars

# Edit with your values
nano terraform.tfvars
```

**Example terraform.tfvars:**
```hcl
aws_region      = "us-east-1"
environment     = "production"
app_name        = "ecommerce"
instance_type   = "t3.medium"
desired_capacity = 2
min_capacity    = 1
max_capacity    = 4

# For sensitive variables, use environment variables instead:
# TF_VAR_mongodb_password
# TF_VAR_jwt_secret
# TF_VAR_stripe_key
```

### Step 3: Set Sensitive Variables

```bash
# Option 1: Environment Variables
export TF_VAR_mongodb_password="your_secure_password"
export TF_VAR_jwt_secret="your_jwt_secret_key"
export TF_VAR_stripe_key="your_stripe_secret_key"

# Option 2: Terraform Variables File (less secure)
# Add to terraform.tfvars
# mongodb_password = "your_secure_password"
# jwt_secret       = "your_jwt_secret_key"
# stripe_key       = "your_stripe_secret_key"
```

### Step 4: Initialize Terraform

```bash
terraform init
```

If using remote state:
```bash
terraform init \
  -backend-config="bucket=my-terraform-state-bucket-unique-name" \
  -backend-config="key=ecommerce/terraform.tfstate" \
  -backend-config="region=us-east-1" \
  -backend-config="encrypt=true"
```

### Step 5: Validate Configuration

```bash
terraform validate
terraform fmt -check
```

### Step 6: Plan Deployment

```bash
terraform plan -out=tfplan
```

Review the planned changes carefully!

### Step 7: Apply Configuration

```bash
terraform apply tfplan
```

This will create:
- VPC with public and private subnets
- Internet Gateway and Route Tables
- Security Groups
- ALB (Application Load Balancer)
- ECS Cluster
- Fargate Tasks (Frontend & Backend)
- CloudFront Distribution
- S3 Bucket for uploads
- Secrets Manager for credentials

### Step 8: Build and Push Docker Images

```bash
# Navigate back to root
cd ../../

# Set AWS account ID
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=us-east-1
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"

# Create ECR repositories
aws ecr create-repository \
  --repository-name ecommerce-backend \
  --region $REGION

aws ecr create-repository \
  --repository-name ecommerce-frontend \
  --region $REGION

# Login to ECR
aws ecr get-login-password --region $REGION | \
  docker login --username AWS --password-stdin $ECR_REGISTRY

# Build and push backend
docker build -f aws-deployment/docker/Dockerfile.backend \
  -t ${ECR_REGISTRY}/ecommerce-backend:latest \
  backend/

docker push ${ECR_REGISTRY}/ecommerce-backend:latest

# Build and push frontend
docker build -f aws-deployment/docker/Dockerfile.frontend \
  -t ${ECR_REGISTRY}/ecommerce-frontend:latest \
  frontend/

docker push ${ECR_REGISTRY}/ecommerce-frontend:latest
```

### Step 9: Get Application URL

```bash
terraform output application_url
# Output: http://ecommerce-alb-1234567890.us-east-1.elb.amazonaws.com
```

Visit the URL in your browser!

## 🛠️ Post-Deployment Configuration

### 1. Update DNS Records

If using a custom domain:
```bash
# Get ALB DNS name
ALB_DNS=$(aws elbv2 describe-load-balancers \
  --names ecommerce-alb \
  --query 'LoadBalancers[0].DNSName' \
  --output text)

# Create Route53 record
aws route53 change-resource-record-sets \
  --hosted-zone-id ZXXXXXXXXXX \
  --change-batch '{
    "Changes": [{
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "ecommerce.example.com",
        "Type": "A",
        "TTL": 300,
        "ResourceRecords": [{"Value": "'$ALB_DNS'"}]
      }
    }]
  }'
```

### 2. Setup SSL/TLS Certificate

```bash
# Request certificate from ACM
aws acm request-certificate \
  --domain-name ecommerce.example.com \
  --validation-method DNS \
  --region us-east-1

# Update ALB listener to use HTTPS
aws elbv2 modify-listener \
  --listener-arn arn:aws:elasticloadbalancing:us-east-1:ACCOUNT_ID:listener/app/ecommerce-alb/1234567890/1234567890 \
  --protocol HTTPS \
  --certificates CertificateArn=arn:aws:acm:us-east-1:ACCOUNT_ID:certificate/certificate-id
```

### 3. Configure CloudWatch Alarms

```bash
# CPU Utilization Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name ecommerce-high-cpu \
  --alarm-description "Alert when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2

# Error Rate Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name ecommerce-high-errors \
  --alarm-description "Alert on high error rate" \
  --metric-name HTTPCode_Target_5XX_Count \
  --namespace AWS/ApplicationELB \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1
```

### 4. Enable Auto-Scaling

Terraform already configured auto-scaling, but you can adjust:

```bash
# Update scaling policy
aws application-autoscaling put-scaling-policy \
  --policy-name ecommerce-cpu-scaling \
  --service-namespace ecs \
  --resource-id service/ecommerce-cluster/ecommerce-service \
  --scalable-dimension ecs:service:DesiredCount \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration file://scaling-policy.json
```

## 📊 Monitoring

### CloudWatch Dashboard

```bash
aws cloudwatch put-dashboard \
  --dashboard-name ecommerce-dashboard \
  --dashboard-body file://dashboard-config.json
```

### View Logs

```bash
# Get recent logs
aws logs tail /ecs/ecommerce --follow

# Get logs from specific time range
aws logs get-log-events \
  --log-group-name /ecs/ecommerce \
  --log-stream-name frontend \
  --start-time $(date -d '1 hour ago' +%s)000
```

### ECS Task Metrics

```bash
# List tasks
aws ecs list-tasks --cluster ecommerce-cluster

# Describe task
aws ecs describe-tasks \
  --cluster ecommerce-cluster \
  --tasks arn:aws:ecs:us-east-1:ACCOUNT_ID:task/ecommerce-cluster/task-id

# View task logs
aws logs get-log-events \
  --log-group-name /ecs/ecommerce \
  --log-stream-name frontend/task-id
```

## 🔄 Scaling & Updates

### Update Application

```bash
# Push new image to ECR
docker build -f aws-deployment/docker/Dockerfile.backend \
  -t ${ECR_REGISTRY}/ecommerce-backend:v2.0 \
  backend/
docker push ${ECR_REGISTRY}/ecommerce-backend:v2.0

# Update ECS service
aws ecs update-service \
  --cluster ecommerce-cluster \
  --service ecommerce-service \
  --force-new-deployment
```

### Manual Scaling

```bash
# Set desired count
aws ecs update-service \
  --cluster ecommerce-cluster \
  --service ecommerce-service \
  --desired-count 4
```

## 💰 Cost Optimization

### Tips to Reduce Costs

1. **Right-size instances**
   - Start with t3.small and monitor
   - Upgrade only if needed

2. **Reserved Instances (RI)**
   ```bash
   # Purchase 1-year reserved instances
   aws ec2 describe-reserved-instances-offerings \
     --instance-type t3.medium
   ```

3. **Spot Instances** (for non-critical workloads)
   ```bash
   # Configure in Terraform
   capacity_provider_strategy {
     capacity_provider = "SPOT"
     weight           = 100
   }
   ```

4. **S3 Storage Classes**
   - Use Glacier for archives
   - Enable lifecycle policies

5. **CloudFront Caching**
   - Increase TTL for static assets
   - Enable compression

### Estimated Monthly Cost

| Service | Cost |
|---------|------|
| Fargate | $40-60 |
| ALB | $20-30 |
| DocumentDB | $50-100 |
| S3 + CloudFront | $10-50 |
| Data Transfer | $5-20 |
| **Total** | **$125-260** |

## 🗑️ Cleanup

To destroy all resources and save costs:

```bash
cd aws-deployment/terraform

# Review what will be destroyed
terraform plan -destroy

# Destroy all resources
terraform destroy

# Confirm by typing 'yes'
```

## 🔐 Security Checklist

- [ ] Use VPC with private subnets
- [ ] Configure Security Groups properly
- [ ] Enable VPC Flow Logs
- [ ] Use AWS Secrets Manager for secrets
- [ ] Enable CloudTrail for audit logs
- [ ] Use SSL/TLS certificates
- [ ] Enable WAF rules
- [ ] Regular backup of database
- [ ] Enable MFA for AWS account
- [ ] Regular security updates

## 📞 Troubleshooting

### ECS Tasks Not Starting

```bash
# Check task definition
aws ecs describe-task-definition \
  --task-definition ecommerce

# Check service events
aws ecs describe-services \
  --cluster ecommerce-cluster \
  --services ecommerce-service
```

### High Costs

```bash
# Review AWS Cost Explorer
# Check CloudWatch metrics for over-provisioned resources
# Review S3 bucket size
# Check data transfer costs
```

### Connection Issues

```bash
# Check security group rules
aws ec2 describe-security-groups \
  --group-ids sg-xxxxxxxxx

# Check route tables
aws ec2 describe-route-tables \
  --filters "Name=vpc-id,Values=vpc-xxxxxxxxx"
```

## 📚 Additional Resources

- [AWS Documentation](https://docs.aws.amazon.com/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [ECS Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-best-practices.html)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

---

**Happy deploying! 🚀**
