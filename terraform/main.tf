provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_cloud_run_service" "react_app" {
  name     = "react-app"
  location = var.region

  template {
    spec {
      containers {
        image = var.image
        ports {
          container_port = 8080
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
}

resource "google_cloud_run_service_iam_member" "public_access" {
  location = var.region
  service  = google_cloud_run_service.react_app.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
