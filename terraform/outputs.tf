output "service_url" {
  value = google_cloud_run_service.react_app.status[0].url
}
