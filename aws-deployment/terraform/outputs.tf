output "alb_dns_name" {
  description = "DNS name of the load balancer"
  value       = aws_lb.ecommerce.dns_name
}

output "alb_arn" {
  description = "ARN of the load balancer"
  value       = aws_lb.ecommerce.arn
}

output "ecs_cluster_name" {
  description = "Name of the ECS cluster"
  value       = aws_ecs_cluster.ecommerce.name
}

output "s3_bucket_name" {
  description = "Name of the S3 bucket for uploads"
  value       = aws_s3_bucket.ecommerce_uploads.id
}

output "cloudfront_distribution_domain_name" {
  description = "CloudFront distribution domain name"
  value       = aws_cloudfront_distribution.ecommerce.domain_name
}

output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.ecommerce.id
}

output "application_url" {
  description = "URL to access the application"
  value       = "http://${aws_lb.ecommerce.dns_name}"
}
