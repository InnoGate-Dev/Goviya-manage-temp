# Goviya Management System

A React and TypeScript management platform for coordinating farmers, harvest requests, drivers, stock, payments, and advertisements. The application uses Firebase for authentication and Firestore data, with Firebase Cloud Functions for backend operations and Terraform configuration for infrastructure provisioning.

## Features

- Firebase authentication and protected management routes
- Dashboard with real-time administration notifications
- User and farmer management
- Harvest request management and driver allocation
- Driver, pickup, payment, and bank-detail workflows
- Product and stock management
- Customer messages and advertisement management
- Evaluation and helpdesk pages
- Public landing, login, and signup pages

## Tech Stack

- React 18 and React Router
- TypeScript
- Vite
- Tailwind CSS and shadcn/ui components
- TanStack React Query
- Firebase Authentication, Firestore, and Cloud Functions
- Firebase Admin SDK
- Terraform
- Docker and Nginx
- ESLint

## Project Structure

```text
.
├── src/
│   ├── components/    # Shared UI and application components
│   ├── contexts/      # Authentication and application context providers
│   ├── hooks/         # Reusable React hooks
│   ├── pages/
│   │   ├── system/    # Protected administration pages
│   │   └── web/       # Public-facing pages
│   ├── service/       # Service integrations
│   ├── types/         # Shared TypeScript types
│   ├── utils/         # Utility functions
│   ├── firebase.ts    # Firebase client configuration
│   └── App.tsx        # Routes and application layout
├── functions/         # Firebase Cloud Functions
├── terraform/         # Infrastructure as code
├── public/            # Static public assets
├── dockerfile         # Container build configuration
├── nginx.conf         # Nginx configuration
└── firebase.json      # Firebase project configuration
```

## Prerequisites

- Node.js 18 or newer
- npm (or Bun)
- Firebase CLI
- Docker, for containerized deployment
- Terraform, for infrastructure provisioning

## Local Setup

1. Clone the repository:

```bash
git clone https://github.com/InnoGate-Dev/Goviya-manage-temp.git
cd Goviya-manage-temp
```

2. Install frontend dependencies:

```bash
npm install
```

3. Create a local environment file:

```bash
cp .env.example .env
```

4. Add the Firebase web app values from your Firebase project:

```dotenv
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FIREBASE_MEASUREMENTID=your_measurement_id
```

> Configure `.firebaserc` and `firebase.json` for the correct Firebase project before deploying.

5. Start the development server:

```bash
npm run dev
```

Vite will print the local URL in the terminal, normally at `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run build:dev` | Create a development-mode build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLLint |
| `npm test` | Run the configured test placeholder |
| `npm run add-user:node` | Run the add-user utility script |

## Firebase Cloud Functions

Install function dependencies and build the functions:

```bash
cd functions
npm install
npm run build
```

Run the functions emulator:

```bash
npm run serve
```

Deploy functions:

```bash
npm run deploy
```

The functions package uses Node.js 22.

## Docker

Build and run the web application with Docker:

```bash
docker build -f dockerfile -t goviya-management .
docker run --rm -p 8080:80 goviya-management
```

Open `http://localhost:8080` after the container starts.

## Firebase Hosting

Run a complete local Firebase emulation:

```bash
firebase login
firebase use --add
firebase emulators:start
```

Deploy the configured Firebase resources:

```bash
firebase deploy
```

## Terraform

The `terraform/` directory contains infrastructure configuration. Review variables and provider settings before applying changes:

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

Do not commit Terraform state containing secrets or credentials. Use an appropriate remote backend and secret-management solution for shared environments.

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/signup` | Account registration |
| `/login` | Authentication |
| `/dashboard` | Administrative dashboard |
| `/users` | User management |
| `/farmers` | Farmer details |
| `/harvest-requests` | Harvest requests |
| `/harvest-system` | Add harvest data |
| `/driver-manage` | Driver management |
| `/driver-allocation` | Allocate drivers to harvest requests |
| `/pending-pickups` | Pending pickup queue |
| `/payment` | Pending payments |
| `/farmer-bank-details` | Farmer bank details |
| `/stock` | Product stock |
| `/products` | Product details |
| `/messages` | Messages |
| `/advertisements` | Advertisements |
| `/evaluation` | Evaluation page |
| `/help` | Helpdesk |

## Development Notes

- Keep `.env` and Firebase credentials out of source control.
- Most administration routes are wrapped with authentication protection.
- Real-time notification updates are read from the `admin_notification` Firestore collection.
- Use the Firebase emulator suite during local development where possible.
- The test script is currently a placeholder and should be replaced with a real test suite.

## License

No license has been specified for this repository. Add a license before redistributing the project.
