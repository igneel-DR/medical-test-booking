# MediTest - Medical Test Booking Platform

MediTest is a comprehensive web application that facilitates the booking of medical tests online, allowing patients to choose laboratories, schedule appointments, and securely access their test results from anywhere.

## Features

- **Multi-user Role System**:
  - Clients: Book appointments, view and download test results
  - Laboratory Owners: Manage appointments, upload test results, manage laboratory information
  - Administrators: Oversee system operations, manage users and laboratories

- **Online Appointment Booking**: Clients can browse available laboratories and book tests according to their preferences.

- **Secure Test Results**: View and download test results securely through the platform.

- **Laboratory Management**: Laboratory owners can manage test offerings, working hours, and patient appointments.

- **Interactive Dashboard**: Role-specific dashboards with relevant statistics and actions.

- **Test Sharing**: Clients can securely share test results with doctors or family members.

## Tech Stack

- **Frontend**: React, TypeScript, TailwindCSS, Lucide React (icons)
- **Backend**: PHP, Laravel
- **Database**: MySQL
- **Authentication**: Laravel Breeze with Inertia.js
- **UI Components**: Custom components with shadcn/ui styling

## Database Structure

The application utilizes a relational database with the following core tables:

- **Users**: Stores user information and roles (admin, client, lab_owner)
- **Laboratories**: Contains laboratory details including location, services offered, and ratings
- **TestTypes**: Available medical tests that can be booked
- **Appointments**: Records of scheduled appointments
- **PatientResults**: Test results linked to appointments
- **TestParameters**: Specific parameters measured in each test
- **WorkingHours**: Operating hours for each laboratory
- **Reviews**: Feedback from clients about laboratory services
- **TestCategories**: Categorization of different test types
- **TestPackages**: Bundled test packages with special pricing

## Installation & Setup

### Prerequisites
- PHP 8.1+
- Composer
- Node.js and npm
- MySQL 

### Installation Steps

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/medical-test-booking.git
   cd medical-test-booking
   ```

2. Install PHP dependencies:
   ```
   composer install
   ```

3. Install JavaScript dependencies:
   ```
   npm install
   ```

4. Create a copy of the `.env.example` file:
   ```
   cp .env.example .env
   ```

5. Generate an application key:
   ```
   php artisan key:generate
   ```

6. Configure your database in the `.env` file:
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=meditest
   DB_USERNAME=root
   DB_PASSWORD=
   ```

7. Run database migrations and seeders:
   ```
   php artisan migrate --seed
   ```

8. Create a symbolic link for storage:
   ```
   php artisan storage:link
   ```

9. Build frontend assets:
   ```
   npm run build
   ```

10. Start the development server:
    ```
    php artisan serve
    ```

## Default Users

After seeding the database, the following test accounts will be available:

- **Admin**: admin@example.com / password
- **Client**: client@example.com / password
- **Lab Owner**: lab@example.com / password

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

[MIT License](LICENSE)

## Screenshots

*[Add screenshots of the application here]*

## Contact

For questions or support, please contact support@meditest.com.
