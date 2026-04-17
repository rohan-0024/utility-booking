# Multi-Cloud Utility Booking Platform

## 🌍 Project Overview
The **Multi-Cloud Utility Booking Platform** is a distributed serverless and microservice-oriented application designed to handle campus or corporate utility reservations (e.g., Computer Labs, Seminar Halls). The primary objective of this architecture is to seamlessly integrate services from the world's top three cloud providers—**Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP)**—into a single cohesive system. 

Instead of relying on a monolithic architecture, the system relies on specialized, managed cloud services for routing, authentication, relational data, object storage, and asynchronous event notification.

---

## 💻 Tech Stack
- **Frontend / Client View:** Vanilla HTML5, CSS3, JavaScript (ES6+), GSAP (Animations), Chart.js (Admin Analytics).
- **Backend Infrastructure:** Node.js, Express.js.
- **Reporting:** PDFKit for dynamic document generation.
- **Cloud Providers:** AWS, Azure, GCP.

---

## ☁️ Cloud Services & Their Functionalities

### 1. Amazon Web Services (AWS)
**Role:** The Gateway & Security Layer.
* **Amazon Cognito:** Acts as the primary Identity Provider (IdP). It governs user sign-ups, secure logins, and JSON Web Token (JWT) management. Furthermore, it manages role-based access control (RBAC) using custom attributes (`custom:role`) to differentiate between standard Users and Administrators.
* **AWS API Gateway:** Serves as the public-facing entry point for all RESTful frontend requests. It handles CORS pre-flight configurations and provides a secure, fully managed HTTP wildcard endpoint.
* **AWS Lambda:** Acts as a serverless reverse-proxy. When API Gateway receives traffic, Lambda intercepts it, parses the payload, and dynamically shuttles both the headers and the body to the Node.js backend.

### 2. Microsoft Azure
**Role:** The Backbone & Storage Engine.
* **Azure SQL Database:** The core relational database of the system. It enforces complex business logic—specifically utilizing atomic SQL queries (`SELECT` checking followed by `INSERT`) to prevent race conditions and double-booking of physical locations. It manages Schemas for `Utilities`, `Bookings`, and tracking active/cancelled state logic.
* **Azure Blob Storage:** Object-level cloud storage. When a booking is confirmed, the backend dynamically generates a PDF receipt. Rather than saving this locally or bloat the SQL database space, the PDF stream is securely uploaded to a Blob Storage container, generating a permanent, highly-available Public URL for the user to download at any time.

### 3. Google Cloud Platform (GCP) / Workspace
**Role:** the Asynchronous Event Microservice.
* **Google Apps Script (Serverless Webhook):** An autonomous microservice endpoint hosted on Google's infrastructure. By utilizing a `doPost()` webhook, it listens for HTTP POST triggers from the backend.
* **Gmail / MailApp API:** Upon receiving the webhook payload (carrying booking details and the Azure PDF link), the Google script inherently synthesizes a formatted HTML string and dispatches an automated email confirmation to the user's inbox with zero latency. This totally eliminates the need for managing internal SMTP scaling.

---

## 🔄 The Full Architectural Workflow
1. **Authentication:** A user navigates to the web app (`dashboard.html`) and logs in. **Cognito** authenticates their credentials and returns an active session token.
2. **Interaction:** The user views real-time utility capacity (fetched via **API Gateway -> Lambda -> Azure SQL**).
3. **Transaction:** The user clicks "Book". The frontend dispatches a `POST` request payload.
4. **Processing:** The Node.js Express server calculates the availability. If the slot is open, it locks it into **Azure SQL** with the status "Active". 
5. **Document Generation:** `pdfkit` instantly draws an official Booking Receipt and pipes the binary stream directly up into **Azure Blob Storage**.
6. **Notification Automation:** The same function executes a silent `fetch` call to the **Google Apps Script** endpoint, containing the user's email and the newly generated Blob URL.
7. **Resolution:** **Google** instantly delivers the confirmation email directly to the user's inbox, and the frontend updates to show that the operation was successful.

---

*This architecture showcases a high level of resilience, zero-downtime potential, and proves mastery in navigating and connecting drastically different cloud security and routing paradigms.*
