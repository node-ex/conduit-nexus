# RealWorld "Conduit" - Product Requirements Document

**Title:** RealWorld "Conduit" - Product Requirements Document  
**Version:** 1.0  
**Date:** December 28, 2025  
**Author:** AI Assistant  
**Status:** Final - Comprehensive  
**Last Updated:** December 28, 2025 (After full documentation review)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Product Overview](#product-overview)
3. [System Architecture Overview](#system-architecture-overview)
4. [Feature Requirements](#feature-requirements)
5. [Functional Requirements (User Stories)](#functional-requirements-user-stories)
6. [Global UI Components & Layout](#global-ui-components--layout)
7. [Frontend HTML Templates & Styling](#frontend-html-templates--styling)
8. [Non-Functional Requirements](#non-functional-requirements)
9. [Data Requirements](#data-requirements)
10. [API Specification Summary](#api-specification-summary)
11. [Frontend Routes Summary](#frontend-routes-summary)
12. [Implementation Guidelines & Expectations](#implementation-guidelines--expectations)
13. [Testing & Quality Assurance](#testing--quality-assurance)
14. [Deployment & API Options](#deployment--api-options)
15. [Mobile Implementation Specifications](#mobile-implementation-specifications)
16. [Dependencies & Assumptions](#dependencies--assumptions)
17. [Appendices](#appendices)

---

## Executive Summary

**Conduit** is a standardized full-stack reference implementation designed to serve as a benchmark for evaluating and comparing different technology stacks. The application demonstrates how to build a real-world blogging platform with user authentication, article management, social features, and content discovery capabilities.

The RealWorld specification provides a **tech-agnostic blueprint** that enables developers to implement Conduit using any combination of frontend and backend technologies. All implementations adhere to the same API contract, ensuring modularity and interoperability. This approach solves a critical gap in technology evaluation: most "todo" demos lack the complexity and real-world patterns necessary to demonstrate how different stacks handle authentication, state management, API integration, and user experience at scale.

Conduit serves as both an educational tool for learning full-stack development and a rigorous testing ground for framework capabilities. By implementing Conduit, developers gain hands-on experience with essential patterns such as JWT authentication, RESTful API design, pagination, markdown rendering, and social features like following and favoriting.

---

## Product Overview

### 3.1 Problem Statement

Most framework tutorials and "todo" applications provide only a cursory glance at a framework's capabilities. They fail to convey the knowledge and perspective required to build real applications. Developers need a standardized, real-world application specification that:

- Demonstrates authentic full-stack development patterns
- Allows fair comparison between different frameworks and languages
- Provides a consistent baseline for evaluating framework maturity
- Includes sufficient complexity to reveal framework strengths and limitations

**Conduit** solves this by providing a complete, well-defined blogging platform specification that any team can implement using their chosen technology stack.

### 3.2 Product Vision

Conduit is a **fully-featured blogging platform** that enables users to discover, create, and engage with articles. The platform emphasizes simplicity in design while demonstrating sophisticated backend and frontend patterns. Users can authenticate, publish articles with tags, comment on content, follow other authors, and curate their reading experience through favoriting and personalized feeds.

### 3.3 Target Users

The application serves three primary user personas:

| User Type | Description | Capabilities |
|-----------|-------------|--------------|
| **Guest User** | Unauthenticated visitor browsing the platform | View published articles, browse tags, access global feed, view author profiles |
| **Registered User** | Authenticated member with an account | All guest capabilities plus: create/edit/delete articles, comment on articles, favorite articles, follow/unfollow users, access personalized feed, manage profile settings |
| **Author** | User who has published articles | All registered user capabilities plus: edit/delete own articles, delete own comments, see edit/delete buttons on own content |

### 3.4 Scope

| In Scope | Out of Scope |
|----------|--------------|
| User registration and authentication via JWT | Social media integration or OAuth providers |
| User profile management (bio, image, email) | Email verification or password reset flows |
| Create, read, update, delete articles | Real-time notifications or WebSocket support |
| Article tagging and tag-based filtering | Advanced search or full-text search |
| Markdown rendering for article content | Image upload or file management |
| Comments on articles (create, read, delete) | Comment threading or nested replies |
| Favorite articles | Article ratings or reviews |
| Follow/unfollow users | User roles or permission levels |
| Paginated article lists | Analytics or user tracking |
| Global and personalized feeds | Admin dashboard or moderation tools |
| Popular tags sidebar | Recommendations or machine learning features |

---

## System Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Application                    │
│  (Frontend framework - Single Page Application with client-side routing)         │
│  - Pages: Home, Login, Register, Editor, Article, Profile   │
│  - State Management: API calls via HTTP/REST                │
│  - Authentication: JWT token in localStorage & headers      │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP/REST API
                     │ (JSON payloads)
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                   Backend API Server                         │
│  (Backend technology - RESTful API)                          │
│  - Endpoints: /api/users, /api/articles, /api/comments     │
│  - Authentication: JWT validation                           │
│  - Business Logic: CRUD operations, validation              │
│  - CORS: Enabled for cross-origin requests                 │
└────────────────────┬────────────────────────────────────────┘
                     │ SQL Queries
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                    Database                                  │
│  (Relational database)                            │
│  - Tables: users, articles, comments, tags, favorites,      │
│            follows                                           │
│  - Relationships: Foreign keys, junction tables             │
└─────────────────────────────────────────────────────────────┘
```

### Component Relationships

The frontend communicates exclusively with the backend API via HTTP requests. The backend validates all requests, enforces authentication where required, and persists data to the database. The frontend stores JWT tokens in localStorage for session persistence and includes the token in the Authorization header for authenticated requests.

### Authentication Flow Overview

1. **Registration:** User submits username, email, and password to `POST /api/users`
2. **Server Response:** Backend creates user, generates JWT token, returns user object with token
3. **Token Storage:** Frontend stores token in localStorage
4. **Authenticated Requests:** Frontend includes token in `Authorization: Token <jwt>` header
5. **Token Validation:** Backend validates token on each request requiring authentication
6. **Logout:** Frontend removes token from localStorage (stateless logout)

---

## Feature Requirements

### 5.1 Feature Summary Table

| ID | Feature | Priority | User Type | Dependencies |
|----|---------|----------|-----------|--------------|
| F-01 | User Registration | P0 | Guest | None |
| F-02 | User Login | P0 | Guest | F-01 |
| F-03 | User Logout | P0 | Registered | F-02 |
| F-04 | View Profile | P0 | All | None |
| F-05 | Edit Profile | P1 | Registered | F-04 |
| F-06 | Follow User | P1 | Registered | F-04 |
| F-07 | Unfollow User | P1 | Registered | F-06 |
| F-08 | Create Article | P0 | Registered | F-02 |
| F-09 | View Article | P0 | All | F-08 |
| F-10 | Edit Article | P0 | Author | F-08 |
| F-11 | Delete Article | P0 | Author | F-08 |
| F-12 | List Global Articles | P0 | All | F-08 |
| F-13 | Filter Articles by Tag | P1 | All | F-12 |
| F-14 | Paginate Article Lists | P1 | All | F-12 |
| F-15 | View Personalized Feed | P1 | Registered | F-06 |
| F-16 | Favorite Article | P1 | Registered | F-09 |
| F-17 | Unfavorite Article | P1 | Registered | F-16 |
| F-18 | Add Comment | P1 | Registered | F-09 |
| F-19 | View Comments | P0 | All | F-09 |
| F-20 | Delete Comment | P1 | Author | F-18 |
| F-21 | View Popular Tags | P1 | All | F-08 |

### 5.2 Detailed Feature Specifications

#### Authentication & User Management

**User Registration:** Users can create a new account by providing a unique username, valid email address, and password. The system validates input and returns a JWT token upon successful registration.

**User Login:** Registered users can authenticate by providing email and password. The system validates credentials and returns a JWT token for subsequent authenticated requests.

**User Logout:** Users can logout by removing the stored JWT token from the client. This is a client-side operation with no backend endpoint required.

**Get Current User:** Authenticated users can retrieve their current user profile information by calling the dedicated endpoint.

**Update User:** Users can modify their profile information including email, username, password, bio, and profile image URL.

#### User Profiles

**View Profile:** Any user can view another user's public profile, including username, bio, image, and a list of their articles or favorited articles.

**Follow User:** Authenticated users can follow other users to see their articles in a personalized feed.

**Unfollow User:** Authenticated users can unfollow previously followed users.

#### Articles

**Create Article:** Authenticated users can publish new articles with title, description, body (supporting markdown), and optional tags.

**View Article:** Any user can view the full content of a published article including comments and author information.

**Edit Article:** Only the article author can modify the article's title, description, body, or tags.

**Delete Article:** Only the article author can delete their articles.

**List Global Articles:** All users can view a paginated list of all published articles, optionally filtered by tag or author.

**Feed Articles:** Authenticated users can view a paginated feed of articles from users they follow.

#### Comments

**Add Comment:** Authenticated users can post comments on articles.

**View Comments:** All users can view comments on any article.

**Delete Comment:** Only the comment author can delete their comments.

#### Favorites & Social

**Favorite Article:** Authenticated users can favorite articles to save them for later.

**Unfavorite Article:** Authenticated users can remove articles from their favorites.

**View Popular Tags:** All users can see a list of popular tags used across the platform.

---

## Functional Requirements (User Stories)

### REQ-001: User Registration

**User Story**  
As a guest user, I want to create a new account with a username, email, and password, so that I can access personalized features and publish content.

**Priority:** P0  
**Dependencies:** None

---

**Detailed Description**

The registration flow allows new users to join the platform. Users navigate to the registration page and submit a form with three required fields: username, email, and password. The system validates that:

- Username is unique and not already taken
- Email is in valid format and not already registered
- Password meets security requirements (if any)

Upon successful validation, the backend creates a new user account, generates a JWT authentication token, and returns the user object with the token. The frontend stores this token in localStorage for future authenticated requests and automatically logs the user in.

**Success State:** User is redirected to the home page, logged in, with token stored in localStorage.

**Error State:** If validation fails (duplicate username/email, invalid format), the system displays specific error messages and allows the user to correct and resubmit.

---

**UI/UX Specification**

**A) New Page/View: Registration Page**

**Page Overview**
- **Route:** `/#/register`
- **Page Title:** "Sign up - Conduit"
- **Access:** Public (unauthenticated users only)
- **Parent Layout:** Header (unauthenticated), Footer

**Page Layout Structure**

```
┌─────────────────────────────────────────────┐
│            NAVBAR (Unauthenticated)         │
│  [Logo] [Home] [Sign in] [Sign up]         │
├─────────────────────────────────────────────┤
│                                             │
│              AUTH PAGE CONTAINER            │
│  ┌─────────────────────────────────────┐   │
│  │  Sign up                            │   │
│  │  Have an account? Sign in link      │   │
│  │                                     │   │
│  │  [Error messages list]              │   │
│  │                                     │   │
│  │  Username: [________________]       │   │
│  │  Email: [________________]          │   │
│  │  Password: [________________]       │   │
│  │                                     │   │
│  │  [Sign up button]                   │   │
│  └─────────────────────────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│                  FOOTER                     │
└─────────────────────────────────────────────┘
```

**UI Elements Inventory**

| Element | Type | Description | Behavior | Validation |
|---------|------|-------------|----------|------------|
| Page Title | Heading | "Sign up" | Static text | N/A |
| Sign in Link | Link | "Have an account? Sign in" | Click navigates to login page | N/A |
| Error Messages | List | Displays validation errors | Shows/hides based on errors | N/A |
| Username Field | Text Input | "Username" placeholder | On blur: validate uniqueness | Required, 3-20 chars, alphanumeric |
| Email Field | Text Input | "Email" placeholder | On blur: validate format | Required, valid email format |
| Password Field | Password Input | "Password" placeholder | On blur: validate strength | Required, minimum 8 chars |
| Submit Button | Button | "Sign up" text | On click: submit form, show loading state | Disabled until all fields valid |

**States to Handle**
- **Loading State:** Submit button shows spinner, inputs disabled
- **Error State:** Error messages displayed in red list above form
- **Success State:** User redirected to home page, logged in
- **Empty State:** Form with empty fields, submit button disabled

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `POST /api/users` |
| **Request Schema** | `{ "user": { "username": "string", "email": "string", "password": "string" } }` |
| **Response Schema** | `{ "user": { "email": "string", "token": "string", "username": "string", "bio": "string", "image": "string or null" } }` |
| **Authentication** | None |
| **Frontend Route** | `/#/register` |

**Data Model Requirements**
- Entity: User
- Required Fields: username (string, unique), email (string, unique), password (string, hashed)
- Optional Fields: bio (string), image (URL string)
- Relationships: One-to-many with Articles, Comments, Favorites, Follows

**Validation Rules**
- Username must be unique across all users
- Email must be unique across all users
- Email must be valid format (RFC 5322)
- Password must be at least 8 characters
- Username must be 3-20 characters, alphanumeric

---

**Acceptance Criteria**

- [ ] AC-1: User can navigate to the registration page at `/#/register`
- [ ] AC-2: Form displays three input fields: username, email, password
- [ ] AC-3: Form displays "Sign in" link to login page
- [ ] AC-4: Submitting with empty fields shows validation error
- [ ] AC-5: Submitting with duplicate username shows error message
- [ ] AC-6: Submitting with duplicate email shows error message
- [ ] AC-7: Submitting with invalid email format shows error message
- [ ] AC-8: Submitting with valid data creates user and returns JWT token
- [ ] AC-9: JWT token is stored in localStorage after successful registration
- [ ] AC-10: User is automatically logged in and redirected to home page
- [ ] AC-11: User can see their username in the navbar after registration

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ001-01 | Happy path: Valid registration | Positive | User on registration page | 1. Enter unique username 2. Enter valid email 3. Enter password 4. Click Sign up | User created, token stored, redirected to home, logged in |
| TC-REQ001-02 | Duplicate username | Negative | User on registration page | 1. Enter existing username 2. Enter valid email 3. Enter password 4. Click Sign up | Error message displayed: "That username is already taken" |
| TC-REQ001-03 | Duplicate email | Negative | User on registration page | 1. Enter unique username 2. Enter existing email 3. Enter password 4. Click Sign up | Error message displayed: "That email is already taken" |
| TC-REQ001-04 | Invalid email format | Negative | User on registration page | 1. Enter username 2. Enter invalid email (e.g., "notanemail") 3. Enter password 4. Click Sign up | Error message displayed: "Email must be valid" |
| TC-REQ001-05 | Empty fields | Negative | User on registration page | 1. Click Sign up without entering data | Error messages shown for all required fields |
| TC-REQ001-06 | Short password | Negative | User on registration page | 1. Enter username 2. Enter email 3. Enter password < 8 chars 4. Click Sign up | Error message: "Password must be at least 8 characters" |

---

### REQ-002: User Login

**User Story**  
As a registered user, I want to log in with my email and password, so that I can access my account and personalized features.

**Priority:** P0  
**Dependencies:** REQ-001

---

**Detailed Description**

The login flow authenticates existing users. Users navigate to the login page and submit their email and password. The backend validates credentials against stored user records and, if valid, returns a JWT token. The frontend stores this token and uses it for all subsequent authenticated API requests.

**Success State:** User is redirected to the home page with token stored in localStorage.

**Error State:** Invalid credentials display an error message allowing the user to retry.

---

**UI/UX Specification**

**A) New Page/View: Login Page**

**Page Overview**
- **Route:** `/#/login`
- **Page Title:** "Sign in - Conduit"
- **Access:** Public (unauthenticated users only)
- **Parent Layout:** Header (unauthenticated), Footer

**Page Layout Structure**

```
┌─────────────────────────────────────────────┐
│            NAVBAR (Unauthenticated)         │
│  [Logo] [Home] [Sign in] [Sign up]         │
├─────────────────────────────────────────────┤
│                                             │
│              AUTH PAGE CONTAINER            │
│  ┌─────────────────────────────────────┐   │
│  │  Sign in                            │   │
│  │  Need an account? Sign up link      │   │
│  │                                     │   │
│  │  [Error messages list]              │   │
│  │                                     │   │
│  │  Email: [________________]          │   │
│  │  Password: [________________]       │   │
│  │                                     │   │
│  │  [Sign in button]                   │   │
│  └─────────────────────────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│                  FOOTER                     │
└─────────────────────────────────────────────┘
```

**UI Elements Inventory**

| Element | Type | Description | Behavior | Validation |
|---------|------|-------------|----------|------------|
| Page Title | Heading | "Sign in" | Static text | N/A |
| Sign up Link | Link | "Need an account? Sign up" | Click navigates to register page | N/A |
| Error Messages | List | Displays authentication errors | Shows/hides based on errors | N/A |
| Email Field | Text Input | "Email" placeholder | On blur: validate format | Required, valid email format |
| Password Field | Password Input | "Password" placeholder | On blur: validate not empty | Required, minimum 1 char |
| Submit Button | Button | "Sign in" text | On click: submit form | Disabled until both fields filled |

**States to Handle**
- **Loading State:** Submit button shows spinner, inputs disabled
- **Error State:** Error message "Email or password is invalid" displayed
- **Success State:** User redirected to home page, logged in
- **Empty State:** Form with empty fields, submit button disabled

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `POST /api/users/login` |
| **Request Schema** | `{ "user": { "email": "string", "password": "string" } }` |
| **Response Schema** | `{ "user": { "email": "string", "token": "string", "username": "string", "bio": "string", "image": "string or null" } }` |
| **Authentication** | None |
| **Frontend Route** | `/#/login` |

**Validation Rules**
- Email must be valid format
- Password must not be empty
- Server validates email/password combination

---

**Acceptance Criteria**

- [ ] AC-1: User can navigate to login page at `/#/login`
- [ ] AC-2: Form displays email and password input fields
- [ ] AC-3: Form displays "Sign up" link
- [ ] AC-4: Submitting with invalid credentials shows error message
- [ ] AC-5: Submitting with valid credentials returns JWT token
- [ ] AC-6: JWT token is stored in localStorage
- [ ] AC-7: User is redirected to home page after successful login
- [ ] AC-8: User can see their username in navbar after login

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ002-01 | Happy path: Valid login | Positive | Registered user exists, user on login page | 1. Enter valid email 2. Enter correct password 3. Click Sign in | Token returned, stored in localStorage, user redirected to home |
| TC-REQ002-02 | Invalid password | Negative | Registered user exists, user on login page | 1. Enter valid email 2. Enter wrong password 3. Click Sign in | Error message: "Email or password is invalid" |
| TC-REQ002-03 | Non-existent email | Negative | User on login page | 1. Enter non-existent email 2. Enter password 3. Click Sign in | Error message: "Email or password is invalid" |
| TC-REQ002-04 | Empty email | Negative | User on login page | 1. Leave email empty 2. Enter password 3. Click Sign in | Submit button disabled or validation error |
| TC-REQ002-05 | Empty password | Negative | User on login page | 1. Enter email 2. Leave password empty 3. Click Sign in | Submit button disabled or validation error |

---

### REQ-003: View Article

**User Story**  
As a user, I want to view the full content of an article including comments, so that I can read and engage with published content.

**Priority:** P0  
**Dependencies:** None (articles must exist)

---

**Detailed Description**

The article view displays a single article's complete content, including the title, description, body (rendered from markdown), author information, publication date, favorite count, and all associated comments. Users can see edit/delete buttons if they are the article author. Comments are displayed with author information and timestamps. Users can add comments if authenticated.

**Success State:** Article content is fully displayed with all metadata and comments.

**Error State:** If article doesn't exist, display 404 message.

---

**UI/UX Specification**

**A) New Page/View: Article Page**

**Page Overview**
- **Route:** `/#/article/:slug`
- **Page Title:** "[Article Title] - Conduit"
- **Access:** Public
- **Parent Layout:** Header (dynamic based on auth), Footer

**Page Layout Structure**

```
┌─────────────────────────────────────────────┐
│            NAVBAR (Dynamic)                 │
├─────────────────────────────────────────────┤
│                                             │
│            ARTICLE BANNER                   │
│  ┌─────────────────────────────────────┐   │
│  │  [Article Title]                    │   │
│  │  [Article Description]              │   │
│  │                                     │   │
│  │  [Author Image] [Author Name]       │   │
│  │  [Publication Date]                 │   │
│  │  [Edit] [Delete] buttons (if author)│   │
│  │  [Favorite] button with count       │   │
│  └─────────────────────────────────────┘   │
│                                             │
│            ARTICLE BODY                     │
│  [Markdown-rendered content]               │
│                                             │
│            COMMENTS SECTION                 │
│  ┌─────────────────────────────────────┐   │
│  │  Add Comment (if authenticated)     │   │
│  │  [Comment textarea]                 │   │
│  │  [Post button]                      │   │
│  │                                     │   │
│  │  Comment 1:                         │   │
│  │  [Author] [Date] [Delete] (if auth) │   │
│  │  [Comment text]                     │   │
│  │                                     │   │
│  │  Comment 2:                         │   │
│  │  ...                                │   │
│  └─────────────────────────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│                  FOOTER                     │
└─────────────────────────────────────────────┘
```

**UI Elements Inventory**

| Element | Type | Description | Behavior | Validation |
|---------|------|-------------|----------|------------|
| Article Title | Heading | Article's title | Static text | N/A |
| Article Description | Subheading | Article's description | Static text | N/A |
| Author Image | Image | Author's profile picture | Click navigates to author profile | N/A |
| Author Name | Link | Author's username | Click navigates to author profile | N/A |
| Publication Date | Text | Formatted date (e.g., "January 20th") | Static text | N/A |
| Edit Button | Button | "Edit Article" | Click navigates to editor with article data | Only shown if current user is author |
| Delete Button | Button | "Delete Article" | On click: confirm and delete article | Only shown if current user is author |
| Favorite Button | Button | Heart icon with count | On click: toggle favorite status | Changes color when favorited |
| Article Body | HTML | Rendered markdown content | Static text | N/A |
| Comment Textarea | Textarea | "Write a comment..." placeholder | On focus: show post button | Required for posting |
| Post Comment Button | Button | "Post Comment" | On click: submit comment | Disabled if textarea empty |
| Comment Author | Link | Commenter's username | Click navigates to author profile | N/A |
| Comment Date | Text | Formatted date | Static text | N/A |
| Delete Comment Button | Button | Trash icon | On click: confirm and delete | Only shown if current user is author |
| Comment Text | Text | Comment body | Static text | N/A |

**States to Handle**
- **Loading State:** Article content shows skeleton/spinner
- **Error State:** "Article not found" message if 404
- **Authenticated State:** Show comment form and delete buttons for own content
- **Unauthenticated State:** Hide comment form, show "Sign in to comment" message
- **Empty Comments State:** "No comments yet" message
- **Favorited State:** Heart button filled/highlighted

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoints** | `GET /api/articles/:slug`, `GET /api/articles/:slug/comments` |
| **Request Schema** | N/A (GET requests) |
| **Response Schema** | Article object with author profile, Comments array |
| **Authentication** | Optional (shows additional UI for authenticated users) |
| **Frontend Route** | `/#/article/:slug` |

**Data Model Requirements**
- Entity: Article
- Required Fields: slug, title, description, body, createdAt, updatedAt, favorited, favoritesCount, author
- Related Entity: Comment (with author profile)

**Validation Rules**
- Slug must be URL-safe and unique
- Article body supports markdown syntax
- Comments must have non-empty body

---

**Acceptance Criteria**

- [ ] AC-1: Article page loads with correct slug in URL
- [ ] AC-2: Article title, description, and body are displayed
- [ ] AC-3: Author information and publication date are shown
- [ ] AC-4: Article body is rendered from markdown to HTML
- [ ] AC-5: All comments are displayed with author and date
- [ ] AC-6: Edit/Delete buttons shown only to article author
- [ ] AC-7: Favorite button shows current favorite status
- [ ] AC-8: Comment form shown only to authenticated users
- [ ] AC-9: Unauthenticated users see "Sign in to comment" message
- [ ] AC-10: 404 message shown if article doesn't exist

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ003-01 | View existing article | Positive | Article exists with slug | 1. Navigate to article URL | Article displays with all content |
| TC-REQ003-02 | View article as author | Positive | User is article author | 1. Navigate to own article | Edit and Delete buttons visible |
| TC-REQ003-03 | View article as non-author | Positive | User is not article author | 1. Navigate to article | Edit and Delete buttons not visible |
| TC-REQ003-04 | View article with comments | Positive | Article has comments | 1. Navigate to article | All comments displayed with authors and dates |
| TC-REQ003-05 | Article not found | Negative | Article slug doesn't exist | 1. Navigate to non-existent article URL | 404 error message displayed |
| TC-REQ003-06 | Markdown rendering | Positive | Article body contains markdown | 1. Navigate to article | Markdown is rendered as HTML (bold, italics, links, etc.) |

---

### REQ-004: Create Article

**User Story**  
As an authenticated user, I want to create and publish a new article with title, description, body, and tags, so that I can share my knowledge and ideas with the community.

**Priority:** P0  
**Dependencies:** REQ-002 (User must be logged in)

---

**Detailed Description**

The article editor allows authenticated users to create new articles. Users enter a title, description, body (supporting markdown), and optional tags. The system validates required fields and creates the article, generating a unique slug from the title. Upon successful creation, the user is redirected to the published article page.

**Success State:** Article is created and user is redirected to the article view page.

**Error State:** Validation errors are displayed for required fields.

---

**UI/UX Specification**

**A) New Page/View: Article Editor Page (Create)**

**Page Overview**
- **Route:** `/#/editor`
- **Page Title:** "New Article - Conduit"
- **Access:** Authenticated only
- **Parent Layout:** Header (authenticated), Footer

**Page Layout Structure**

```
┌─────────────────────────────────────────────┐
│            NAVBAR (Authenticated)           │
├─────────────────────────────────────────────┤
│                                             │
│            EDITOR CONTAINER                 │
│  ┌─────────────────────────────────────┐   │
│  │  Title: [________________]           │   │
│  │  Description: [________________]     │   │
│  │                                     │   │
│  │  Body (Markdown):                   │   │
│  │  [________________________]          │   │
│  │  [________________________]          │   │
│  │  [________________________]          │   │
│  │                                     │   │
│  │  Tags (comma-separated):            │   │
│  │  [________________]                 │   │
│  │                                     │   │
│  │  [Publish Article] [Cancel]         │   │
│  └─────────────────────────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│                  FOOTER                     │
└─────────────────────────────────────────────┘
```

**UI Elements Inventory**

| Element | Type | Description | Behavior | Validation |
|---------|------|-------------|----------|------------|
| Title Field | Text Input | "Article Title" placeholder | On blur: validate not empty | Required, 1-255 chars |
| Description Field | Text Input | "What's this article about?" placeholder | On blur: validate not empty | Required, 1-500 chars |
| Body Field | Textarea | "Write your article (in markdown)" placeholder | On input: live preview (optional) | Required, 1+ chars |
| Tags Field | Text Input | "Enter tags separated by space" placeholder | On blur: parse tags | Optional, array of strings |
| Publish Button | Button | "Publish Article" | On click: submit form | Disabled until required fields filled |
| Cancel Button | Button | "Cancel" | On click: navigate back to home | N/A |

**States to Handle**
- **Loading State:** Publish button shows spinner, inputs disabled
- **Error State:** Validation errors displayed above form
- **Success State:** User redirected to published article page
- **Empty State:** Form with empty fields, publish button disabled

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `POST /api/articles` |
| **Request Schema** | `{ "article": { "title": "string", "description": "string", "body": "string", "tagList": ["string"] } }` |
| **Response Schema** | `{ "article": { "slug": "string", "title": "string", "description": "string", "body": "string", "tagList": ["string"], "createdAt": "ISO8601", "updatedAt": "ISO8601", "favorited": false, "favoritesCount": 0, "author": { ... } } }` |
| **Authentication** | Required |
| **Frontend Route** | `/#/editor` |

**Data Model Requirements**
- Entity: Article
- Required Fields: title, description, body
- Optional Fields: tagList (array of strings)
- Auto-generated Fields: slug (from title), createdAt, updatedAt
- Relationships: One author (User), many comments, many favorites

**Validation Rules**
- Title is required and 1-255 characters
- Description is required and 1-500 characters
- Body is required and 1+ characters
- Tags are optional, array of strings
- Slug is auto-generated from title (lowercase, hyphenated)

---

**Acceptance Criteria**

- [ ] AC-1: Unauthenticated users cannot access editor page
- [ ] AC-2: Editor page displays form with title, description, body, tags fields
- [ ] AC-3: Submit button is disabled until required fields are filled
- [ ] AC-4: Submitting with empty title shows validation error
- [ ] AC-5: Submitting with empty description shows validation error
- [ ] AC-6: Submitting with empty body shows validation error
- [ ] AC-7: Submitting with valid data creates article
- [ ] AC-8: Article slug is auto-generated from title
- [ ] AC-9: User is redirected to published article page
- [ ] AC-10: Tags are properly saved and associated with article

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ004-01 | Create article with all fields | Positive | User authenticated | 1. Fill all fields 2. Click Publish | Article created, user redirected to article page |
| TC-REQ004-02 | Create article without tags | Positive | User authenticated | 1. Fill title, description, body 2. Leave tags empty 3. Click Publish | Article created without tags |
| TC-REQ004-03 | Empty title | Negative | User authenticated | 1. Leave title empty 2. Fill other fields 3. Click Publish | Validation error shown |
| TC-REQ004-04 | Empty description | Negative | User authenticated | 1. Fill title 2. Leave description empty 3. Fill body 4. Click Publish | Validation error shown |
| TC-REQ004-05 | Empty body | Negative | User authenticated | 1. Fill title and description 2. Leave body empty 3. Click Publish | Validation error shown |
| TC-REQ004-06 | Unauthenticated access | Negative | User not authenticated | 1. Navigate to editor URL | Redirected to login page |

---

### REQ-005: Edit Article

**User Story**  
As an article author, I want to edit my published article's content and tags, so that I can correct errors or update information.

**Priority:** P0  
**Dependencies:** REQ-004 (Article must exist)

---

**Detailed Description**

The article editor in edit mode allows article authors to modify their published articles. The editor loads the article's current data and allows updating title, description, body, and tags. Only the article author can access the edit view. Upon successful update, the user is redirected to the updated article page.

**Success State:** Article is updated and user is redirected to the article view page.

**Error State:** Validation errors are displayed or 403 error if user is not the author.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Article Editor Page (Edit Mode)**

**Affected Page(s):** Article Editor (`/#/editor/:slug`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Page Title | "New Article" | "Edit Article" | Distinguish edit from create mode |
| Form Data | Empty fields | Pre-populated with article data | Allow user to see and modify current values |
| Publish Button | "Publish Article" | "Update Article" | Clarify action is update, not create |
| Authorization | N/A | Check if user is article author | Prevent non-authors from editing |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Article Slug Display | Top of form | Text | Shows current article slug | Read-only, informational |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Edit form | User is article author | User is not author |
| 403 Error | User is not author | User is author |
| Form pre-population | Article data loaded | Article loading |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoints** | `GET /api/articles/:slug` (load), `PUT /api/articles/:slug` (update) |
| **Request Schema** | `{ "article": { "title": "string", "description": "string", "body": "string", "tagList": ["string"] } }` |
| **Response Schema** | `{ "article": { "slug": "string", "title": "string", ... } }` |
| **Authentication** | Required |
| **Frontend Route** | `/#/editor/:slug` |

**Validation Rules**
- Only article author can edit
- Title, description, body are required
- Slug may change if title is modified

---

**Acceptance Criteria**

- [ ] AC-1: Non-authors cannot access edit page (403 error)
- [ ] AC-2: Editor loads with article data pre-populated
- [ ] AC-3: Title field is editable
- [ ] AC-4: Description field is editable
- [ ] AC-5: Body field is editable
- [ ] AC-6: Tags field is editable
- [ ] AC-7: Submit button text is "Update Article"
- [ ] AC-8: Submitting updates the article
- [ ] AC-9: User is redirected to updated article page
- [ ] AC-10: Slug updates if title changes

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ005-01 | Edit article as author | Positive | User is article author | 1. Navigate to edit page 2. Modify title 3. Click Update | Article updated, user redirected to article |
| TC-REQ005-02 | Edit article as non-author | Negative | User is not article author | 1. Navigate to edit page | 403 Forbidden error displayed |
| TC-REQ005-03 | Update only body | Positive | User is article author | 1. Modify only body field 2. Click Update | Only body updated, other fields unchanged |
| TC-REQ005-04 | Title change updates slug | Positive | User is article author | 1. Change title 2. Click Update | Slug is regenerated from new title |

---

### REQ-006: Delete Article

**User Story**  
As an article author, I want to delete my published article, so that I can remove content I no longer want to share.

**Priority:** P0  
**Dependencies:** REQ-004 (Article must exist)

---

**Detailed Description**

Article authors can permanently delete their articles. A delete button appears only on articles the user authored. Clicking delete triggers a confirmation dialog before permanent deletion. Upon successful deletion, the user is redirected to the home page.

**Success State:** Article is deleted and user is redirected to home page.

**Error State:** 403 error if user is not the author.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Article Page**

**Affected Page(s):** Article View (`/#/article/:slug`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Article Banner | Edit button only | Add Delete button | Enable article deletion |
| Button Styling | Edit button green | Delete button red | Indicate destructive action |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Delete Button | Next to Edit button | Button | "Delete Article" text | On click: show confirmation modal |
| Confirmation Modal | Overlay | Modal | "Are you sure?" message | Confirm or Cancel options |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Delete Button | User is article author | User is not author |
| Confirmation Modal | Delete button clicked | User cancels or confirms |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `DELETE /api/articles/:slug` |
| **Request Schema** | N/A (DELETE request, no body) |
| **Response Schema** | Empty or status code 200 |
| **Authentication** | Required |
| **Frontend Route** | `/#/article/:slug` |

---

**Acceptance Criteria**

- [ ] AC-1: Delete button shown only to article author
- [ ] AC-2: Clicking Delete shows confirmation dialog
- [ ] AC-3: Confirming deletion calls DELETE endpoint
- [ ] AC-4: Article is removed from database
- [ ] AC-5: User is redirected to home page after deletion
- [ ] AC-6: Non-authors cannot delete articles (403 error)
- [ ] AC-7: Cancelled deletion does not delete article

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ006-01 | Delete article as author | Positive | User is article author | 1. Click Delete 2. Confirm in modal | Article deleted, user redirected to home |
| TC-REQ006-02 | Cancel deletion | Positive | User is article author | 1. Click Delete 2. Click Cancel | Article not deleted, modal closes |
| TC-REQ006-03 | Delete as non-author | Negative | User is not author | 1. Try to access delete endpoint | 403 Forbidden error |

---

### REQ-007: List Global Articles

**User Story**  
As a user, I want to see a paginated list of all published articles, optionally filtered by tag or author, so that I can discover and browse content.

**Priority:** P0  
**Dependencies:** REQ-004 (Articles must exist)

---

**Detailed Description**

The home page displays a paginated list of all published articles sorted by most recent first. Users can filter articles by tag or author using query parameters. The list shows article previews with title, description, author info, publication date, favorite count, and tags. Pagination controls allow navigation between pages (default 20 articles per page).

**Success State:** Articles are displayed with pagination controls.

**Error State:** Empty state message if no articles match filters.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Home Page**

**Affected Page(s):** Home (`/#/`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Feed Toggle | Tabs area | Add filter parameters | Support tag/author filtering |
| Article List | Static list | Paginated list | Handle large article counts |
| Pagination | Basic pagination | Numbered pagination | Navigate between pages |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Pagination Controls | Below article list | Navigation | Page numbers and prev/next | Click to navigate pages |
| Active Page Indicator | Pagination | Styling | Highlight current page | CSS class "active" |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Pagination | Articles > 20 | Articles <= 20 |
| Empty Message | No articles found | Articles exist |
| Tag Filter Tab | Tag clicked | Tag not selected |
| Author Filter | Author parameter set | No author filter |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `GET /api/articles?limit=20&offset=0&tag=&author=&favorited=` |
| **Query Parameters** | limit (default 20), offset (default 0), tag, author, favorited |
| **Response Schema** | `{ "articles": [...], "articlesCount": number }` |
| **Authentication** | Optional |
| **Frontend Route** | `/#/?tab=global&page=1` |

**Validation Rules**
- Limit must be 1-100
- Offset must be >= 0
- Tag, author, favorited are optional filters

---

**Acceptance Criteria**

- [ ] AC-1: Home page displays list of articles
- [ ] AC-2: Articles are sorted by most recent first
- [ ] AC-3: Each article shows title, description, author, date, favorite count
- [ ] AC-4: Pagination shows when articles > 20
- [ ] AC-5: Clicking page number loads that page
- [ ] AC-6: Filter by tag works correctly
- [ ] AC-7: Filter by author works correctly
- [ ] AC-8: Empty state shown when no articles match filters
- [ ] AC-9: Current page is highlighted in pagination

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ007-01 | View global feed | Positive | Articles exist | 1. Navigate to home | Articles displayed sorted by date |
| TC-REQ007-02 | Pagination | Positive | 50+ articles exist | 1. Navigate to page 2 | Page 2 articles displayed |
| TC-REQ007-03 | Filter by tag | Positive | Articles with tag exist | 1. Click tag | Only articles with tag shown |
| TC-REQ007-04 | Filter by author | Positive | Articles by author exist | 1. Click author name | Only articles by author shown |
| TC-REQ007-05 | Empty results | Positive | No articles match filter | 1. Filter with no results | "No articles are here" message |

---

### REQ-008: View Personalized Feed

**User Story**  
As an authenticated user, I want to see a personalized feed of articles from users I follow, so that I can stay updated on content from people I'm interested in.

**Priority:** P1  
**Dependencies:** REQ-002 (User must be logged in), REQ-006 (Follow feature)

---

**Detailed Description**

Authenticated users can view a personalized feed showing only articles from users they follow. This feed is paginated like the global feed and appears as a tab on the home page. If the user follows no one, the feed is empty with a message encouraging them to follow users.

**Success State:** Personalized feed displays articles from followed users.

**Error State:** Empty state if user follows no one.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Home Page**

**Affected Page(s):** Home (`/#/`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Feed Toggle Tabs | Global Feed only | Add "Your Feed" tab | Show personalized feed |
| Tab Visibility | Always visible | Show only when authenticated | Personalized feed requires auth |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Your Feed Tab | Feed toggle | Tab | "Your Feed" text | Click to show personalized feed |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Your Feed Tab | User authenticated | User not authenticated |
| Your Feed Content | Your Feed tab active | Global Feed tab active |
| Empty Message | User follows no one | User follows users |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `GET /api/articles/feed?limit=20&offset=0` |
| **Query Parameters** | limit (default 20), offset (default 0) |
| **Response Schema** | `{ "articles": [...], "articlesCount": number }` |
| **Authentication** | Required |
| **Frontend Route** | `/#/?tab=feed` |

---

**Acceptance Criteria**

- [ ] AC-1: "Your Feed" tab visible only to authenticated users
- [ ] AC-2: Clicking "Your Feed" loads personalized feed
- [ ] AC-3: Feed shows only articles from followed users
- [ ] AC-4: Feed is paginated like global feed
- [ ] AC-5: Empty message shown if user follows no one
- [ ] AC-6: Unauthenticated users cannot access feed endpoint

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ008-01 | View personalized feed | Positive | User authenticated and follows users | 1. Click "Your Feed" tab | Feed shows articles from followed users |
| TC-REQ008-02 | Empty feed | Positive | User authenticated but follows no one | 1. Click "Your Feed" tab | "No articles are here" message |
| TC-REQ008-03 | Unauthenticated access | Negative | User not authenticated | 1. Try to access feed endpoint | 401 Unauthorized error |

---

### REQ-009: Add Comment

**User Story**  
As an authenticated user, I want to add comments to articles, so that I can engage with and provide feedback on published content.

**Priority:** P1  
**Dependencies:** REQ-002 (User must be logged in), REQ-003 (Article must exist)

---

**Detailed Description**

Authenticated users can post comments on articles. A comment form appears at the bottom of the article with a textarea for comment body. Upon submission, the comment is added to the article and displayed in the comments section. Unauthenticated users see a message prompting them to sign in.

**Success State:** Comment is posted and appears in the comments section.

**Error State:** Validation error if comment body is empty.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Article Page**

**Affected Page(s):** Article View (`/#/article/:slug`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Comments Section | Display only | Add comment form for authenticated users | Enable commenting |
| Comment Form | N/A | Add textarea and submit button | Allow users to compose comments |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Comment Form | Top of comments section | Form | Textarea with submit button | Post button submits comment |
| Comment Textarea | Comment form | Textarea | "Write a comment..." placeholder | On blur: validate not empty |
| Post Comment Button | Comment form | Button | "Post Comment" text | On click: submit form |
| Sign In Prompt | Comment section | Text | "Sign in or sign up to add comments" | Link to login page |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Comment Form | User authenticated | User not authenticated |
| Sign In Prompt | User not authenticated | User authenticated |
| Post Button | Textarea not empty | Textarea empty |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `POST /api/articles/:slug/comments` |
| **Request Schema** | `{ "comment": { "body": "string" } }` |
| **Response Schema** | `{ "comment": { "id": number, "body": "string", "createdAt": "ISO8601", "updatedAt": "ISO8601", "author": { ... } } }` |
| **Authentication** | Required |
| **Frontend Route** | `/#/article/:slug` |

**Validation Rules**
- Comment body is required and must not be empty
- Comment body must be 1+ characters

---

**Acceptance Criteria**

- [ ] AC-1: Comment form visible only to authenticated users
- [ ] AC-2: Unauthenticated users see sign in prompt
- [ ] AC-3: Submitting empty comment shows validation error
- [ ] AC-4: Submitting valid comment posts it
- [ ] AC-5: Posted comment appears in comments section
- [ ] AC-6: Comment shows author, date, and body
- [ ] AC-7: Post button is disabled until comment entered

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ009-01 | Post comment | Positive | User authenticated | 1. Enter comment 2. Click Post | Comment posted and displayed |
| TC-REQ009-02 | Empty comment | Negative | User authenticated | 1. Click Post without entering text | Validation error shown |
| TC-REQ009-03 | Unauthenticated | Positive | User not authenticated | 1. View article | Sign in prompt shown instead of form |

---

### REQ-010: Delete Comment

**User Story**  
As a comment author, I want to delete my comments, so that I can remove comments I no longer want to display.

**Priority:** P1  
**Dependencies:** REQ-009 (Comment must exist)

---

**Detailed Description**

Comment authors can delete their comments. A delete button (trash icon) appears next to each comment only for the comment's author. Clicking delete removes the comment from the article.

**Success State:** Comment is deleted and removed from display.

**Error State:** 403 error if user is not the comment author.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Article Page**

**Affected Page(s):** Article View (`/#/article/:slug`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Comment Display | Author and date only | Add delete button | Enable comment deletion |
| Delete Button | N/A | Trash icon button | Indicate destructive action |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Delete Comment Button | Comment footer | Button | Trash icon | On click: delete comment |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Delete Button | User is comment author | User is not author |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `DELETE /api/articles/:slug/comments/:id` |
| **Request Schema** | N/A (DELETE request) |
| **Response Schema** | Empty or status code 200 |
| **Authentication** | Required |
| **Frontend Route** | `/#/article/:slug` |

---

**Acceptance Criteria**

- [ ] AC-1: Delete button shown only to comment author
- [ ] AC-2: Clicking delete removes comment
- [ ] AC-3: Comment disappears from display
- [ ] AC-4: Non-authors cannot delete comments (403 error)

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ010-01 | Delete comment | Positive | User is comment author | 1. Click delete button | Comment deleted and removed |
| TC-REQ010-02 | Delete as non-author | Negative | User is not author | 1. Try to delete | 403 Forbidden error |

---

### REQ-011: Favorite Article

**User Story**  
As an authenticated user, I want to favorite articles, so that I can save articles for later reading and keep track of content I find valuable.

**Priority:** P1  
**Dependencies:** REQ-002 (User must be logged in), REQ-003 (Article must exist)

---

**Detailed Description**

Authenticated users can favorite articles by clicking a heart button on the article page or in article previews. The button shows the current favorite count and toggles between favorited and unfavorited states. Favorited articles are saved to the user's profile.

**Success State:** Article is favorited and button state updates.

**Error State:** 401 error if user is not authenticated.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Article Page and Article Preview Cards**

**Affected Page(s):** Article View (`/#/article/:slug`), Home Page (`/#/`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Article Banner | No favorite button | Add favorite button with count | Enable favoriting |
| Article Preview Cards | No favorite button | Add favorite button with count | Enable favoriting from list |
| Button Styling | N/A | Heart icon, filled when favorited | Visual feedback |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Favorite Button | Article banner, preview cards | Button | Heart icon with count | On click: toggle favorite status |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Favorite Button | Always visible | N/A |
| Filled Heart | Article is favorited | Article not favorited |
| Outline Heart | Article not favorited | Article is favorited |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoints** | `POST /api/articles/:slug/favorite`, `DELETE /api/articles/:slug/favorite` |
| **Request Schema** | N/A (POST/DELETE requests) |
| **Response Schema** | `{ "article": { ... } }` (returns updated article with new favorited status) |
| **Authentication** | Required |
| **Frontend Route** | `/#/article/:slug`, `/#/` |

---

**Acceptance Criteria**

- [ ] AC-1: Favorite button visible on article page
- [ ] AC-2: Favorite button visible on article preview cards
- [ ] AC-3: Clicking favorite toggles favorited state
- [ ] AC-4: Heart icon fills when favorited
- [ ] AC-5: Favorite count updates
- [ ] AC-6: Unauthenticated users cannot favorite (401 error)
- [ ] AC-7: Favorited status persists across page reloads

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ011-01 | Favorite article | Positive | User authenticated | 1. Click favorite button | Article favorited, heart filled, count increased |
| TC-REQ011-02 | Unfavorite article | Positive | Article is favorited | 1. Click favorite button | Article unfavorited, heart outline, count decreased |
| TC-REQ011-03 | Unauthenticated | Negative | User not authenticated | 1. Try to favorite | 401 Unauthorized error |

---

### REQ-012: Follow User

**User Story**  
As an authenticated user, I want to follow other users, so that I can see their articles in my personalized feed and stay updated on their content.

**Priority:** P1  
**Dependencies:** REQ-002 (User must be logged in), REQ-004 (Profile page must exist)

---

**Detailed Description**

Authenticated users can follow other users from their profile pages. A follow button appears on user profiles (except the user's own profile). Clicking follow adds the user to the follower's following list. The button toggles between follow and unfollow states.

**Success State:** User is followed and button state updates.

**Error State:** 401 error if user is not authenticated, 403 if trying to follow own profile.

---

**UI/UX Specification**

**B) Modifies Existing Page/View: Profile Page**

**Affected Page(s):** Profile (`/#/profile/:username`)

**Modifications Required**

| Location | Current State | Required Change | Reason |
|----------|---------------|-----------------|--------|
| Profile Header | No follow button | Add follow/unfollow button | Enable following |
| Button Visibility | Always visible | Hide for own profile | Prevent self-following |

**New UI Elements to Add**

| Element | Location | Type | Description | Behavior |
|---------|----------|------|-------------|----------|
| Follow Button | Profile header | Button | "Follow" or "Unfollow" text | On click: toggle follow status |

**Conditional Display Logic**

| Element | Show When | Hide When |
|---------|-----------|-----------|
| Follow Button | Viewing other user's profile | Viewing own profile |
| "Follow" Text | User not followed | User is followed |
| "Unfollow" Text | User is followed | User not followed |

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoints** | `POST /api/profiles/:username/follow`, `DELETE /api/profiles/:username/follow` |
| **Request Schema** | N/A (POST/DELETE requests) |
| **Response Schema** | `{ "profile": { "username": "string", "bio": "string", "image": "string", "following": boolean } }` |
| **Authentication** | Required |
| **Frontend Route** | `/#/profile/:username` |

---

**Acceptance Criteria**

- [ ] AC-1: Follow button visible on other users' profiles
- [ ] AC-2: Follow button hidden on own profile
- [ ] AC-3: Clicking follow toggles following state
- [ ] AC-4: Button text changes between "Follow" and "Unfollow"
- [ ] AC-5: Following status persists across page reloads
- [ ] AC-6: Unauthenticated users cannot follow (401 error)

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ012-01 | Follow user | Positive | User authenticated, viewing other profile | 1. Click Follow | User followed, button shows "Unfollow" |
| TC-REQ012-02 | Unfollow user | Positive | User is following | 1. Click Unfollow | User unfollowed, button shows "Follow" |
| TC-REQ012-03 | Own profile | Positive | Viewing own profile | 1. View profile | Follow button not visible |
| TC-REQ012-04 | Unauthenticated | Negative | User not authenticated | 1. Try to follow | 401 Unauthorized error |

---

### REQ-013: View Profile

**User Story**  
As a user, I want to view user profiles showing their bio, image, and articles, so that I can learn about other users and discover their content.

**Priority:** P0  
**Dependencies:** None

---

**Detailed Description**

User profiles display public information including username, bio, profile image, and a list of the user's published articles. Users can also view a user's favorited articles on a separate tab. The profile page shows follow/unfollow buttons for other users' profiles.

**Success State:** Profile information and articles are displayed.

**Error State:** 404 if user doesn't exist.

---

**UI/UX Specification**

**A) New Page/View: Profile Page**

**Page Overview**
- **Route:** `/#/profile/:username`
- **Page Title:** "[Username] - Conduit"
- **Access:** Public
- **Parent Layout:** Header (dynamic), Footer

**Page Layout Structure**

```
┌─────────────────────────────────────────────┐
│            NAVBAR (Dynamic)                 │
├─────────────────────────────────────────────┤
│                                             │
│            PROFILE HEADER                   │
│  ┌─────────────────────────────────────┐   │
│  │  [Profile Image]                    │   │
│  │  [Username]                         │   │
│  │  [Bio]                              │   │
│  │  [Follow/Unfollow button] (if other)│   │
│  └─────────────────────────────────────┘   │
│                                             │
│            ARTICLE TABS                     │
│  ┌─────────────────────────────────────┐   │
│  │  [My Articles] [Favorited Articles] │   │
│  │  (or just [Articles] if viewing)    │   │
│  └─────────────────────────────────────┘   │
│                                             │
│            ARTICLE LIST                     │
│  [Article preview cards...]                │
│  [Pagination]                              │
│                                             │
├─────────────────────────────────────────────┤
│                  FOOTER                     │
└─────────────────────────────────────────────┘
```

**UI Elements Inventory**

| Element | Type | Description | Behavior | Validation |
|---------|------|-------------|----------|------------|
| Profile Image | Image | User's profile picture | Static | N/A |
| Username | Heading | User's username | Static | N/A |
| Bio | Text | User's bio | Static | N/A |
| Follow Button | Button | "Follow" or "Unfollow" | On click: toggle follow | Only for other users |
| My Articles Tab | Tab | "My Articles" text | On click: show user's articles | N/A |
| Favorited Tab | Tab | "Favorited Articles" text | On click: show favorited articles | N/A |
| Article List | List | Article preview cards | Static | N/A |
| Pagination | Navigation | Page numbers | On click: navigate pages | N/A |

**States to Handle**
- **Loading State:** Profile skeleton/spinner
- **Error State:** "User not found" if 404
- **Own Profile State:** No follow button, show edit settings link
- **Other Profile State:** Show follow button
- **Empty Articles State:** "No articles" message
- **Empty Favorites State:** "No favorited articles" message

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoints** | `GET /api/profiles/:username`, `GET /api/articles?author=:username`, `GET /api/articles?favorited=:username` |
| **Request Schema** | N/A (GET requests) |
| **Response Schema** | Profile object, Articles array |
| **Authentication** | Optional |
| **Frontend Route** | `/#/profile/:username`, `/#/profile/:username/favorites` |

---

**Acceptance Criteria**

- [ ] AC-1: Profile page displays username, bio, and image
- [ ] AC-2: User's published articles are listed
- [ ] AC-3: Favorited articles tab shows favorited articles
- [ ] AC-4: Follow button visible for other users' profiles
- [ ] AC-5: Follow button hidden for own profile
- [ ] AC-6: 404 shown if user doesn't exist
- [ ] AC-7: Articles are paginated

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ013-01 | View user profile | Positive | User exists | 1. Navigate to profile | Profile info and articles displayed |
| TC-REQ013-02 | View own profile | Positive | User authenticated | 1. Navigate to own profile | No follow button, edit settings link visible |
| TC-REQ013-03 | View favorited articles | Positive | User has favorited articles | 1. Click Favorited tab | Favorited articles displayed |
| TC-REQ013-04 | User not found | Negative | User doesn't exist | 1. Navigate to non-existent profile | 404 error displayed |

---

### REQ-014: Edit Profile

**User Story**  
As an authenticated user, I want to edit my profile information including email, username, bio, and profile image, so that I can keep my profile up to date.

**Priority:** P1  
**Dependencies:** REQ-002 (User must be logged in)

---

**Detailed Description**

The settings page allows authenticated users to update their profile information. Users can change email, username, password, bio, and profile image URL. Upon successful update, the changes are persisted and the user sees a confirmation.

**Success State:** Profile information is updated.

**Error State:** Validation errors for duplicate email/username or invalid data.

---

**UI/UX Specification**

**A) New Page/View: Settings Page**

**Page Overview**
- **Route:** `/#/settings`
- **Page Title:** "Settings - Conduit"
- **Access:** Authenticated only
- **Parent Layout:** Header (authenticated), Footer

**Page Layout Structure**

```
┌─────────────────────────────────────────────┐
│            NAVBAR (Authenticated)           │
├─────────────────────────────────────────────┤
│                                             │
│            SETTINGS CONTAINER               │
│  ┌─────────────────────────────────────┐   │
│  │  Your Settings                      │   │
│  │                                     │   │
│  │  URL of profile picture:            │   │
│  │  [________________]                 │   │
│  │                                     │   │
│  │  Username: [________________]       │   │
│  │  Email: [________________]          │   │
│  │  Bio: [________________]            │   │
│  │  Password: [________________]       │   │
│  │                                     │   │
│  │  [Update Settings] [Logout]         │   │
│  └─────────────────────────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│                  FOOTER                     │
└─────────────────────────────────────────────┘
```

**UI Elements Inventory**

| Element | Type | Description | Behavior | Validation |
|---------|------|-------------|----------|------------|
| Image URL Field | Text Input | Profile picture URL | On blur: validate URL | Valid URL format |
| Username Field | Text Input | Current username | On blur: validate uniqueness | Required, unique |
| Email Field | Text Input | Current email | On blur: validate format | Required, valid email, unique |
| Bio Field | Textarea | User's bio | On blur: validate length | Optional, max 500 chars |
| Password Field | Password Input | New password | On blur: validate strength | Optional, 8+ chars if provided |
| Update Button | Button | "Update Settings" | On click: submit form | Disabled until valid |
| Logout Button | Button | "Logout" | On click: clear token and redirect | N/A |

**States to Handle**
- **Loading State:** Submit button shows spinner
- **Error State:** Validation errors displayed
- **Success State:** Settings updated, confirmation shown
- **Logout State:** Token cleared, user redirected to home

---

**Technical Specifications**

| Aspect | Specification |
|--------|---------------|
| **API Endpoint** | `PUT /api/user` |
| **Request Schema** | `{ "user": { "email": "string", "username": "string", "password": "string", "bio": "string", "image": "string" } }` |
| **Response Schema** | `{ "user": { "email": "string", "token": "string", "username": "string", "bio": "string", "image": "string" } }` |
| **Authentication** | Required |
| **Frontend Route** | `/#/settings` |

**Validation Rules**
- Email must be unique (if changed)
- Username must be unique (if changed)
- Password must be 8+ characters (if provided)
- Bio must be 0-500 characters
- Image must be valid URL format

---

**Acceptance Criteria**

- [ ] AC-1: Unauthenticated users cannot access settings
- [ ] AC-2: Settings page displays current user information
- [ ] AC-3: User can update email
- [ ] AC-4: User can update username
- [ ] AC-5: User can update bio
- [ ] AC-6: User can update profile image URL
- [ ] AC-7: User can update password
- [ ] AC-8: Duplicate email shows error
- [ ] AC-9: Duplicate username shows error
- [ ] AC-10: Logout button clears token and redirects
- [ ] AC-11: Updated information persists

---

**Test Cases**

| Test ID | Scenario | Type | Preconditions | Test Steps | Expected Result |
|---------|----------|------|---------------|------------|-----------------|
| TC-REQ014-01 | Update profile | Positive | User authenticated | 1. Change bio 2. Click Update | Bio updated, confirmation shown |
| TC-REQ014-02 | Duplicate email | Negative | User authenticated | 1. Change to existing email 2. Click Update | Error message shown |
| TC-REQ014-03 | Logout | Positive | User authenticated | 1. Click Logout | Token cleared, user redirected to home |
| TC-REQ014-04 | Update password | Positive | User authenticated | 1. Enter new password 2. Click Update | Password updated |

---

## Global UI Components & Layout

### 7.1 Application Shell

The application follows a standard three-section layout used across all pages:

```
┌─────────────────────────────────────────────┐
│                 NAVBAR                      │
│  [Logo] [Nav Links...]      [User Actions]  │
├─────────────────────────────────────────────┤
│                                             │
│              PAGE CONTENT                   │
│                                             │
├─────────────────────────────────────────────┤
│                 FOOTER                      │
└─────────────────────────────────────────────┘
```

### 7.2 Shared UI Elements

| Element | Description | Used In | Variants |
|---------|-------------|---------|----------|
| **Navbar** | Top navigation bar with logo and links | All pages | Guest / Authenticated |
| **Article Card** | Preview of article with title, description, author, date, favorite count | Home, Profile | With/without edit/delete buttons |
| **Pagination** | Page navigation controls | Home, Profile, Feed | Numbered pages with prev/next |
| **Comment Card** | Comment display with author, date, body | Article | With/without delete button |
| **User Profile Card** | User info with image, username, bio | Profile, Article | With/without follow button |
| **Tag Pill** | Tag display as small pill | Home, Article | Clickable / Static |
| **Error Message** | Error notification | Forms | Inline / Toast |
| **Loading Spinner** | Loading indicator | All async operations | N/A |

### 7.3 Navigation States

| User State | Visible Nav Items | Hidden Nav Items |
|------------|-------------------|------------------|
| **Guest** | Home, Sign in, Sign up | New Article, Settings, Profile |
| **Authenticated** | Home, New Article, Settings, Profile | Sign in, Sign up |

**Navbar Structure (Guest)**
```
┌─────────────────────────────────────────────┐
│ [Conduit Logo] [Home] [Sign in] [Sign up]  │
└─────────────────────────────────────────────┘
```

**Navbar Structure (Authenticated)**
```
┌──────────────────────────────────────────────────────────────┐
│ [Conduit Logo] [Home] [New Article] [Settings] [Profile]    │
└──────────────────────────────────────────────────────────────┘
```

---

## Non-Functional Requirements

### Performance
- API response times should be under 500ms for typical requests
- Article lists should load within 1 second
- Frontend should support smooth pagination with minimal loading time

### Security
- **Authentication:** JWT tokens used for stateless authentication
- **Token Storage:** Tokens stored in localStorage (client-side)
- **Token Transmission:** Tokens sent in Authorization header: `Authorization: Token <jwt>`
- **Password Security:** Passwords must be hashed on the server (bcrypt or similar)
- **CORS:** Backend must handle CORS properly for cross-origin requests

### Data Integrity
- **Unique Constraints:** Username and email must be unique per user
- **Required Fields:** Title, description, body for articles; body for comments
- **Relationships:** Foreign key constraints for user-article, user-comment relationships
- **Slug Generation:** Article slugs must be unique and auto-generated from title

### API Standards
- **RESTful Conventions:** Standard HTTP methods (GET, POST, PUT, DELETE)
- **JSON Format:** All requests and responses use JSON
- **Status Codes:** Proper HTTP status codes (200, 201, 400, 401, 403, 404, 422)
- **Error Format:** Consistent error response format with error messages

---

## Data Requirements

### 9.1 Entity-Relationship Overview

The Conduit application uses the following data entities and relationships:

**User** - Represents a registered user account with authentication credentials and profile information.

**Article** - Represents a published article with content, metadata, and associations to author, comments, and favorites.

**Comment** - Represents a comment on an article, associated with a user and article.

**Tag** - Represents a category tag used to organize articles.

**Favorite** - Junction entity representing the relationship between users and favorited articles (many-to-many).

**Follow** - Junction entity representing the relationship between users (followers and following) (many-to-many).

### 9.2 Data Dictionary

| Entity | Field | Type | Constraints | Description |
|--------|-------|------|-------------|-------------|
| **User** | id | Integer | Primary Key, Auto-increment | Unique user identifier |
| | username | String | Unique, Required, 3-20 chars | Display name for user |
| | email | String | Unique, Required, Valid format | User's email address |
| | password | String | Required, Hashed | User's password (bcrypt) |
| | bio | String | Optional, Max 500 chars | User's biography |
| | image | String | Optional, Valid URL | User's profile picture URL |
| | createdAt | Timestamp | Auto-set | Account creation timestamp |
| | updatedAt | Timestamp | Auto-set | Last profile update timestamp |
| **Article** | id | Integer | Primary Key, Auto-increment | Unique article identifier |
| | slug | String | Unique, Required, URL-safe | URL-friendly article identifier |
| | title | String | Required, 1-255 chars | Article title |
| | description | String | Required, 1-500 chars | Article description/summary |
| | body | String | Required, 1+ chars | Article content (markdown) |
| | authorId | Integer | Foreign Key to User | Article author |
| | createdAt | Timestamp | Auto-set | Article creation timestamp |
| | updatedAt | Timestamp | Auto-set | Last article update timestamp |
| **ArticleTag** | articleId | Integer | Foreign Key to Article | Reference to article |
| | tagName | String | Foreign Key to Tag | Reference to tag |
| **Tag** | name | String | Primary Key, Unique | Tag name |
| **Comment** | id | Integer | Primary Key, Auto-increment | Unique comment identifier |
| | body | String | Required, 1+ chars | Comment text |
| | authorId | Integer | Foreign Key to User | Comment author |
| | articleId | Integer | Foreign Key to Article | Article being commented on |
| | createdAt | Timestamp | Auto-set | Comment creation timestamp |
| | updatedAt | Timestamp | Auto-set | Last comment update timestamp |
| **Favorite** | userId | Integer | Foreign Key to User | User who favorited |
| | articleId | Integer | Foreign Key to Article | Favorited article |
| **Follow** | followerId | Integer | Foreign Key to User | User doing the following |
| | followingId | Integer | Foreign Key to User | User being followed |

---

## API Specification Summary

Consolidated endpoint reference table for all backend API operations:

| Method | Endpoint | Auth Required | Description | Request Body | Response |
|--------|----------|---------------|-------------|--------------|----------|
| **POST** | `/api/users` | No | Register new user | `{ "user": { "username", "email", "password" } }` | User object with token |
| **POST** | `/api/users/login` | No | Authenticate user | `{ "user": { "email", "password" } }` | User object with token |
| **GET** | `/api/user` | Yes | Get current user | - | User object |
| **PUT** | `/api/user` | Yes | Update current user | `{ "user": { "email", "username", "password", "bio", "image" } }` | Updated User object |
| **GET** | `/api/profiles/:username` | Optional | Get user profile | - | Profile object |
| **POST** | `/api/profiles/:username/follow` | Yes | Follow user | - | Updated Profile object |
| **DELETE** | `/api/profiles/:username/follow` | Yes | Unfollow user | - | Updated Profile object |
| **GET** | `/api/articles` | Optional | List articles | Query: limit, offset, tag, author, favorited | Articles array + count |
| **GET** | `/api/articles/feed` | Yes | Get personalized feed | Query: limit, offset | Articles array + count |
| **GET** | `/api/articles/:slug` | Optional | Get single article | - | Single Article object |
| **POST** | `/api/articles` | Yes | Create article | `{ "article": { "title", "description", "body", "tagList" } }` | Created Article object |
| **PUT** | `/api/articles/:slug` | Yes | Update article | `{ "article": { "title", "description", "body" } }` | Updated Article object |
| **DELETE** | `/api/articles/:slug` | Yes | Delete article | - | Empty response (200) |
| **POST** | `/api/articles/:slug/comments` | Yes | Add comment | `{ "comment": { "body" } }` | Created Comment object |
| **GET** | `/api/articles/:slug/comments` | Optional | Get comments | - | Comments array |
| **DELETE** | `/api/articles/:slug/comments/:id` | Yes | Delete comment | - | Empty response (200) |
| **POST** | `/api/articles/:slug/favorite` | Yes | Favorite article | - | Updated Article object |
| **DELETE** | `/api/articles/:slug/favorite` | Yes | Unfavorite article | - | Updated Article object |
| **GET** | `/api/tags` | No | Get all tags | - | Tags array |

---

## Frontend Routes Summary

| Route | View/Component | Auth Required | Description | Key UI Elements |
|-------|----------------|---------------|-------------|-----------------|
| `/` | Home | No | Global feed with tags and articles | Feed tabs, article list, tag sidebar, pagination |
| `/login` | Login | No | User authentication | Email input, password input, submit button, sign up link |
| `/register` | Register | No | New user registration | Username input, email input, password input, submit button, sign in link |
| `/settings` | Settings | Yes | User profile settings | Email input, username input, bio textarea, image URL input, password input, update button, logout button |
| `/editor` | Editor | Yes | Create new article | Title input, description input, body textarea, tags input, publish button |
| `/editor/:slug` | Editor | Yes | Edit existing article | Pre-populated form fields, update button |
| `/article/:slug` | Article | No | View article and comments | Article content, comments section, comment form (if authenticated), favorite/edit/delete buttons |
| `/profile/:username` | Profile | No | View user profile and articles | User info, article tabs, article list, follow button (if not own profile) |
| `/profile/:username/favorites` | Profile | No | View user's favorited articles | User info, favorited articles list, pagination |

---

## Dependencies & Assumptions

### Assumptions

- **Frontend Framework:** Any modern frontend framework can be used as long as it implements the specified routes and API contracts
- **Backend Technology:** Any backend technology can be used as long as it implements the specified API endpoints and response formats
- **Database:** A relational database is assumed for data persistence
- **Authentication:** JWT tokens are the standard authentication mechanism; session/cookie-based auth is possible but not the default
- **Markdown Support:** Frontend is responsible for rendering markdown to HTML (backend stores markdown)
- **CORS:** Backend is assumed to handle CORS properly for cross-origin requests from frontend
- **Timestamps:** All timestamps use ISO 8601 format (e.g., "2016-02-18T03:22:56.637Z")
- **Slug Generation:** Backend auto-generates article slugs from titles; frontend uses slugs for routing

### Dependencies

- **External Libraries:** Frontend may use markdown rendering libraries (e.g., marked.js, markdown-it)
- **Bootstrap 4 Theme:** Conduit uses a custom Bootstrap 4 theme available at `//demo.productionready.io/main.css`
- **Ionicon Icons:** Icon library available at `//code.ionicframework.com/ionicons/2.0.1/css/ionicons.min.css`
- **Google Fonts:** Fonts available from Google Fonts API

### Open Questions

- **Image Upload:** Should users be able to upload profile images or only provide URLs?
- **Comment Editing:** Should users be able to edit comments after posting?
- **Article Drafts:** Should users be able to save article drafts before publishing?
- **Notifications:** Should users receive notifications for follows, comments, or favorites?
- **Search:** Should there be a full-text search feature for articles?
- **Rate Limiting:** Should API endpoints have rate limiting?
- **Caching:** Should article lists be cached for performance?

---

## Appendices

### Appendix A: Glossary

**Slug** - A URL-friendly identifier for articles, auto-generated from the article title by converting to lowercase and replacing spaces with hyphens.

**JWT (JSON Web Token)** - A stateless authentication token containing encoded user information, used for authenticating API requests.

**Feed** - A personalized list of articles from users the current user follows (personalized feed) or all articles (global feed).

**Favorite** - An article saved by a user for later reference; users can view their favorited articles on their profile.

**Follow** - A relationship where one user subscribes to another user's articles; followed users' articles appear in the follower's personalized feed.

**Markdown** - A lightweight markup language used for article content; supports formatting like bold, italics, links, lists, and code blocks.

**CORS (Cross-Origin Resource Sharing)** - A mechanism allowing requests from frontend to backend across different origins (domains/ports).

**RESTful API** - An API design pattern using standard HTTP methods (GET, POST, PUT, DELETE) on resource endpoints.

**Pagination** - Breaking a large list of items into smaller pages for easier browsing and reduced data transfer.

**Profile** - A user's public information including username, bio, image, and published articles.

### Appendix B: Reference Links

- **Official Documentation:** https://docs.realworld.show
- **GitHub Repository:** https://github.com/gothinkster/realworld
- **Bootstrap 4 Theme:** https://demo.productionready.io/main.css
- **Ionicon Icons:** https://code.ionicframework.com/ionicons/2.0.1/css/ionicons.min.css
- **Google Fonts:** https://fonts.googleapis.com

### Appendix C: Page Wireframe Index

Cross-reference of all pages with their primary requirement IDs:

| Page | Route | Primary REQ-ID | Related REQ-IDs |
|------|-------|----------------|-----------------|
| Home | `/` | REQ-007 | REQ-008, REQ-013, REQ-021 |
| Login | `/login` | REQ-002 | REQ-001 |
| Register | `/register` | REQ-001 | REQ-002 |
| Settings | `/settings` | REQ-014 | REQ-003 |
| Article Editor (Create) | `/editor` | REQ-004 | REQ-021 |
| Article Editor (Edit) | `/editor/:slug` | REQ-005 | REQ-004 |
| Article View | `/article/:slug` | REQ-003 | REQ-006, REQ-009, REQ-010, REQ-011 |
| Profile | `/profile/:username` | REQ-013 | REQ-012, REQ-016 |
| Profile Favorites | `/profile/:username/favorites` | REQ-013 | REQ-016 |

---

## Document Completion Checklist

- [x] All API endpoints documented
- [x] All frontend routes covered
- [x] All data entities defined
- [x] All validation rules captured
- [x] All user types addressed
- [x] All pages/views fully described with UI elements
- [x] All page modifications clearly specified
- [x] User stories with detailed specifications
- [x] Technical specifications for each feature
- [x] Test cases for critical scenarios
- [x] Global UI components documented
- [x] Non-functional requirements specified
- [x] Data dictionary with constraints
- [x] Error handling specifications
- [x] Authentication flow documented
- [x] Traceability to source documentation

---

**End of Product Requirements Document**

This PRD provides a comprehensive specification for implementing the RealWorld Conduit application. It enables developers and AI agents to build a complete, fully-featured blogging platform without requiring reference to the original documentation. All requirements are derived from the official RealWorld specification at https://docs.realworld.show.


---

## Frontend HTML Templates & Styling

The Conduit application uses a standardized HTML template structure and Bootstrap 4 theme to ensure consistent UI/UX across all implementations. This section provides detailed specifications for all frontend templates.

### Head Section

Every page must include the following metadata and resource links in the `<head>` element:

- Character encoding: UTF-8
- Title: "Conduit"
- Ionicon icons CDN: `//code.ionicframework.com/ionicons/2.0.1/css/ionicons.min.css`
- Google Fonts: Titillium Web (700), Source Serif Pro (400, 700), Merriweather Sans (400, 700), Source Sans Pro (300, 400, 600, 700 with italics)
- Bootstrap 4 theme CDN: `//demo.productionready.io/main.css`

### CSS Framework & Styling

**Bootstrap 4 Theme:** The application uses a custom Bootstrap 4 theme hosted at `//demo.productionready.io/main.css`. This theme provides all styling and must be included on every page.

**Icon Library:** Ionicon icons (version 2.0.1) are used throughout the application for visual elements such as favorite hearts, compose icons, and gear icons.

**Fonts:** Four Google Fonts families are used:
- Titillium Web (700 weight) - Headings and logo
- Source Serif Pro (400, 700 weights) - Article body text
- Merriweather Sans (400, 700 weights) - Secondary text
- Source Sans Pro (300, 400, 600, 700 weights with italics) - General UI text

### Navigation Bar Template

**Unauthenticated Navigation:** Home, Sign in, Sign up links with active state indicator.

**Authenticated Navigation:** Home, New Article, Settings, Profile links with active state indicator.

**Active State:** The link of the currently active page uses the `active` CSS class.

### Footer Template

Every page includes a footer with the Conduit logo and attribution with MIT license notice.

### Article Preview Card Template

Article previews include author image, name, publication date, favorite button with count, article title, description, read more link, and tag list.

### Form Templates

**Authentication Forms:** Login and register forms use centered 6-column layout with error message list, form fields, and primary action button.

**CSS Classes:** form-group, form-control, form-control-lg, error-messages, btn, btn-lg, btn-primary, btn-outline-primary.

---

## Implementation Guidelines & Expectations

All RealWorld implementations must adhere to the following guidelines.

### Code Quality Standards

**Simplicity vs. Robustness:** Implementations should balance simplicity with robustness, reflecting an early-stage startup MVP. New developers should grasp the high-level architecture in less than 10 minutes. Best practices must not be forgo for simplicity.

### Framework Requirements

**Minimum GitHub Stars:** The framework must have at least 300 GitHub stars.

**Framework Support:** Any modern frontend framework or backend technology can be used.

### Repository Requirements

**GitHub Repository:** Dedicated repository with Issues section open.

**README:** Must include overview, local setup instructions, dependencies, project structure, and documentation links.

**Maintenance:** Keep implementations up to date with latest dependencies and security patches.

### Feature Completeness

**Required Features:** All specified features must be implemented.

**Feature Parity:** All implementations must provide identical functionality.

---

## Testing & Quality Assurance

### Minimum Testing Requirements

**Unit Tests:** Every implementation must include at least one unit test demonstrating how testing works with the chosen framework.

**Full Coverage:** Full testing coverage is not required but strongly preferred.

### Testing Approach

**Test Framework:** Use the framework most commonly used with the chosen technology stack.

**Test Examples:** Tests should cover critical user flows and edge cases.

### API Testing

**Postman Collection:** Available for testing backend API endpoints.

**Local Testing:** Import Postman collection and run against backend implementation.

---

## Deployment & API Options

### Option 1: Official Backend Implementation (Local)

The official backend is open-source and can be run locally. Two branches available:
- Main branch: Full specification without limitations
- Limited branch: With public API protections

Recommendation: Use main branch for local development.

### Option 2: Self-Hosted API

Deploy using the official backend repository with deployment automation tools for quick deployment.

### Option 3: Public Demo API

Available at `https://api.realworld.show/api` for testing without deploying backend.

**Limitations:**
- Logged out users see only demo account content
- Logged in users see only their content and demo account content

**Restrictions:** Public demo API is for RealWorld usage only.

---

## Mobile Implementation Specifications

### Design Reference

**Design Inspiration:** Use popular blogging platform iOS and Android apps as a reference for UI functionality and layout patterns.

### Platform-Specific Approach

**KISS Principle:** Keep implementations simple and use native platform conventions.

**Native UI Patterns:** Use platform-specific UI patterns (iOS Human Interface Guidelines, Material Design for Android).

**Avoid Over-Engineering:** Do not complicate codebase with cross-platform uniformity.

### Mobile Assets

**Icons:** iOS and Android icon assets provided for implementations.

### Functional Requirements

Mobile implementations must support all core Conduit features:
- User registration and authentication
- Article creation, editing, deletion
- Article browsing and filtering
- Comments and favorites
- User profiles and following
- All other core features

---

## Additional Specifications

### API Response Format

All API responses use JSON format with consistent structure. Error responses include `errors` object with field-specific messages. Successful responses include requested data.

### CORS Configuration

Backend must properly handle CORS by:
- Responding to OPTIONS requests with appropriate headers
- Including Access-Control-Allow-Origin header
- Including Access-Control-Allow-Headers header
- Allowing credentials if needed for authentication

### Error Handling

Backend returns appropriate HTTP status codes:
- 200 OK - Successful GET, PUT, DELETE
- 201 Created - Successful POST creating resources
- 400 Bad Request - Invalid request format
- 401 Unauthorized - Authentication required
- 403 Forbidden - User lacks permissions
- 404 Not Found - Resource doesn't exist
- 422 Unprocessable Entity - Validation errors (preferred for forms)
- 500 Internal Server Error - Server-side errors

### Timestamp Format

All timestamps use ISO 8601 format (e.g., "2016-02-18T03:22:56.637Z").

### Slug Generation

Article slugs are auto-generated from titles by converting to lowercase and replacing spaces with hyphens. Slugs must be unique and URL-safe.

### Community & Resources

**Over 150 Implementations:** RealWorld has inspired 150+ implementations across frameworks and languages.

**Explore Implementations:** Visit CodebaseShow to browse and compare implementations.

**Community Contributions:** RealWorld welcomes community contributions including new implementations and improvements.

**GitHub Discussions:** Join RealWorld community on GitHub Discussions for collaboration.

---

**Document Completion Status:** This comprehensive PRD now includes all specifications from the complete RealWorld documentation review, including HTML templates, CSS styling, implementation guidelines, testing requirements, deployment options, and mobile specifications. It represents a complete and authoritative guide for implementing Conduit in any technology stack.
