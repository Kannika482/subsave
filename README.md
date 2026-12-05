# SubSave — Full-Stack Subscription Manager

SubSave helps users track recurring subscriptions, upcoming renewals, spending by category and possible savings.

## Technology stack
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: PHP 8+ (PDO)
- Database: MySQL
- Local server: Apache via XAMPP
- Charts: Chart.js 4.4.1

## Requirements
- XAMPP with Apache, PHP and MySQL/MariaDB
- A modern browser

## Setup in XAMPP (Windows)
1. Install and open XAMPP Control Panel.
2. Start **Apache** and **MySQL**.
3. Copy the project folder into `C:\xampp\htdocs\` (for example, `C:\xampp\htdocs\subsave\`).
4. Open phpMyAdmin in your browser. If Apache uses port 8080, visit `http://localhost:8080/phpmyadmin`.
5. Select **Import**, choose `db.sql`, and click **Go**. This creates the `subsave` database and `subscriptions` table.
6. Copy `config.example.php` to `config.php`. Update database credentials if needed. Keep `config.php` private; it is excluded from Git.
7. Open `http://localhost:8080/subsave/` (adjust the port if needed).

## Features
- Add, edit, cancel/restore and delete subscriptions
- Monthly and annual spending summaries
- Upcoming renewals and a 30-day timeline
- Category-wise spending chart
- Usage tracking and cost-per-use estimates
- Overlap detector for potentially duplicate services
- What-if cancellation simulator
- CSV export and light/dark theme

## API
All endpoints are in `api/subscriptions.php`.

| Method | URL | Purpose |
|---|---|---|
| GET | `?action=list` | Fetch subscriptions |
| POST | `?action=create` | Add a subscription |
| PUT | `?action=update` | Edit a subscription |
| POST | `?action=use` | Record usage |
| POST | `?action=paid` | Mark paid and advance renewal date |
| POST | `?action=toggle` | Cancel or restore |
| DELETE | `?action=delete&id=1` | Permanently delete |

## Notes
- This is a local academic/demo project; it does not include accounts or multi-user authentication.
- Subscription data is stored in MySQL, not browser LocalStorage.
- The app does not make payments or connect to subscription providers.
- The overlap detector is a keyword-based hint, not a guarantee of duplicate functionality.

## Security
`config.php` is intentionally excluded from Git. Never commit real passwords, API keys, or production credentials. Use `config.example.php` as the template.
