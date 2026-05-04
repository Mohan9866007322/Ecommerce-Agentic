# S3 Bucket for uploads
resource "aws_s3_bucket" "ecommerce_uploads" {
  bucket_prefix = "${var.app_name}-uploads-"

  tags = {
    Name = "${var.app_name}-uploads"
  }
}

# S3 Bucket Versioning
resource "aws_s3_bucket_versioning" "ecommerce_uploads" {
  bucket = aws_s3_bucket.ecommerce_uploads.id

  versioning_configuration {
    status = "Enabled"
  }
}

# S3 Bucket Public Access Block
resource "aws_s3_bucket_public_access_block" "ecommerce_uploads" {
  bucket = aws_s3_bucket.ecommerce_uploads.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# CloudFront Distribution
resource "aws_cloudfront_distribution" "ecommerce" {
  origin {
    domain_name = aws_s3_bucket.ecommerce_uploads.bucket_regional_domain_name
    origin_id   = "S3Origin"

    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.ecommerce.cloudfront_access_identity_path
    }
  }

  enabled = true

  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3Origin"

    forwarded_values {
      query_string = false

      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400
  }

  price_class = "PriceClass_100"

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }

  tags = {
    Name = "${var.app_name}-cdn"
  }
}

# CloudFront Origin Access Identity
resource "aws_cloudfront_origin_access_identity" "ecommerce" {
  comment = "${var.app_name} OAI"
}

# S3 Bucket Policy
resource "aws_s3_bucket_policy" "ecommerce_uploads" {
  bucket = aws_s3_bucket.ecommerce_uploads.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "CloudFrontAccess"
        Effect = "Allow"
        Principal = {
          AWS = aws_cloudfront_origin_access_identity.ecommerce.iam_arn
        }
        Action   = "s3:GetObject"
        Resource = "${aws_s3_bucket.ecommerce_uploads.arn}/*"
      }
    ]
  })
}
