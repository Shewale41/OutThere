# Out There — Event Ticket Booking System

A full-stack event ticket booking application where users can discover upcoming events, search and filter events, book tickets, and manage their reservations. Administrators can manage events and ticket inventory through a dedicated interface.

The frontend is built with React and TypeScript, with a responsive interface connected to a REST API backend.

## Live Application

**Frontend:** https://out-there-bhtk.vercel.app

**Backend Repository:** [Event Ticket Booking System — Backend](https://github.com/Shewale41/OutThere-backend)

**Backend Documentation:** [Backend README](https://github.com/Shewale41/OutThere-backend/blob/main/README.md)

## Screenshots

Add screenshots of the deployed application and relevant backend functionality here.

### Event Discovery
<!-- Add event discovery screenshot here -->
<img width="1896" height="980" alt="image" src="https://github.com/user-attachments/assets/f14befc2-38af-4d68-8099-5d3f54622dda" />

<img width="1887" height="985" alt="image" src="https://github.com/user-attachments/assets/d63b22aa-a554-4052-bf00-0b3777351298" />


### Event Details and Booking
<!-- Add event booking screenshot here -->

<img width="1901" height="982" alt="image" src="https://github.com/user-attachments/assets/99338b64-4d12-4875-bb98-47500e2f8a3a" />


### Booking History
<!-- Add booking history screenshot here -->

<img width="1898" height="975" alt="image" src="https://github.com/user-attachments/assets/52028534-fe7f-4a7d-b2b6-99066e89d018" />



### Admin Event Management
<!-- Add admin dashboard screenshot here -->

<img width="1896" height="977" alt="image" src="https://github.com/user-attachments/assets/dd1f6d44-b590-48d3-8b53-6eefdf11ddab" />


<img width="1886" height="992" alt="image" src="https://github.com/user-attachments/assets/516c0afd-d102-472b-8413-771b882377af" />


---


## Features

### Event Discovery
- Browse upcoming events.
- Search events by name, venue, and category.
- Filter events using date and ticket-price ranges.
- View event information, ticket prices, and seat availability.
- View event images where available.

### Authentication
- User registration and login.
- JWT-based authentication.
- Protected application functionality for authenticated users.

### Ticket Booking
- Select the number of tickets to book.
- View booking availability.
- Prevent booking for sold-out or past events.
- View personal booking history.
- Cancel eligible bookings.

### Administration
- Create new events.
- Update existing event details.
- Delete events.
- Add seats to existing events.
- Manage event information and inventory.

## Tech Stack

- **Framework:** React
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **API Communication:** REST API
- **Authentication:** JWT
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js
- npm
- A running instance of the backend API

### 1. Clone the repository

```bash
git clone FRONTEND_REPOSITORY_URL
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the frontend root directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

For production, configure `VITE_API_BASE_URL` with the deployed backend API URL.

### 4. Start the development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

## Backend Integration

The frontend communicates with the backend through REST API endpoints.

The backend handles:
- User registration and authentication.
- Event creation and management.
- Event discovery and search.
- Ticket booking and cancellation.
- Booking history and authorization.
- Inventory management and concurrency control.

**Backend Repository:** [View Backend Source Code](https://github.com/Shewale41/OutThere-backend)

**Backend Documentation:** [View Backend Setup and API Documentation](https://github.com/Shewale41/OutThere-backend/blob/main/README.md)

## Deployment

The frontend is deployed on Vercel.

**Live Application:** https://out-there-bhtk.vercel.app/

The production API endpoint is configured through the `VITE_API_BASE_URL` environment variable.

## AI Usage

AI tools were used during development to assist with implementation, debugging, code review, testing discussions, and documentation.

The development process involved reviewing suggestions, understanding the generated code, testing functionality, and making implementation decisions.

For complete AI usage details and conversation history, refer to the backend repository's `prompts/` directory and its README.

**Backend AI Usage Documentation:** [View Backend Repository](https://github.com/Shewale41/OutThere-backend)

---

Built as part of the Incubyte TDD assessment.