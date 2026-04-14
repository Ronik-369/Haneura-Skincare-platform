# Implementation Plan: Haneura Platform

## Overview

Complete the Haneura MERN platform by fixing and extending the existing partial codebase. Tasks are ordered to build incrementally — backend foundation first, then domain logic, then frontend — with property-based tests placed close to the code they validate. All code is JavaScript (Node.js / React).

## Tasks

- [x] 1. Fix backend foundation — server, env, CORS, and middleware
  - [x] 1.1 Fix `backend/server.js`: set port from `process.env.PORT` defaulting to `5001`, add explicit CORS origin `http://localhost:3000`, register the new `skinAnalysisRoutes`, and replace `bodyParser` with `express.json()`
    - _Requirements: 14.1, 14.4, 14.5_
  - [x] 1.2 Fix `backend/middleware/authMiddleware.js`: add `return` before the `res.status(401)` no-token response to prevent double-send, and ensure the middleware returns after the `if (!token)` block
    - _Requirements: 1.6, 2.4_
  - [x] 1.3 Fix `backend/middleware/roleMiddleware.js`: guard against `req.user` being undefined before accessing `req.user.role`
    - _Requirements: 2.1, 2.2, 2.3_

- [x] 2. Fix and complete MongoDB models
  - [x] 2.1 Update `backend/models/User.js`: add `skinConcerns: [String]` and `skinConfidence: Number` fields to persist Skin_Analyzer output
    - _Requirements: 3.10_
  - [x] 2.2 Update `backend/models/Doctor.js`: add `consultationFee: Number` field; add `pre('save')` bcrypt hook (salt rounds 10) matching the User model pattern
    - _Requirements: 14.7, 1.7_
  - [x] 2.3 Update `backend/models/Journal.js`: add `category: String` field for recommendation filtering
    - _Requirements: 14.8_

- [x] 3. Auth controller and routes — complete and harden
  - [x] 3.1 Update `backend/controllers/authController.js`: wrap `registerUser` in try/catch returning 500 on error; validate password length ≥ 8 characters returning 400 if too short
    - _Requirements: 1.1, 1.2, 14.3_
  - [x] 3.2 Verify `backend/routes/authRoutes.js` exposes `POST /register` and `POST /login` — no changes needed if already correct
    - _Requirements: 1.1, 1.3_

- [x] 4. Skin Analyzer engine — pure scoring function
  - [x] 4.1 Create `backend/engine/skinAnalyzer.js` with the full `QUESTION_WEIGHTS` map, `detectConcerns(answers)`, `computeConfidence(answers)`, and the exported `analyzeSkin(answers)` pure function exactly as specified in the design
    - _Requirements: 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_
  - [x] 4.2 Write property test — Property 1: skin type is exhaustive and mutually exclusive
    - **Property 1: For any 10-answer set, `analyzeSkin` returns exactly one of `{'Oily','Dry','Combination'}`**
    - **Validates: Requirements 3.3, 3.4, 3.5, 3.6**
    - Use `fast-check` in `backend/engine/__tests__/skinAnalyzer.test.js`; generate random valid answer sets with `fc.record`
  - [x] 4.3 Write property test — Property 2: concerns are always a subset of the defined vocabulary
    - **Property 2: Every concern in the returned list is a member of `{'Acne','Sensitivity','Pigmentation','Dehydration'}`**
    - **Validates: Requirements 3.7, 3.8**
  - [x] 4.4 Write property test — Property 3: confidence is always in range [0, 100]
    - **Property 3: `0 ≤ confidence ≤ 100` for any answer set**
    - **Validates: Requirements 3.9**

- [x] 5. Recommendation Engine
  - [x] 5.1 Create `backend/engine/recommendationEngine.js` with `getRecommendations(skinProfile, { Product, Doctor, Journal })` — product primary + concern matching with deduplication, doctor query with `.limit(3)`, journal query filtered by `isApproved: true` with `.limit(3)`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  - [x] 5.2 Write property test — Property 4: recommended products always match skin type or concerns
    - **Property 4: Every product in recommendations has `skinType` equal to profile's skinType or one of its concerns**
    - **Validates: Requirements 4.1, 4.2**
    - Use in-memory mock product arrays; no DB required
  - [x] 5.3 Write property test — Property 5: doctor and journal counts never exceed 3
    - **Property 5: `recommendations.doctors.length ≤ 3` and `recommendations.journals.length ≤ 3` for any profile and catalog**
    - **Validates: Requirements 4.3, 4.4**

- [x] 6. Skin Analysis controller and route
  - [x] 6.1 Create `backend/controllers/skinAnalysisController.js`: call `analyzeSkin(answers)`, call `getRecommendations(profile, models)`, persist `skinType`, `skinConcerns`, `skinConfidence` to the authenticated User document, return the combined response shape `{ skinProfile, recommendations }`
    - _Requirements: 3.10, 3.11, 4.5_
  - [x] 6.2 Create `backend/routes/skinAnalysisRoutes.js`: `POST /` protected with `protect, authorize('User')`, wired to `analyzeSkin` controller
    - _Requirements: 3.10_
  - [x] 6.3 Register `skinAnalysisRoutes` in `server.js` at `/api/skin-analysis`
    - _Requirements: 3.10_

- [x] 7. Checkpoint — backend engine complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Doctor controller and routes — complete missing pieces
  - [x] 8.1 Verify `getDoctors` excludes password field by adding `.select('-password')` to the query; verify `getDoctorById` uses the `/details/:id` path and excludes password
    - _Requirements: 5.1, 5.2, 5.3_
  - [x] 8.2 Remove debug `console.log` / `console.warn` / `console.error` statements from `getDoctorById`
    - _Requirements: 14.3_

- [x] 9. Consultation controller and routes — complete missing pieces
  - [x] 9.1 Add `getDoctorConsultations` function to `backend/controllers/consultationController.js`: query `Consultation.find({ doctorId: req.user._id }).populate('userId', 'name')`
    - _Requirements: 7.1_
  - [x] 9.2 Add ownership check to `updateConsultationStatus`: verify `consultation.doctorId.toString() === req.user._id.toString()`, return 403 if mismatch
    - _Requirements: 7.5_
  - [x] 9.3 Update `backend/routes/consultationRoutes.js`: add `GET /` route protected with `protect, authorize('Doctor')` wired to `getDoctorConsultations`
    - _Requirements: 7.1, 14.6_

- [x] 10. Journal controller and routes — complete missing pieces
  - [x] 10.1 Add `approveJournal` function to `backend/controllers/journalController.js`: find by ID, set `isApproved = true`, save, return updated document
    - _Requirements: 9.2_
  - [x] 10.2 Add ownership check to `deleteJournal`: if `req.user.role === 'Doctor'`, verify `journal.author.toString() === req.user._id.toString()`, return 403 if mismatch; Admin may delete any
    - _Requirements: 9.4_
  - [x] 10.3 Update `backend/routes/journalRoutes.js`: add `PUT /:id/approve` protected with `protect, authorize('Admin')` wired to `approveJournal`
    - _Requirements: 9.2_

- [x] 11. Product controller and routes — add delete
  - [x] 11.1 Add `deleteProduct` function to `backend/controllers/productController.js`: find by ID, call `deleteOne()`, return `{ message: 'Product removed' }` or 404
    - _Requirements: 10.2_
  - [x] 11.2 Update `backend/routes/productRoutes.js`: add `DELETE /:id` protected with `protect, authorize('Admin')` wired to `deleteProduct`
    - _Requirements: 10.2_

- [x] 12. FAQ controller and routes — add create and delete
  - [x] 12.1 Add `createFAQ` and `deleteFAQ` functions to `backend/controllers/faqController.js`
    - _Requirements: 11.1, 11.2_
  - [x] 12.2 Update `backend/routes/faqRoutes.js`: add `POST /` with `protect, authorize('Admin')` and `DELETE /:id` with `protect, authorize('Admin')`
    - _Requirements: 11.1, 11.2_

- [x] 13. Admin controller and routes — add doctor CRUD
  - [x] 13.1 Add `createDoctor` and `deleteDoctor` functions to `backend/controllers/adminController.js`: `createDoctor` hashes password with bcrypt (salt 10) and creates a Doctor document; `deleteDoctor` finds by ID and calls `deleteOne()`
    - _Requirements: 12.4, 12.5_
  - [x] 13.2 Update `backend/routes/adminRoutes.js`: add `POST /doctors` and `DELETE /doctors/:id` both protected with `protect, authorize('Admin')`
    - _Requirements: 12.3, 12.4, 12.5_

- [x] 14. Checkpoint — all backend routes complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 15. Seeds file — update for new fields and complete data
  - [x] 15.1 Update `backend/seeds.js`: add `category` field to journal seed entries (e.g. `'Acne'`, `'Pigmentation'`); add `consultationFee` to doctor seed entries; add at least 2 more products covering `'Acne'` and `'Pigmentation'` skin types for recommendation engine coverage
    - _Requirements: 14.7, 14.8, 4.1, 4.2_

- [x] 16. Frontend: global.css design system
  - [x] 16.1 Update `frontend/src/styles/global.css`: replace `--accent-color: #d4af37` with `--gold: #C6A76A` and `--gold-light: #e8d5a3`; add `--border: rgba(198, 167, 106, 0.25)`, `--shadow: 0 10px 30px rgba(0,0,0,0.05)`, `--radius: 8px`, `--transition: all 0.3s cubic-bezier(0.4,0,0.2,1)`, `--dark: #0F172A`, `--surface: #f8fafc`; add `.highlight-gold`, `.reveal-scroll`, `.reveal-scroll.active` utility classes; ensure responsive base styles for 320px, 768px, 1280px
    - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [x] 17. Frontend: Navbar and Footer components
  - [x] 17.1 Update `frontend/src/components/Navbar.js`: add conditional rendering for Login + Register links when unauthenticated (currently only shows Login); ensure logout clears localStorage and redirects to `/`; apply gold accent CSS variables via `Navbar.css`
    - _Requirements: 13.6, 13.7, 13.8_
  - [x] 17.2 Update `frontend/src/styles/Navbar.css`: use `var(--gold)` for active link underline and hover states; ensure glass-effect navbar uses `var(--border)` border
    - _Requirements: 13.2, 13.3_
  - [x] 17.3 Update `frontend/src/styles/Footer.css`: apply gold accent variables, thin borders, luxury typography
    - _Requirements: 13.2, 13.3, 13.9_

- [x] 18. Frontend: App.js routing — add SkinResult route and protected route guards
  - [x] 18.1 Update `frontend/src/App.js`: import and add `<Route path="/skin-result" element={<SkinResult />} />`; add a simple `ProtectedRoute` wrapper component that reads `localStorage.userInfo` and redirects to `/login` if absent; wrap `/user/*`, `/doctor/*`, `/admin/*` routes with it
    - _Requirements: 13.5, 1.6_

- [x] 19. Frontend: api.js service — verify and extend
  - [x] 19.1 Update `frontend/src/services/api.js`: add a response interceptor that catches 401 responses, clears `localStorage`, and redirects to `/login`; export named API call helpers for skin analysis (`postSkinAnalysis`), admin stats, and any missing endpoints
    - _Requirements: 14.3_

- [x] 20. Frontend: Landing page
  - [x] 20.1 Update `frontend/src/pages/Landing.js`: replace `highlight-pink` class with `highlight-gold`; ensure all five required sections are present (hero, features, philosophy/luxury-experience, featured products, specialist access); apply `var(--gold)` accent throughout `Landing.css`
    - _Requirements: 13.5_
  - [x] 20.2 Update `frontend/src/styles/Landing.css`: replace any hardcoded gold hex values with `var(--gold)` and `var(--gold-light)`; ensure responsive grid at 768px and 1280px breakpoints
    - _Requirements: 13.2, 13.4_

- [x] 21. Frontend: Login and Register pages
  - [x] 21.1 Update `frontend/src/pages/Login.js`: on successful login store full response `{ _id, name, email, role, token }` as `userInfo` in localStorage; on 401 display inline error "Invalid email or password"; redirect to role-specific dashboard after login
    - _Requirements: 1.3, 1.4, 1.5_
  - [x] 21.2 Update `frontend/src/pages/Register.js`: validate password ≥ 8 characters client-side before submit; on 400 "User already exists" display inline error; on success store `userInfo` and redirect to `/user/dashboard`
    - _Requirements: 1.1, 1.2_
  - [x] 21.3 Update `frontend/src/styles/Auth.css`: use `var(--gold)` for form focus borders and submit button hover; ensure layout is centered and responsive at 320px
    - _Requirements: 13.2, 13.4_

- [x] 22. Frontend: Questionnaire page — wire to backend API
  - [x] 22.1 Update `frontend/src/pages/user/Questionnaire.js`: replace the local scoring logic with a `POST /api/skin-analysis` call passing the `answers` object; on success navigate to `/skin-result` passing the response data via `location.state`; keep the existing 10-question UI, progress bar, and auto-advance behavior intact
    - _Requirements: 3.1, 3.2, 3.10, 3.11_

- [x] 23. Frontend: SkinResult page — new file
  - [x] 23.1 Create `frontend/src/pages/SkinResult.js`: read `location.state` for `{ skinProfile, recommendations }`; display skin type, concerns list, confidence percentage; render recommended products grid, recommended doctors list (up to 3), and recommended journals list (up to 3); each doctor card links to `/user/book-consultation/:id`
    - _Requirements: 3.11, 4.1, 4.2, 4.3, 4.4, 13.10_
  - [x] 23.2 Create `frontend/src/styles/SkinResult.css`: skin profile card with gold border accent, concern tags as pill badges, confidence bar, responsive recommendation grids
    - _Requirements: 13.2, 13.3, 13.4_

- [x] 24. Frontend: UserDashboard — fix API endpoint and skin profile display
  - [x] 24.1 Update `frontend/src/pages/user/UserDashboard.js`: change consultation fetch from `GET /consultations` to `GET /consultations/user`; display `skinConcerns` and `skinConfidence` from `userInfo` in the Skin Profile card alongside `skinType`; render "Join Meet" link when `status === 'accepted' && consultationType === 'online' && meetLink`
    - _Requirements: 8.1, 8.2, 8.3_

- [-] 25. Frontend: DoctorDashboard — complete consultation management and add journal section
  - [x] 25.1 Update `frontend/src/pages/doctor/DoctorDashboard.js`: change consultation fetch from `GET /consultations` to `GET /consultations` (Doctor-scoped — already correct route, but ensure auth header is sent); add meet link input field that appears when `status === 'accepted' && consultationType === 'online'`; wire `PUT /consultations/:id` with `{ meetLink }` payload
    - _Requirements: 7.1, 7.6, 7.7, 7.8_
  - [x] 25.2 Add journal management section to `DoctorDashboard.js`: fetch `GET /journals` (all, not filtered — use admin endpoint or add a doctor-scoped fetch); render a form to `POST /journals` with title, content, and category fields; render a list of the doctor's own journals with a delete button wired to `DELETE /journals/:id`
    - _Requirements: 9.1, 9.4_

- [ ] 26. Frontend: AdminDashboard — complete all management sections
  - [x] 26.1 Update `frontend/src/pages/admin/AdminDashboard.js`: replace placeholder buttons with real sections — Doctor management (add form + delete list), Product management (add form + delete list), Journal approval (list of unapproved journals with Approve/Delete buttons), FAQ management (add form + delete list), All Consultations table
    - _Requirements: 12.2, 12.3, 12.6, 12.7, 12.8, 12.9_
  - [x] 26.2 Wire all admin API calls: `POST /admin/doctors`, `DELETE /admin/doctors/:id`, `POST /products`, `DELETE /products/:id`, `PUT /journals/:id/approve`, `DELETE /journals/:id`, `POST /faqs`, `DELETE /faqs/:id`
    - _Requirements: 12.4, 12.5, 10.1, 10.2, 9.2, 9.3, 11.1, 11.2_

- [ ] 27. Frontend: public pages — Products, Doctors, Journals, FAQ
  - [x] 27.1 Update `frontend/src/pages/Products.js`: fetch `GET /api/products`; display product name, description, skin type tag, and price per Req 10.4; apply `Products.css` with gold accent cards
    - _Requirements: 10.3, 10.4_
  - [x] 27.2 Update `frontend/src/pages/Doctors.js`: fetch `GET /api/doctors`; display name, specialization, experience, clinic address per Req 5.4; "Book Consultation" button navigates to `/user/book-consultation/:id`
    - _Requirements: 5.1, 5.4, 5.5_
  - [x] 27.3 Update `frontend/src/pages/Journals.js`: fetch `GET /api/journals`; display title, author name, creation date per Req 9.6; apply `Journals.css`
    - _Requirements: 9.5, 9.6_
  - [x] 27.4 Update `frontend/src/pages/FAQ.js`: fetch `GET /api/faqs`; render each entry as an expandable accordion item per Req 11.4; apply `FAQ.css`
    - _Requirements: 11.3, 11.4_

- [x] 28. Checkpoint — full integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use `fast-check` and run a minimum of 100 iterations (`numRuns: 100`)
- All property tests live in `backend/engine/__tests__/skinAnalyzer.test.js` and `backend/engine/__tests__/recommendationEngine.test.js`
- The design document's Correctness Properties section defines Properties 1–12; tasks 4.2–4.4 and 5.2–5.3 cover the pure-function properties (1–5)
- API-level properties (6–12) are integration-test territory and not included as coding tasks here
- No Tailwind or Bootstrap — plain CSS only throughout
