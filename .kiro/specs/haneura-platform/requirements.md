# Requirements Document

## Introduction

Haneura is a luxury dermatology and skin intelligence platform built as a full-stack MERN application. It enables users to analyze their skin via a rule-based questionnaire, receive personalized product and doctor recommendations, and book consultations with certified dermatologists. Three roles exist: User, Doctor, and Admin. The platform has an existing codebase with partial implementations that must be fixed, completed, and redesigned with a minimal luxury aesthetic using plain CSS and a gold accent palette.

## Glossary

- **System**: The Haneura MERN web application as a whole
- **Auth_Service**: The backend authentication module handling JWT issuance and verification
- **Skin_Analyzer**: The backend rule-based scoring engine that processes questionnaire answers and returns a skin profile
- **Recommendation_Engine**: The backend module that maps skin type and concerns to products, doctors, and journals
- **Consultation_Service**: The backend module managing consultation booking, status transitions, and Google Meet link delivery
- **User**: A registered patient-role account with access to skin analysis, booking, and personal dashboard
- **Doctor**: A registered clinician-role account with access to consultation management and journal authoring
- **Admin**: A privileged account with full system control over users, doctors, products, journals, FAQs, and consultations
- **Skin_Profile**: The output of the Skin_Analyzer containing skin type, detected concerns, confidence percentage, and recommendations
- **Consultation**: A booking record linking a User to a Doctor with a date, time, type (online/clinic), and status
- **Journal**: A dermatology article authored by a Doctor and subject to Admin approval before public visibility
- **FAQ**: A question-and-answer entry managed by Admin and displayed publicly
- **JWT**: JSON Web Token used for stateless authentication
- **Meet_Link**: A Google Meet URL added by a Doctor to an accepted online Consultation

---

## Requirements

### Requirement 1: User Registration and Authentication

**User Story:** As a visitor, I want to register and log in securely, so that I can access my personal dashboard and skin analysis features.

#### Acceptance Criteria

1. WHEN a visitor submits a registration form with a unique email, name, and password of at least 8 characters, THE Auth_Service SHALL create a User account and return a JWT valid for 30 days.
2. IF a visitor submits a registration form with an email that already exists in the database, THEN THE Auth_Service SHALL return a 400 status with the message "User already exists".
3. WHEN a User submits valid login credentials, THE Auth_Service SHALL return a JWT along with the user's id, name, email, and role.
4. WHEN a Doctor submits valid login credentials, THE Auth_Service SHALL return a JWT along with the doctor's id, name, email, and role.
5. IF a login attempt is made with an email or password that does not match any record, THEN THE Auth_Service SHALL return a 401 status with the message "Invalid email or password".
6. WHEN a protected API route is called without a valid Bearer token in the Authorization header, THE Auth_Service SHALL return a 401 status.
7. THE Auth_Service SHALL hash all passwords using bcrypt before persisting them to the database.

---

### Requirement 2: Role-Based Access Control

**User Story:** As a system operator, I want each role to access only its permitted routes, so that data integrity and security are maintained.

#### Acceptance Criteria

1. WHILE a request carries a valid JWT with role "User", THE System SHALL permit access to User-scoped routes and deny access to Doctor-scoped and Admin-scoped routes with a 403 status.
2. WHILE a request carries a valid JWT with role "Doctor", THE System SHALL permit access to Doctor-scoped routes and deny access to Admin-scoped routes with a 403 status.
3. WHILE a request carries a valid JWT with role "Admin", THE System SHALL permit access to all protected routes.
4. IF a protected route is called with a JWT whose subject ID does not resolve to any User or Doctor document, THEN THE System SHALL return a 401 status.

---

### Requirement 3: Skin Analysis — Questionnaire and Scoring

**User Story:** As a User, I want to complete a skin questionnaire, so that the system can determine my skin type and concerns.

#### Acceptance Criteria

1. THE System SHALL present a questionnaire of exactly 10 questions, each with 4 answer options, rendered one question at a time with a visible progress indicator.
2. WHEN a User selects an answer, THE System SHALL advance to the next question without requiring a separate submit action.
3. WHEN a User answers all 10 questions, THE Skin_Analyzer SHALL compute a composite score by summing the integer weight assigned to each selected answer option.
4. WHEN the composite score is greater than 5, THE Skin_Analyzer SHALL classify the skin type as "Oily".
5. WHEN the composite score is less than 0, THE Skin_Analyzer SHALL classify the skin type as "Dry".
6. WHEN the composite score is between 0 and 5 inclusive, THE Skin_Analyzer SHALL classify the skin type as "Combination".
7. WHERE a User's answers indicate sensitivity signals (e.g., frequent redness, extreme sensitivity option selected), THE Skin_Analyzer SHALL append "Sensitive" as a detected concern regardless of the primary skin type classification.
8. THE Skin_Analyzer SHALL detect and return a list of concerns from the set: Acne, Sensitivity, Pigmentation, Dehydration — based on specific answer patterns defined in the scoring rules.
9. THE Skin_Analyzer SHALL compute a confidence percentage as a value between 0 and 100 based on the consistency of answers across related questions.
10. WHEN the Skin_Analyzer completes scoring, THE System SHALL persist the resulting Skin_Profile (skin type, concerns, confidence) to the User's database record via a POST /api/skin-analysis endpoint.
11. WHEN the analysis is saved, THE System SHALL redirect the User to a dedicated Result Page displaying the skin type, concerns, confidence percentage, and personalized recommendations.

---

### Requirement 4: Recommendation Engine

**User Story:** As a User, I want to receive personalized product, doctor, and journal recommendations after my skin analysis, so that I can take informed action.

#### Acceptance Criteria

1. WHEN a Skin_Profile is returned, THE Recommendation_Engine SHALL return a list of products whose skinType field matches the detected skin type.
2. WHEN a Skin_Profile contains one or more concerns, THE Recommendation_Engine SHALL include additional products tagged to those concerns in the recommendation list.
3. WHEN a Skin_Profile is returned, THE Recommendation_Engine SHALL return up to 3 Doctor profiles whose specialization is relevant to the detected skin type or concerns.
4. WHEN a Skin_Profile is returned, THE Recommendation_Engine SHALL return up to 3 approved Journal entries relevant to the detected skin type or concerns.
5. THE Recommendation_Engine SHALL return recommendations as part of the skin analysis API response in a single payload.

---

### Requirement 5: Doctor Directory

**User Story:** As a User, I want to browse and view dermatologist profiles, so that I can choose a specialist to consult.

#### Acceptance Criteria

1. THE System SHALL expose a public GET /api/doctors endpoint that returns all Doctor documents excluding password fields.
2. THE System SHALL expose a public GET /api/doctors/details/:id endpoint that returns a single Doctor document by ID excluding the password field.
3. IF a GET /api/doctors/details/:id request is made with an ID that does not exist, THEN THE System SHALL return a 404 status with the message "Doctor not found".
4. THE Doctors page SHALL display each doctor's name, specialization, experience in years, and clinic address.
5. WHEN a User clicks a doctor's "Book Consultation" button, THE System SHALL navigate to the booking page pre-populated with that doctor's ID.

---

### Requirement 6: Consultation Booking

**User Story:** As a User, I want to book a consultation with a dermatologist by selecting a date, time, and type, so that I can receive professional skin care advice.

#### Acceptance Criteria

1. WHEN a logged-in User submits a booking form with a valid doctorId, consultationType (online or clinic), date, and time, THE Consultation_Service SHALL create a Consultation record with status "pending" and return a 201 status.
2. IF a booking request is submitted without a valid JWT, THEN THE Consultation_Service SHALL return a 401 status.
3. THE System SHALL prevent booking a date in the past by disabling past dates in the date picker on the frontend.
4. WHEN a Consultation is created, THE System SHALL display a success confirmation to the User and redirect to the User Dashboard after 3 seconds.

---

### Requirement 7: Consultation Management — Doctor

**User Story:** As a Doctor, I want to view, accept, or reject consultation requests assigned to me, so that I can manage my clinical schedule.

#### Acceptance Criteria

1. WHEN a Doctor accesses GET /api/consultations, THE Consultation_Service SHALL return only Consultation records where doctorId matches the authenticated Doctor's ID, populated with the User's name.
2. WHEN a Doctor sends a PUT /api/consultations/:id request with status "accepted", THE Consultation_Service SHALL update the Consultation status to "accepted".
3. WHEN a Doctor sends a PUT /api/consultations/:id request with status "rejected", THE Consultation_Service SHALL update the Consultation status to "rejected".
4. WHERE a Consultation type is "online" and status is "accepted", THE Consultation_Service SHALL accept a meetLink field in the PUT /api/consultations/:id request body and persist it to the Consultation record.
5. IF a Doctor attempts to update a Consultation that does not belong to their doctorId, THEN THE Consultation_Service SHALL return a 403 status.
6. THE Doctor Dashboard SHALL display all consultations in a table with columns: Patient name, consultation type, date, time, status, and an actions column.
7. WHEN a Consultation status is "pending", THE Doctor Dashboard SHALL render Accept and Reject buttons in the actions column.
8. WHEN a Consultation is "accepted" and type is "online", THE Doctor Dashboard SHALL render an input field for the Doctor to submit a Google Meet link.

---

### Requirement 8: Consultation History — User

**User Story:** As a User, I want to view my consultation history and access Google Meet links for accepted online consultations, so that I can attend my appointments.

#### Acceptance Criteria

1. WHEN a logged-in User accesses GET /api/consultations/user, THE Consultation_Service SHALL return all Consultation records where userId matches the authenticated User's ID, populated with the Doctor's name and specialization.
2. THE User Dashboard SHALL display each consultation with the doctor's name, date, time, consultation type, and current status.
3. WHEN a Consultation status is "accepted" and consultationType is "online" and a meetLink is present, THE User Dashboard SHALL render a "Join Meet" link that opens the meetLink in a new browser tab.

---

### Requirement 9: Journal Management

**User Story:** As a Doctor, I want to create and manage dermatology journals, and as an Admin, I want to approve or reject them before they are publicly visible.

#### Acceptance Criteria

1. WHEN a Doctor submits a POST /api/journals request with a title and content, THE System SHALL create a Journal record with isApproved set to false and author set to the Doctor's ID.
2. WHEN an Admin sends a PUT /api/journals/:id/approve request, THE System SHALL set the Journal's isApproved field to true.
3. WHEN an Admin sends a DELETE /api/journals/:id request, THE System SHALL remove the Journal record from the database.
4. WHEN a Doctor sends a DELETE /api/journals/:id request for a journal they authored, THE System SHALL remove the Journal record.
5. THE System SHALL expose a public GET /api/journals endpoint that returns only Journal records where isApproved is true, populated with the author's name.
6. THE Journals page SHALL display each approved journal's title, author name, and creation date.

---

### Requirement 10: Product Management

**User Story:** As an Admin, I want to manage the product catalog, so that users receive accurate skincare product recommendations.

#### Acceptance Criteria

1. WHEN an Admin submits a POST /api/products request with productName, description, skinType, price, and optionally an image URL, THE System SHALL create a Product record and return a 201 status.
2. WHEN an Admin sends a DELETE /api/products/:id request, THE System SHALL remove the Product record from the database.
3. THE System SHALL expose a public GET /api/products endpoint that returns all Product records.
4. THE Products page SHALL display each product's name, description, skin type tag, and price.

---

### Requirement 11: FAQ Management

**User Story:** As an Admin, I want to manage frequently asked questions, so that users can find answers to common skincare queries.

#### Acceptance Criteria

1. WHEN an Admin submits a POST /api/faqs request with a question and answer, THE System SHALL create a FAQ record and return a 201 status.
2. WHEN an Admin sends a DELETE /api/faqs/:id request, THE System SHALL remove the FAQ record from the database.
3. THE System SHALL expose a public GET /api/faqs endpoint that returns all FAQ records.
4. THE FAQ page SHALL display each FAQ entry as an expandable accordion item showing the question and, when expanded, the answer.

---

### Requirement 12: Admin Panel

**User Story:** As an Admin, I want a centralized dashboard to manage all platform entities, so that I can maintain system integrity.

#### Acceptance Criteria

1. WHEN an Admin accesses GET /api/admin/stats, THE System SHALL return the total count of Users, Doctors, Products, and Consultations.
2. THE Admin Dashboard SHALL display the four stat counts in summary cards.
3. THE Admin Dashboard SHALL provide a section to add and delete Doctor accounts.
4. WHEN an Admin submits a new Doctor form with name, email, password, specialization, clinicAddress, and experience, THE System SHALL create a Doctor record with the password hashed and return a 201 status.
5. WHEN an Admin sends a DELETE /api/admin/doctors/:id request, THE System SHALL remove the Doctor record from the database.
6. THE Admin Dashboard SHALL provide a section to view all Consultations across all Users and Doctors.
7. THE Admin Dashboard SHALL provide a section to approve or reject pending Journals.
8. THE Admin Dashboard SHALL provide a section to add and delete Products.
9. THE Admin Dashboard SHALL provide a section to add and delete FAQs.

---

### Requirement 13: Frontend UI — Luxury Design System

**User Story:** As a visitor or logged-in user, I want a visually refined, minimal luxury interface, so that the platform feels premium and trustworthy.

#### Acceptance Criteria

1. THE System SHALL implement all frontend styling using plain CSS only, with no Tailwind CSS or Bootstrap classes present in any component.
2. THE System SHALL use the gold accent color #C6A76A as the primary brand color for buttons, highlights, borders, and decorative elements.
3. THE System SHALL use thin borders (1px), generous whitespace, and elegant serif or thin sans-serif typography consistent across all pages.
4. THE System SHALL implement a responsive layout that adapts correctly to viewport widths of 320px, 768px, and 1280px.
5. THE Landing page SHALL include a hero section, features section, philosophy section, featured products section, and a specialist access section.
6. THE Navbar SHALL display the Haneura brand name and navigation links, and SHALL conditionally render dashboard links based on the authenticated user's role stored in localStorage.
7. WHEN a User is not authenticated, THE Navbar SHALL display Login and Register links.
8. WHEN a User is authenticated, THE Navbar SHALL display a link to their role-specific dashboard and a Logout option that clears localStorage and redirects to the landing page.
9. THE System SHALL include a Footer component rendered on all pages.
10. THE Skin Analysis Result Page SHALL display the skin type, concerns list, confidence percentage, and recommended products, doctors, and journals in a visually distinct layout.

---

### Requirement 14: Backend API Stability and Error Handling

**User Story:** As a developer, I want all backend APIs to be stable and return consistent error responses, so that the frontend can handle errors predictably.

#### Acceptance Criteria

1. THE System SHALL use port 5001 as defined in the .env file for the backend server.
2. THE System SHALL connect to MongoDB at the URI defined in the MONGODB_URI environment variable (mongodb://127.0.0.1:27017/haneura).
3. IF any unhandled error occurs in a controller, THEN THE System SHALL return a 500 status with a JSON body containing a "message" field describing the error.
4. THE System SHALL apply CORS middleware to allow requests from the frontend origin (http://localhost:3000).
5. THE System SHALL apply JSON body parsing middleware to all routes.
6. THE GET /api/consultations route SHALL filter results by the authenticated user's role: returning only the authenticated Doctor's consultations when role is "Doctor", and only the authenticated User's consultations when role is "User".
7. THE Doctor model SHALL include a consultationFee field of type Number to support future fee display on the booking page.
8. THE Journal model SHALL include a category field of type String to support recommendation filtering by skin concern.
