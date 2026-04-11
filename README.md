# Task Manager API

A RESTful task management API built with Laravel 12 and a Vanilla JS frontend. Users can register, log in, and manage their own tasks with full CRUD operations, search, filtering, and pagination.

---

## Technologies Used

**Backend**
- PHP 8.2
- Laravel 12
- Laravel Breeze (API stack)
- Laravel Sanctum (token-based authentication)
- MySQL (via XAMPP)

**Frontend**
- HTML5
- CSS3
- Vanilla JavaScript (Fetch API)

**Tools**
- Composer
- Postman (API testing)
- XAMPP

---

## Setup Instructions

### Prerequisites
- PHP 8.2+
- Composer
- MySQL (via XAMPP or any MySQL server)
- Node.js & npm

### 1. Clone the repository

```bash
git clone https://github.com/your-username/qtec_project.git
cd qtec_project
```

### 2. Install dependencies

```bash
composer install
```

### 3. Configure environment

```bash
cp .env.example .env
php artisan key:generate
```

Open `.env` and update the database settings:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=qtec_project
DB_USERNAME=root
DB_PASSWORD=
```

### 4. Run migrations

```bash
php artisan migrate
```

### 5. Start the server

```bash
php artisan serve
```

### 6. Access the frontend

Open your browser and go to:

```
http://localhost:8000/index.html
```

---

## API Endpoints

### Auth (no token required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Login and receive token |

### Tasks (Bearer token required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (paginated) |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks/{id}` | Get a single task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |
| PATCH | `/api/tasks/{id}/status` | Update task status only |
| POST | `/api/logout` | Logout (revoke token) |

### Query Parameters for GET `/api/tasks`

| Parameter | Description | Example |
|-----------|-------------|---------|
| `page` | Page number | `?page=2` |
| `search` | Search by title or description | `?search=groceries` |
| `status` | Filter by status | `?status=pending` |
| `due_date` | Filter by due date | `?due_date=2026-04-20` |

---

## Assumptions and Decisions

### Token-based authentication over session/cookie auth
Chose Laravel Sanctum with token-based auth instead of session/cookie auth. Sessions require a browser and same-domain origin, making them unsuitable for decoupled frontends. Token-based auth works across any origin and any client — browser, mobile, or Angular — making the API more flexible and future-proof.

### Vanilla JS frontend instead of Angular
The job description mentioned Angular as "a plus." Given the time constraints and that the primary deliverable is the Laravel API, a Vanilla JS frontend was chosen to keep the focus on backend quality while still demonstrating a working full-stack application.

### Pagination for scalability
Implemented offset pagination with 10 tasks per page. This ensures the API remains performant regardless of how many tasks exist in the database, rather than fetching all records at once.

### User-scoped tasks
Every task query filters by the authenticated user's ID. Users can only see, create, update, and delete their own tasks. The `user_id` on task creation is always taken from the authenticated token — never from the request body — preventing any possibility of ownership spoofing.

### FormRequest for validation
Used Laravel's `FormRequest` classes (`StoreTaskRequest`, `UpdateTaskRequest`) to separate validation logic from the controller, keeping controllers thin and following single responsibility principle.

### API Resource for response shaping
Used `TaskResource` to control exactly what fields are returned in the API response, decoupling the database schema from the API contract.

---

## Notes on Testing Approach

Testing was done in two phases:

**Phase 1 — Postman (API testing)**
All endpoints were tested manually in Postman before the frontend was built:
- Registered users and verified token response
- Tested all task CRUD endpoints with Bearer token
- Verified that one user cannot access another user's tasks (returns 404)
- Tested search, status filter, due date filter, and pagination
- Tested edge cases: missing required fields, invalid status values, unauthenticated requests

**Phase 2 — Frontend integration testing**
After building the Vanilla JS frontend, all features were tested end-to-end through the browser:
- Register and auto-login flow
- Login with existing credentials
- Create, edit, delete tasks through the UI
- Status update via dropdown
- Search and filter with live results
- Pagination navigation
- Logout and session clearing
- Auto-login on page refresh using stored token

**PHPUnit** was selected as the testing framework during project setup for future automated test coverage.

---

## Known Limitations

- No email verification (disabled for simplicity)
- Token never expires by default (can be configured in `config/sanctum.php`)
- Frontend is served from Laravel's `public/` folder — in production, it would be hosted separately

---

## Project Structure

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── Controller.php
│   │   ├── UserController.php
│   │   ├── TaskController.php
│   │   └── Auth/
│   │       ├── AuthenticatedSessionController.php
│   │       └── RegisteredUserController.php
│   ├── Requests/
│   │   ├── StoreTaskRequest.php
│   │   └── UpdateTaskRequest.php
│   └── Resources/
│       └── TaskResource.php
├── Models/
│   ├── User.php
│   └── Task.php
routes/
├── api.php
└── auth.php
public/
├── index.html
├── css/
│   └── style.css
└── js/
    └── script.js
```