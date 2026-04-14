# Design Document — Haneura Platform

## Overview

Haneura is a luxury dermatology and skin intelligence platform built on the MERN stack (MongoDB, Express.js, React, Node.js). The platform serves three roles — User, Doctor, and Admin — and provides a rule-based skin analysis engine, personalized recommendations, consultation booking, and a curated content ecosystem. The existing codebase has partial implementations that this design formalizes, completes, and aligns with the approved requirements.

The design prioritizes:
- Clear separation of concerns between auth, domain logic, and presentation layers
- A stateless JWT-based auth system with role-based middleware
- A deterministic, server-side scoring engine for skin analysis
- A luxury CSS design system using plain CSS with gold accent `#C6A76A`

---

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (React)                       │
│  Landing · Auth · Questionnaire · Dashboards · Public Pages  │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST (axios, port 3000)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Express.js API Server (port 5001)               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │  Routes  │→ │Middleware│→ │Controllers│→ │   Models   │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘  │
│                                    │                         │
│                          ┌─────────┴──────────┐             │
│                          │  Skin Analyzer      │             │
│                          │  Recommendation Eng.│             │
│                          └────────────────────┘             │
└────────────────────────┬────────────────────────────────────┘
                         │ Mongoose ODM
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              MongoDB (mongodb://127.0.0.1:27017/haneura)     │
│  Users · Doctors · Consultations · Products · Journals · FAQs│
└─────────────────────────────────────────────────────────────┘
```

### Folder Structure

```
haneura/
├── backend/
│   ├── config/
│   │   └── db.js                  # Mongoose connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── consultationController.js
│   │   ├── doctorController.js
│   │   ├── journalController.js
│   │   ├── productController.js
│   │   ├── faqController.js
│   │   ├── adminController.js
│   │   └── skinAnalysisController.js   # NEW
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect
│   │   └── roleMiddleware.js       # authorize(...roles)
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   ├── Consultation.js
│   │   ├── Product.js
│   │   ├── Journal.js
│   │   └── FAQ.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── consultationRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── journalRoutes.js
│   │   ├── productRoutes.js
│   │   ├── faqRoutes.js
│   │   ├── adminRoutes.js
│   │   └── skinAnalysisRoutes.js   # NEW
│   ├── engine/
│   │   ├── skinAnalyzer.js         # NEW — scoring logic
│   │   └── recommendationEngine.js # NEW — recommendation logic
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── assets/images/
        ├── components/
        │   ├── Navbar.js
        │   └── Footer.js
        ├── pages/
        │   ├── Landing.js
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Products.js
        │   ├── Doctors.js
        │   ├── Journals.js
        │   ├── FAQ.js
        │   ├── SkinResult.js       # NEW
        │   ├── user/
        │   │   ├── UserDashboard.js
        │   │   ├── Questionnaire.js
        │   │   └── BookConsultation.js
        │   ├── doctor/
        │   │   └── DoctorDashboard.js
        │   └── admin/
        │       └── AdminDashboard.js
        ├── services/
        │   └── api.js              # axios instance + interceptor
        └── styles/
            ├── global.css
            ├── Landing.css
            ├── Auth.css
            ├── Navbar.css
            ├── Footer.css
            ├── Questionnaire.css
            ├── SkinResult.css      # NEW
            ├── Dashboard.css
            ├── BookConsultation.css
            ├── Products.css
            ├── Doctors.css
            ├── Journals.css
            └── FAQ.css
```

---

## Components and Interfaces

### Backend API Routes

| Method | Route | Access | Controller |
|--------|-------|--------|------------|
| POST | `/api/auth/register` | Public | `registerUser` |
| POST | `/api/auth/login` | Public | `loginUser` |
| GET | `/api/doctors` | Public | `getDoctors` |
| GET | `/api/doctors/details/:id` | Public | `getDoctorById` |
| PUT | `/api/doctors/profile` | Doctor | `updateDoctorProfile` |
| POST | `/api/skin-analysis` | User | `analyzeSkin` |
| POST | `/api/consultations` | User | `bookConsultation` |
| GET | `/api/consultations` | Doctor | `getDoctorConsultations` |
| GET | `/api/consultations/user` | User | `getUserConsultations` |
| PUT | `/api/consultations/:id` | Doctor | `updateConsultationStatus` |
| GET | `/api/journals` | Public | `getJournals` |
| POST | `/api/journals` | Doctor | `createJournal` |
| PUT | `/api/journals/:id/approve` | Admin | `approveJournal` |
| DELETE | `/api/journals/:id` | Doctor/Admin | `deleteJournal` |
| GET | `/api/products` | Public | `getProducts` |
| POST | `/api/products` | Admin | `addProduct` |
| DELETE | `/api/products/:id` | Admin | `deleteProduct` |
| GET | `/api/faqs` | Public | `getFAQs` |
| POST | `/api/faqs` | Admin | `createFAQ` |
| DELETE | `/api/faqs/:id` | Admin | `deleteFAQ` |
| GET | `/api/admin/stats` | Admin | `getAdminStats` |
| POST | `/api/admin/doctors` | Admin | `createDoctor` |
| DELETE | `/api/admin/doctors/:id` | Admin | `deleteDoctor` |

### Auth Middleware Chain

```
Request → protect (JWT verify + user lookup) → authorize(...roles) → Controller
```

`protect` resolves the token subject against both `User` and `Doctor` collections, attaching the document to `req.user`. `authorize` checks `req.user.role` against the allowed roles array.

### Frontend Component Tree

```
App (Router)
├── Landing
│   ├── Navbar
│   ├── HeroSection
│   ├── FeaturesSection
│   ├── PhilosophySection
│   ├── FeaturedProductsSection
│   ├── SpecialistAccessSection
│   └── Footer
├── Login / Register
│   ├── Navbar
│   └── Footer
├── Questionnaire
│   └── Navbar
├── SkinResult (NEW)
│   ├── Navbar
│   ├── SkinProfileCard
│   ├── RecommendedProducts
│   ├── RecommendedDoctors
│   ├── RecommendedJournals
│   └── Footer
├── UserDashboard
│   ├── Navbar
│   ├── ConsultationHistoryTable
│   └── Footer
├── DoctorDashboard
│   ├── Navbar
│   ├── ConsultationManagementTable
│   ├── JournalManagementSection
│   └── Footer
├── AdminDashboard
│   ├── Navbar
│   ├── StatsCards
│   ├── DoctorManagementSection
│   ├── ProductManagementSection
│   ├── JournalApprovalSection
│   ├── FAQManagementSection
│   ├── AllConsultationsSection
│   └── Footer
├── Products / Doctors / Journals / FAQ
│   ├── Navbar
│   └── Footer
└── BookConsultation
    ├── Navbar
    └── Footer
```

### Navbar Conditional Rendering Logic

```
localStorage.userInfo exists?
  No  → show Login, Register
  Yes → role === 'User'   → show /user/dashboard, Logout
        role === 'Doctor' → show /doctor/dashboard, Logout
        role === 'Admin'  → show /admin/dashboard, Logout
```

---

## Data Models

### User

```js
{
  name:      String (required),
  email:     String (required, unique),
  password:  String (required, bcrypt hashed),
  age:       Number,
  gender:    enum ['Male', 'Female', 'Other'],
  skinType:  String (default: 'Normal'),
  skinConcerns: [String],          // persisted from Skin_Analyzer
  skinConfidence: Number,          // 0–100, persisted from Skin_Analyzer
  role:      enum ['User', 'Doctor', 'Admin'] (default: 'User'),
  createdAt: Date
}
```

Password hashing is handled by a `pre('save')` bcrypt hook (salt rounds: 10). The `matchPassword` instance method compares plaintext against the stored hash.

### Doctor

```js
{
  name:            String (required),
  email:           String (required, unique),
  password:        String (required, bcrypt hashed),
  specialization:  String (required),
  clinicAddress:   String (required),
  experience:      Number (required),
  consultationFee: Number,          // Req 14.7
  profileImage:    String,
  role:            String (default: 'Doctor'),
  createdAt:       Date
}
```

### Consultation

```js
{
  userId:          ObjectId → User (required),
  doctorId:        ObjectId → Doctor (required),
  consultationType: enum ['online', 'clinic'] (required),
  date:            String (required),
  time:            String (required),
  status:          enum ['pending', 'accepted', 'rejected'] (default: 'pending'),
  meetLink:        String,          // set by Doctor on accept (online only)
  paymentStatus:   enum ['Pending', 'Paid'] (default: 'Pending'),
  createdAt:       Date
}
```

### Product

```js
{
  productName:  String (required),
  description:  String (required),
  skinType:     String (required),  // 'Oily' | 'Dry' | 'Combination' | 'Sensitive' | concern tags
  price:        Number (required),
  image:        String,
  createdAt:    Date
}
```

### Journal

```js
{
  title:      String (required),
  content:    String (required),
  author:     ObjectId → Doctor (required),
  category:   String,               // Req 14.8 — e.g. 'Acne', 'Pigmentation'
  isApproved: Boolean (default: false),
  createdAt:  Date
}
```

### FAQ

```js
{
  question: String (required),
  answer:   String (required)
}
```

---

## Skin Analyzer — Scoring Engine

The `Skin_Analyzer` lives in `backend/engine/skinAnalyzer.js` as a pure function — no I/O, no side effects — making it fully unit-testable.

### Question Weight Map

Each of the 10 questions has 4 options. Each option carries an integer weight. The composite score is the sum of all 10 selected weights.

```js
// skinAnalyzer.js (excerpt)
const QUESTION_WEIGHTS = {
  q1: { 'Smooth and even': 1, 'Rough and flaky': -2, 'Greasy or slick': 3, 'Uneven with enlarged pores': 2 },
  q2: { 'Rarely reacts': 1, 'Frequently red or irritated': -1, 'Slight tingling initially': 0, 'Extremely sensitive': -3 },
  q3: { 'Active Acne/Breakouts': 2, 'Fine lines and aging': -1, 'Hyperpigmentation/Dark spots': 0, 'Dehydration and dullness': -2 },
  q4: { 'Multiple times daily': -1, 'Once daily': 0, 'Occasionally': 1, 'Rarely': 2 },
  q5: { 'Tight and uncomfortable': -3, 'Oily all over': 3, 'Oily only in the T-zone': 1, 'Balanced and comfortable': 0 },
  q6: { 'Yes, daily': -1, 'Yes, few times a week': 0, 'No, never': 1, 'I used to in the past': 0 },
  q7: { 'Nearly invisible': -1, 'Visible but not enlarged': 0, 'Enlarged and prone to congestion': 2, 'Very large and visible': 3 },
  q8: { 'Within 2-3 days': 0, 'Takes a week or more': -1, 'Leaves a dark mark for weeks': 1, 'Heals but remains red': -1 },
  q9: { 'Air-conditioned office': -1, 'High humidity/Outdoors': 2, 'Dry/Cold climate': -2, 'High pollution urban area': 1 },
  q10: { 'Very hydrated': 0, 'Slightly dehydrated': -1, 'Chronically dry': -3, 'Oily surface but feels tight': 2 }
};
```

### Classification Rules

```
score > 5          → skinType = 'Oily'
score < 0          → skinType = 'Dry'
0 ≤ score ≤ 5      → skinType = 'Combination'
```

### Concern Detection Rules

| Concern | Trigger Conditions |
|---------|-------------------|
| Acne | q3 === 'Active Acne/Breakouts' OR q7 === 'Enlarged and prone to congestion' |
| Sensitivity | q2 === 'Extremely sensitive' OR q2 === 'Frequently red or irritated' |
| Pigmentation | q3 === 'Hyperpigmentation/Dark spots' OR q8 === 'Leaves a dark mark for weeks' |
| Dehydration | q10 === 'Chronically dry' OR q10 === 'Slightly dehydrated' |

If `Sensitivity` is detected, it is always appended to the concerns list regardless of primary skin type (Req 3.7).

### Confidence Calculation

Confidence measures answer consistency across related question pairs. Related pairs: (q5, q10), (q1, q7), (q2, q8). For each pair, if both answers point in the same direction (both oily-leaning or both dry-leaning), add 33 points. Maximum 99, minimum 0, clamped to [0, 100].

```js
function computeConfidence(answers) {
  let score = 0;
  const pairs = [['q5', 'q10'], ['q1', 'q7'], ['q2', 'q8']];
  pairs.forEach(([a, b]) => {
    const wa = QUESTION_WEIGHTS[a][answers[a]] ?? 0;
    const wb = QUESTION_WEIGHTS[b][answers[b]] ?? 0;
    if (Math.sign(wa) === Math.sign(wb) && wa !== 0) score += 33;
  });
  return Math.min(100, Math.max(0, score));
}
```

### Analyzer Interface

```js
// analyzeSkin(answers: Record<string, string>): SkinProfile
function analyzeSkin(answers) {
  const composite = Object.entries(answers).reduce((sum, [qId, opt]) => {
    return sum + (QUESTION_WEIGHTS[qId]?.[opt] ?? 0);
  }, 0);

  const skinType = composite > 5 ? 'Oily' : composite < 0 ? 'Dry' : 'Combination';
  const concerns = detectConcerns(answers);
  const confidence = computeConfidence(answers);

  return { skinType, concerns, confidence };
}
```

---

## Recommendation Engine

Lives in `backend/engine/recommendationEngine.js`. Receives a `SkinProfile` and database access, returns a recommendations payload.

### Product Matching

1. Query products where `skinType === profile.skinType` (primary match)
2. For each concern in `profile.concerns`, query products where `skinType === concern` (concern match)
3. Deduplicate by `_id`, return combined list

### Doctor Matching

Query doctors where `specialization` contains any of: the skin type string, or any concern string. Return up to 3 results (`.limit(3)`).

### Journal Matching

Query journals where `isApproved === true` AND (`category === profile.skinType` OR `category` is in `profile.concerns`). Return up to 3 results (`.limit(3)`).

### Response Shape

```js
{
  skinProfile: { skinType, concerns, confidence },
  recommendations: {
    products: [...],
    doctors:  [...],   // max 3
    journals: [...]    // max 3, approved only
  }
}
```

---

## Consultation Flow State Machine

```
         ┌──────────┐
  POST   │          │
 ──────► │ pending  │
         │          │
         └────┬─────┘
              │  PUT /:id
       ┌──────┴──────┐
       ▼             ▼
  ┌──────────┐  ┌──────────┐
  │ accepted │  │ rejected │
  └──────────┘  └──────────┘
       │
       │ (if online + meetLink provided)
       ▼
  meetLink persisted to record
```

**Transition rules:**
- Only the owning Doctor (doctorId match) may call PUT `/:id` — otherwise 403
- `meetLink` is only accepted when `consultationType === 'online'` and `status === 'accepted'`
- Status transitions are one-way: accepted/rejected are terminal states

---

## JWT Auth and Role-Based Access Control

### Token Structure

```js
jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' })
```

The payload carries only the subject `id`. Role is resolved at request time by fetching the document from the DB.

### Middleware Stack

```
protect middleware:
  1. Extract Bearer token from Authorization header
  2. jwt.verify(token, JWT_SECRET) → decoded.id
  3. User.findById(decoded.id).select('-password')
  4. If not found → Doctor.findById(decoded.id).select('-password')
  5. If still not found → 401
  6. Attach to req.user, call next()

authorize(...roles) middleware:
  1. Check req.user.role is in roles array
  2. If not → 403
  3. Call next()
```

### Route Protection Matrix

| Route Group | Middleware |
|-------------|-----------|
| `/api/auth/*` | None (public) |
| `/api/doctors` GET | None (public) |
| `/api/doctors/details/:id` GET | None (public) |
| `/api/doctors/profile` PUT | `protect, authorize('Doctor')` |
| `/api/skin-analysis` POST | `protect, authorize('User')` |
| `/api/consultations` POST | `protect, authorize('User')` |
| `/api/consultations/user` GET | `protect, authorize('User')` |
| `/api/consultations` GET | `protect, authorize('Doctor')` |
| `/api/consultations/:id` PUT | `protect, authorize('Doctor')` |
| `/api/journals` GET | None (public) |
| `/api/journals` POST | `protect, authorize('Doctor')` |
| `/api/journals/:id/approve` PUT | `protect, authorize('Admin')` |
| `/api/journals/:id` DELETE | `protect, authorize('Doctor', 'Admin')` |
| `/api/products` GET | None (public) |
| `/api/products` POST | `protect, authorize('Admin')` |
| `/api/products/:id` DELETE | `protect, authorize('Admin')` |
| `/api/faqs` GET | None (public) |
| `/api/faqs` POST | `protect, authorize('Admin')` |
| `/api/faqs/:id` DELETE | `protect, authorize('Admin')` |
| `/api/admin/*` | `protect, authorize('Admin')` |

---

## Frontend Design System

### CSS Custom Properties (global.css)

```css
:root {
  --gold:           #C6A76A;   /* Primary brand accent */
  --gold-light:     #e8d5a3;
  --dark:           #0F172A;
  --surface:        #f8fafc;
  --white:          #ffffff;
  --text-muted:     #475569;
  --border:         rgba(198, 167, 106, 0.25);
  --shadow:         0 10px 30px rgba(0, 0, 0, 0.05);
  --font-main:      'Inter', -apple-system, sans-serif;
  --transition:     all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  --radius:         8px;
}
```

### Design Tokens

- **Borders**: 1px solid `var(--border)` — thin, elegant
- **Spacing**: 8px base unit, multiples of 8 (16, 24, 32, 48, 64)
- **Typography**: Inter for body; letter-spacing 1px + uppercase for luxury labels
- **Buttons**: Dark background (`#0F172A`) default; gold (`#C6A76A`) on hover
- **Cards**: White background, 1px gold-tinted border, `box-shadow: var(--shadow)`

### Responsive Breakpoints

```css
/* Mobile first */
@media (min-width: 768px)  { /* tablet */ }
@media (min-width: 1280px) { /* desktop */ }
```

All grid layouts use CSS Grid with `auto-fit` / `minmax` columns to adapt at 320px, 768px, and 1280px.

### Luxury Component Patterns

- `.luxury-text` — uppercase, letter-spacing 1px, gold color, font-weight 300
- `.premium-card` — white bg, 1px border, shadow, hover lift (-2px translateY)
- `.btn-primary` — dark bg, white text, gold hover
- `.highlight-gold` — inline gold text for heading emphasis
- `.reveal-scroll` — opacity 0 → 1 on scroll via IntersectionObserver / scroll listener

---

## Error Handling

### Backend Error Pattern

All controllers follow a try/catch pattern returning consistent JSON:

```js
try {
  // ...
} catch (error) {
  res.status(500).json({ message: error.message });
}
```

### HTTP Status Code Conventions

| Scenario | Status |
|----------|--------|
| Success (read) | 200 |
| Created | 201 |
| Bad request / validation | 400 |
| Unauthorized (no/invalid token) | 401 |
| Forbidden (wrong role / ownership) | 403 |
| Not found | 404 |
| Server error | 500 |

### Frontend Error Handling

- API errors are caught in `.catch()` blocks and displayed via inline error state
- Auth errors (401) trigger localStorage clear and redirect to `/login`
- Form validation errors are shown inline before submission

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The Skin Analyzer and Recommendation Engine are pure functions with clear input/output behavior, making them well-suited for property-based testing. Auth and RBAC middleware also have universal properties testable with generated inputs. The property-based testing library used is **fast-check** (JavaScript).

### Property 1: Skin type classification is exhaustive and mutually exclusive

*For any* set of 10 questionnaire answers, the Skin_Analyzer SHALL return exactly one skin type from the set `{'Oily', 'Dry', 'Combination'}`, and the classification SHALL be determined solely by whether the composite score is `> 5`, `< 0`, or `0–5` inclusive.

**Validates: Requirements 3.3, 3.4, 3.5, 3.6**

### Property 2: Detected concerns are always a subset of the defined concern vocabulary

*For any* set of 10 questionnaire answers, every concern in the returned concerns list SHALL be a member of `{'Acne', 'Sensitivity', 'Pigmentation', 'Dehydration'}`. No unknown concern strings may appear.

**Validates: Requirements 3.7, 3.8**

### Property 3: Confidence is always in range [0, 100]

*For any* set of 10 questionnaire answers, the confidence value returned by the Skin_Analyzer SHALL satisfy `0 ≤ confidence ≤ 100`.

**Validates: Requirements 3.9**

### Property 4: Recommended products always match the detected skin type or concerns

*For any* skin profile (skinType + concerns) and any product catalog, every product returned by the Recommendation_Engine SHALL have a `skinType` field equal to the profile's skin type OR equal to one of the profile's concerns. No irrelevant products may appear.

**Validates: Requirements 4.1, 4.2**

### Property 5: Recommended doctor and journal counts never exceed 3

*For any* skin profile and any database state, the Recommendation_Engine SHALL return at most 3 doctor profiles and at most 3 journal entries.

**Validates: Requirements 4.3, 4.4**

### Property 6: Public journal endpoint never returns unapproved journals

*For any* state of the journal collection (mix of approved and unapproved), the GET `/api/journals` endpoint SHALL return only journals where `isApproved === true`. No unapproved journal may appear in the public response.

**Validates: Requirements 9.5**

### Property 7: Newly created journals always start unapproved

*For any* valid journal creation request from a Doctor, the created Journal document SHALL have `isApproved === false` immediately after creation, regardless of request body content.

**Validates: Requirements 9.1**

### Property 8: Consultation ownership is enforced on updates

*For any* two distinct Doctors A and B, and any Consultation belonging to Doctor A, a PUT request from Doctor B SHALL receive a 403 response. Doctor B may never modify Doctor A's consultations.

**Validates: Requirements 7.5**

### Property 9: New consultations always start in pending status

*For any* valid booking request from an authenticated User, the created Consultation SHALL have `status === 'pending'` immediately after creation.

**Validates: Requirements 6.1**

### Property 10: Authentication round-trip preserves user identity

*For any* valid registration payload (unique email, name, password ≥ 8 chars), registering and then logging in with the same credentials SHALL return a response containing the same `id`, `name`, `email`, and `role` as the registration response.

**Validates: Requirements 1.1, 1.3, 1.4**

### Property 11: Password is never stored in plaintext

*For any* registered User or Doctor, the `password` field stored in MongoDB SHALL NOT equal the plaintext password submitted during registration, and `bcrypt.compare(plaintext, stored)` SHALL return `true`.

**Validates: Requirements 1.7**

### Property 12: Protected routes reject requests without a valid token

*For any* protected API route, a request made without a valid Bearer token in the Authorization header SHALL receive a 401 response.

**Validates: Requirements 1.6, 2.1, 2.2**

---

## Testing Strategy

### Unit Tests (example-based)

Focus on specific scenarios, integration points, and edge cases:

- Auth controller: duplicate email returns 400, invalid credentials return 401
- Skin Analyzer: boundary scores (exactly 0, exactly 5, exactly 6, -1) produce correct classification
- Recommendation Engine: empty catalog returns empty arrays; concern-tagged products included
- Consultation controller: missing fields return 400; non-existent doctor returns 404
- Admin stats: correct counts returned for each entity type

### Property-Based Tests (fast-check)

Each property test runs a minimum of **100 iterations**. Tests are tagged with the property they validate.

```
// Tag format: Feature: haneura-platform, Property N: <property_text>
```

Properties 1–3 (Skin Analyzer) are pure function tests — no DB, no I/O, extremely fast.

Properties 4–5 (Recommendation Engine) use in-memory mock data arrays.

Properties 6–12 (API-level) use a test MongoDB instance (mongodb-memory-server) to keep tests isolated and fast.

### Integration Tests

- Full auth flow: register → login → access protected route
- Full consultation flow: book → doctor accepts → meetLink added → user sees link
- Journal approval flow: doctor creates → admin approves → public endpoint returns it
- Skin analysis flow: submit answers → profile persisted → recommendations returned

### Test Configuration

```
Property tests: minimum 100 iterations (fast-check numRuns: 100)
Unit tests: Jest
Integration tests: Jest + Supertest + mongodb-memory-server
```
