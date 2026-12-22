# MediTest

A full-stack medical test booking and laboratory management platform built with Laravel 12, Inertia.js, React 18, TypeScript, and Tailwind CSS 4.

![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![Inertia.js](https://img.shields.io/badge/Inertia.js-2.0-9553E9?style=for-the-badge&logo=inertia&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Pusher](https://img.shields.io/badge/Pusher-Real--time-300D4F?style=for-the-badge&logo=pusher&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## Overview

MediTest streamlines the process of browsing medical laboratories, booking diagnostic tests, handling online payments, managing appointments, and securely delivering lab results. The application provides dedicated dashboards and workflows for patients, laboratory owners, laboratory assistants, and system administrators.

## Features

### Multi-Role Access Control
- **Patient (Client)**: Browse laboratories and tests, schedule appointments, pay online via Stripe, receive reminders, chat with laboratories, and download or securely share test results.
- **Laboratory Owner**: Manage test catalogs, working hours, staff assistants, appointments, patients, and upload structured test results.
- **Assistant**: Verify appointments with PIN codes, manage daily schedules, and send appointment reminders via email or WhatsApp.
- **Administrator**: Oversee users, laboratories, test types, payments, system settings, and platform-wide activity.

### Core Capabilities
- **Online Appointment Booking**: Time-slot selection with automated confirmations and PIN verification.
- **Secure Payments & Invoicing**: Stripe Checkout/PaymentIntent integration with automated PDF invoice generation via DomPDF and email delivery.
- **Test Results Management**: Structured parameter entry, file uploads (local or AWS S3 compatible storage), PDF downloads, and secure link sharing.
- **Real-Time Messaging & Notifications**: Live chat and real-time notifications powered by Laravel Echo and Pusher.
- **WhatsApp Cloud API Integration**: Automated booking confirmations, reminders, and result notifications via Meta WhatsApp Cloud API.
- **OAuth Authentication**: Standard authentication with email verification, password resets, and Google OAuth login via Laravel Socialite.
- **Global Search**: Role-aware search across laboratories, appointments, tests, and users.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Backend | PHP 8.2+, Laravel 12, Laravel Sanctum, Laravel Socialite, Predis, DomPDF |
| Frontend | React 18, TypeScript 5.7, Inertia.js 2.0, Vite 6 |
| Styling & UI | Tailwind CSS 4, Radix UI, shadcn/ui, Framer Motion, Lucide React, Recharts, Chart.js |
| Database | MySQL (or SQLite for local testing) |
| Real-Time | Laravel Echo, Pusher Channels |
| Payments | Stripe PHP SDK, Stripe.js |
| Notifications | Meta WhatsApp Cloud API, Laravel Mail |
| Storage | Local filesystem or AWS S3 (`league/flysystem-aws-s3-v3`) |
| Testing & Quality | Pest PHP, Laravel Pint, ESLint, Prettier, TypeScript Compiler |

## Project Structure

```text
medical-test-booking/
├── app/
│   ├── Console/Commands/       # Custom Artisan commands (e.g. WhatsApp test)
│   ├── Http/
│   │   ├── Controllers/        # Organized by role (Admin, Assistant, Auth, Client, Laboratory, Settings)
│   │   ├── Middleware/         # Role checks and Inertia shared props
│   │   └── Requests/           # Form validation requests
│   ├── Models/                 # Eloquent models
│   ├── Providers/              # Service providers
│   └── Services/               # External service integrations (e.g. WhatsAppService)
├── bootstrap/                  # Application bootstrap
├── config/                     # Laravel and third-party configuration
├── database/
│   ├── factories/              # Model factories
│   ├── migrations/             # Database schema migrations
│   └── seeders/                # Database seeders
├── public/                     # Public web root
├── resources/
│   ├── js/
│   │   ├── components/         # Reusable UI and layout components
│   │   ├── layouts/            # Application layouts
│   │   ├── lib/                # Utilities and Echo/Pusher setup
│   │   ├── pages/              # Inertia page views grouped by role
│   │   ├── services/           # API client helpers
│   │   └── types/              # TypeScript definitions
│   └── views/                  # Blade templates, email views, PDF invoices
├── routes/                     # web.php, api.php, auth.php, settings.php, channels.php
├── tests/                      # Pest feature and unit tests
└── .github/workflows/          # CI workflows for linting and tests
```

## Prerequisites

- PHP `>= 8.2` with required Laravel extensions (`bcmath`, `ctype`, `fileinfo`, `json`, `mbstring`, `openssl`, `pdo`, `tokenizer`, `xml`)
- Composer `>= 2.0`
- Node.js `>= 18` and npm
- MySQL `>= 8.0` (or SQLite for lightweight local runs)
- Optional: Redis (for queues/broadcasting listeners)

## Installation & Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/igneel-DR/medical-test-booking.git
   cd medical-test-booking
   ```

2. **Install backend and frontend dependencies**

   ```bash
   composer install
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Update `.env` with your database credentials and optional third-party service keys (see the table below).

4. **Run database migrations and seeders**

   ```bash
   php artisan migrate --seed
   ```

5. **Create the public storage symlink**

   ```bash
   php artisan storage:link
   ```

6. **Start the development environment**

   You can start the Laravel server, queue listener, and Vite dev server concurrently with:

   ```bash
   composer run dev
   ```

   Or run them individually in separate terminals:

   ```bash
   php artisan serve
   npm run dev
   php artisan queue:listen --tries=1
   ```

7. **Build for production**

   ```bash
   npm run build
   ```

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `APP_KEY` | Application encryption key (generated with `php artisan key:generate`) | Yes |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Database connection settings | Yes |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Google OAuth login credentials | Optional |
| `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`, `VITE_STRIPE_KEY` | Stripe payment processing keys | Optional |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp Cloud API credentials | Optional |
| `PUSHER_APP_ID`, `PUSHER_APP_KEY`, `PUSHER_APP_SECRET`, `PUSHER_APP_CLUSTER` | Pusher backend credentials for real-time features | Optional |
| `VITE_PUSHER_APP_KEY`, `VITE_PUSHER_APP_CLUSTER` | Pusher frontend keys exposed to Vite | Optional |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET` | S3-compatible object storage for uploads | Optional |
| `SANCTUM_STATEFUL_DOMAINS` | Comma-separated stateful SPA domains | Optional |

Never commit `.env` files or real credentials to version control. Always use `.env.example` with empty placeholder values.

## Testing & Code Quality

```bash
# Run backend tests with Pest
php artisan test

# Check PHP code style with Laravel Pint
./vendor/bin/pint --test

# Type-check TypeScript
npm run types

# Lint frontend code with ESLint
npm run lint

# Check frontend formatting with Prettier
npm run format:check
```

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on setting up the project, branching, coding standards, and submitting pull requests.

## Security

If you discover a security vulnerability, please avoid opening a public issue. Instead, report it privately through the repository maintainer so it can be addressed promptly.

## License

This project is open-source software licensed under the [MIT License](LICENSE).
