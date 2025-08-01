variable "project_id" {
  description = "GCP Project ID"
}

variable "region" {
  default     = "us-central1"
  description = "GCP region"
}

variable "image" {
  description = "Docker image to deploy"
}
