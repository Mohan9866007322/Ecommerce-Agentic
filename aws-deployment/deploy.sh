#!/bin/bash

# AWS E-Commerce Deployment Script
# This script automates the deployment process

set -e

echo "🚀 E-Commerce Application Deployment Script"
echo "==========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
REGION=${AWS_REGION:-us-east-1}
ENVIRONMENT=${ENVIRONMENT:-production}
APP_NAME="ecommerce"

# Functions
log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
    exit 1
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."

    command -v aws &> /dev/null || log_error "AWS CLI not installed"
    command -v docker &> /dev/null || log_error "Docker not installed"
    command -v terraform &> /dev/null || log_error "Terraform not installed"

    log_info "All prerequisites met!"
}

# Deploy infrastructure
deploy_infrastructure() {
    log_info "Deploying infrastructure with Terraform..."

    cd terraform

    terraform init
    terraform plan -out=tfplan
    terraform apply tfplan

    log_info "Infrastructure deployed successfully!"
    cd ..
}

# Build and push Docker images
build_docker_images() {
    log_info "Building Docker images..."

    docker build -f docker/Dockerfile.backend -t ${APP_NAME}-backend:latest backend/
    docker build -f docker/Dockerfile.frontend -t ${APP_NAME}-frontend:latest frontend/

    log_info "Docker images built successfully!"
}

# Push to ECR
push_to_ecr() {
    log_info "Pushing images to ECR..."

    AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"

    # Create repositories if they don't exist
    aws ecr create-repository --repository-name ${APP_NAME}-backend --region ${REGION} 2>/dev/null || true
    aws ecr create-repository --repository-name ${APP_NAME}-frontend --region ${REGION} 2>/dev/null || true

    # Login to ECR
    aws ecr get-login-password --region ${REGION} | docker login --username AWS --password-stdin ${ECR_REGISTRY}

    # Tag and push
    docker tag ${APP_NAME}-backend:latest ${ECR_REGISTRY}/${APP_NAME}-backend:latest
    docker push ${ECR_REGISTRY}/${APP_NAME}-backend:latest

    docker tag ${APP_NAME}-frontend:latest ${ECR_REGISTRY}/${APP_NAME}-frontend:latest
    docker push ${ECR_REGISTRY}/${APP_NAME}-frontend:latest

    log_info "Images pushed to ECR successfully!"
}

# Deploy with Docker Compose (local/dev)
deploy_docker_compose() {
    log_info "Deploying with Docker Compose..."

    docker-compose -f docker/docker-compose.yml up -d

    log_info "Application deployed with Docker Compose!"
}

# Main deployment flow
main() {
    log_info "Starting deployment process..."

    read -p "Enter deployment type (local/aws): " DEPLOY_TYPE

    if [ "$DEPLOY_TYPE" = "local" ]; then
        deploy_docker_compose
    elif [ "$DEPLOY_TYPE" = "aws" ]; then
        check_prerequisites
        build_docker_images
        push_to_ecr
        deploy_infrastructure
    else
        log_error "Invalid deployment type. Use 'local' or 'aws'."
    fi

    log_info "Deployment completed successfully! 🎉"
}

main
