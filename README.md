# Active Shifts

The all-in-one workforce management platform connecting agencies, workers, and clients. Seamlessly.

Active Shifts is a modern, full-stack application designed to streamline the complexities of workforce management for staffing agencies. It provides dedicated portals for agencies, their workers, and their clients, all powered by a robust backend using Firebase and generative AI features with Google's Genkit.

## Key Features

The platform is divided into three distinct user portals, each tailored to the specific needs of its users.

### 🏢 For Agencies
- **Worker Management**: Onboard, manage, and view certifications for your entire workforce.
- **Client Management**: Keep a detailed record of your clients and their contact information.
- **AI-Powered Task Scheduling**: Create tasks and leverage generative AI to find the best-matched worker based on skills and other criteria.
- **Equipment Inventory**: Track and manage the status of agency-owned equipment.
- **Automated Billing & Invoicing**: Generate invoices from completed timesheets with automated fee calculations.

### 👷 For Workers
- **Task Management**: View assigned tasks and schedule details.
- **Automated Time Tracking**: Clock in and out of shifts to automatically generate timesheets.
- **Shift History**: See a complete record of completed shifts and payment status.

### 🏢 For Clients
- **Service & Feedback**: View completed tasks and provide ratings and reviews for quality control.

## Tech Stack

This project is built with a modern, scalable, and maintainable tech stack:

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN/UI](https://ui.shadcn.com/)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Authentication & Firestore)
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) (for AI-powered features like worker matching)
- **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/) for validation

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js (v18 or newer recommended)
- `pnpm`, `npm`, or `yarn`

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-repo/active-shifts.git
    ```
2.  **Navigate to the project directory:**
    ```sh
    cd active-shifts
    ```
3.  **Install dependencies:**
    ```sh
    npm install
    ```

### Running the Application

1.  **Set up Firebase:**
    - You will need a Firebase project. Create one at the [Firebase Console](https://console.firebase.google.com/).
    - Copy your Firebase project's configuration object into `src/firebase/config.ts`.
    - Set up Firestore and enable Email/Password authentication in the Firebase console.
    - Update the `firestore.rules` file to secure your database.

2.  **Run the development server:**
    ```sh
    npm run dev
    ```
    Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## Project Structure

The project follows the standard Next.js App Router structure. Here are some key directories:

-   `src/app/`: Contains all the routes and pages for the application.
    -   `src/app/(auth)/`: Auth-related pages (login, signup, etc.).
    -   `src/app/agency/`: The main portal for agency users.
    -   `src/app/worker/`: The portal for workers.
    -   `src/app/client/`: The portal for clients.
-   `src/components/`: Shared UI components.
    -   `src/components/ui/`: Components from ShadCN/UI.
    -   `src/components/landing/`: Components specific to the marketing landing page.
-   `src/firebase/`: Firebase configuration, hooks, and providers.
-   `src/lib/`: Core utilities, data type definitions (`types.ts`), and helper functions.
-   `src/ai/`: Contains Genkit flows for AI-powered features.
-   `docs/`: Project documentation, including the `backend.json` schema.
-   `firestore.rules`: Security rules for the Firestore database.
