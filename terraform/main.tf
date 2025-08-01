provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_artifact_registry_repository" "react_repo" {
  location      = var.region
  repository_id = "react-app-repo"
  format        = "DOCKER"
}

resource "google_cloud_run_service" "react_service" {
  name     = var.service_name
  location = var.region

  template {
    spec {
      containers {
        image = "REGION-docker.pkg.dev/${var.project_id}/react-app-repo/react-app"
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  autogenerate_revision_name = true
}

resource "google_cloud_run_service_iam_member" "noauth" {
  service  = google_cloud_run_service.react_service.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}
