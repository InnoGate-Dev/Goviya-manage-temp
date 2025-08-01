output "url" {
  value = google_cloud_run_service.react_service.status[0].url
}
