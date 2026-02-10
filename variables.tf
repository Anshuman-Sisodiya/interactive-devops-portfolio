variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "public_key" {
  description = "Public SSH key for EC2 access"
  type        = string
}

variable "duckdns_domain" {
  description = "Your DuckDNS domain (e.g., anshuman-sisodiya)"
  type        = string
}

variable "duckdns_token" {
  description = "Your DuckDNS secret token"
  type        = string
  sensitive   = true
}

variable "dockerhub_username" {
  description = "Docker Hub username"
  type        = string
}
