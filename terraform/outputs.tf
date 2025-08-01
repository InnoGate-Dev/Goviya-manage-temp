output "service_url" {
  description = "URL of the Cloud Run service"
  value       = google_cloud_run_service.app.status[0].url
}

output "artifact_registry_url" {
  description = "Artifact Registry URL"
  value       = google_artifact_registry_repository.repo.name
}

output "github_actions_service_account_key" {
  description = "Service account key for GitHub Actions (base64 encoded)"
  value       = google_service_account_key.github_actions_key.private_key
  sensitive   = true
}
