# RDS Subnet Group
resource "aws_db_subnet_group" "ecommerce" {
  name_prefix = "${var.app_name}-"
  subnet_ids  = [aws_subnet.private_1.id, aws_subnet.private_2.id]

  tags = {
    Name = "${var.app_name}-db-subnet-group"
  }
}

# RDS Instance (MongoDB Atlas recommended for production, this is for reference)
# For production, use MongoDB Atlas or DocumentDB
resource "aws_db_parameter_group" "ecommerce" {
  family      = "docdb5.0"
  name_prefix = "${var.app_name}-"

  tags = {
    Name = "${var.app_name}-db-parameter-group"
  }
}

# Secrets Manager for Database Credentials
resource "aws_secretsmanager_secret" "db_credentials" {
  name_prefix = "${var.app_name}-db-"
  description = "MongoDB credentials"

  tags = {
    Name = "${var.app_name}-db-secret"
  }
}

resource "aws_secretsmanager_secret_version" "db_credentials" {
  secret_id = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    username = "admin"
    password = var.mongodb_password
  })
}

# Secrets Manager for API Keys
resource "aws_secretsmanager_secret" "api_keys" {
  name_prefix = "${var.app_name}-api-keys-"
  description = "API keys and secrets"

  tags = {
    Name = "${var.app_name}-api-keys-secret"
  }
}

resource "aws_secretsmanager_secret_version" "api_keys" {
  secret_id = aws_secretsmanager_secret.api_keys.id
  secret_string = jsonencode({
    jwt_secret   = var.jwt_secret
    stripe_key   = var.stripe_key
  })
}
