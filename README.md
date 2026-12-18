# Double Ledger — Digital Wallet & Transaction System

A full-stack digital wallet application built with **React, Node.js, Express.js, PostgreSQL, and Prisma ORM**. It allows users to manage wallet balances, add money, transfer money to other users, and track their transactions.

The main focus of this project is not just transferring money — it is ensuring that every transaction is **accurate, consistent, secure, and reliable**, even when multiple requests happen simultaneously or a request is retried.

## Live Demo

- **Application:** https://double-ledger.vercel.app/
- **Frontend Repository:** https://github.com/Ajit180/double-ledger/tree/master/frontend
- **Backend Repository:** https://github.com/Ajit180/double-ledger/tree/master

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problems This Project Solves](#problems-this-project-solves)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [How the Double-Entry Ledger Works](#how-the-double-entry-ledger-works)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [Transaction Processing Flow](#transaction-processing-flow)
- [API Endpoints](#api-endpoints)
- [Security and Reliability](#security-and-reliability)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Future Improvements](#future-improvements)

---

## Project Overview

Double Ledger is a digital wallet system inspired by applications such as Paytm and PhonePe.

Users can:

- Create an account and securely log in.
- Get a wallet account automatically after registration.
- Add money to their wallet using simulated top-ups.
- Transfer money to other registered users.
- Check their available wallet balance.
- View their transaction history.
- Track individual transactions and their debit/credit entries.

The most important design principle is:

> Wallet balances are not treated as the only source of truth. Every money movement is recorded through an immutable double-entry ledger.

The system uses PostgreSQL transactions to ensure that related database operations either complete together or roll back together.

## Problems This Project Solves

Financial applications need stronger consistency guarantees than ordinary CRUD applications. This project focuses on solving four important backend engineering problems.

### 1. Partial Transaction Failure

**Problem:**

Imagine Ravi sends ₹500 to Amit.

The system deducts ₹500 from Ravi's wallet, but the server crashes before adding ₹500 to Amit's wallet.

This can result in money disappearing from the system.

**Solution:**

The debit, credit, transaction record, and ledger entries are processed inside a single PostgreSQL database transaction.

If any operation fails, the database transaction is rolled back.

**Result:** Either the complete money transfer succeeds or none of it is committed.

### 2. Race Conditions and Overdraft Prevention

**Problem:**

Suppose Ravi has ₹1,000 in his wallet and sends ₹800 to two different users at almost the same time.

Both requests might read the original balance before either request updates it. Without proper concurrency control, both transfers could succeed and create an incorrect balance.

**Solution:**

The system uses database-level concurrency control, including atomic balance checks and appropriate row-level locking within PostgreSQL transactions.

The sender's balance is checked and updated safely before completing the transfer.

**Result:** Concurrent requests cannot successfully spend more money than the available balance.

### 3. Duplicate Transactions

**Problem:**

A user initiates a transfer, but the network connection drops before the response reaches the frontend.

The frontend retries the request. Without duplicate-request protection, the same amount could be transferred twice.

**Solution:**

The system uses **Idempotency Keys** for money-related operations.

Each request includes a unique `Idempotency-Key` header. The backend stores the request identity and its result.

When the same request is retried with the same key, the previously saved result is returned instead of processing the money movement again.

The system also checks whether the same key is being reused with a different request payload.

**Result:** Network retries do not create duplicate money movements.

### 4. No Transaction Audit Trail

**Problem:**

If a wallet balance becomes incorrect, simply looking at the current balance does not explain how the issue occurred.

**Solution:**

Every money movement is recorded in an immutable double-entry ledger.

A reconciliation mechanism can calculate the expected account balances from ledger entries and compare them with the stored wallet balances.

**Result:** Every money movement has an auditable record, and balance inconsistencies can be identified.

---

## Key Features

### Authentication and Authorization

- User registration and login.
- JWT-based authentication.
- Access token and refresh token handling.
- Secure password hashing using bcrypt.
- Role-based authorization for user and admin operations.

### Wallet Management

- Automatic wallet creation during registration.
- View wallet balance and account status.
- Simulated wallet top-ups.
- Peer-to-peer money transfers.
- Optional withdrawal functionality.
- Support for frozen and inactive wallet accounts.

### Transaction Management

- Transaction history with pagination.
- Individual transaction details.
- Debit and credit ledger records.
- Unique idempotency keys for money operations.
- Request ID tracking for transaction traceability.

### Financial Consistency

- Double-entry bookkeeping.
- Immutable ledger entries.
- Atomic database transactions.
- Concurrency-safe balance updates.
- Insufficient balance validation.
- Reconciliation of wallet balances against ledger entries.

### Validation and Error Handling

- Request validation using Zod.
- Centralized error handling.
- Consistent API response structure.
- Meaningful transaction error codes.
- Rate limiting for sensitive endpoints.

---

## Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Backend | Node.js | Server-side runtime |
| API Framework | Express.js | REST API development |
| Database | PostgreSQL | Relational data storage |
| ORM | Prisma ORM | Database queries, schema management and migrations |
| Authentication | JWT | Access and refresh token authentication |
| Password Security | bcrypt | Password hashing |
| Validation | Zod | Request data validation |
| Security | Helmet, CORS | HTTP security and cross-origin configuration |
| Rate Limiting | express-rate-limit | Protect sensitive API endpoints |
| Logging | Pino | Structured application logging |
| Testing | Jest, Supertest | Unit and API integration testing |
| API Documentation | Postman / Swagger | API testing and documentation |
| Frontend Deployment | Vercel | Application hosting |
| Database | PostgreSQL | Persistent wallet and transaction records |

---

## How the Double-Entry Ledger Works

Double-entry bookkeeping is the core concept behind this project.

Every money movement creates at least two ledger entries:

- **Debit:** Records the amount leaving an account.
- **Credit:** Records the amount entering another account.

For every transaction:

**Total Debits = Total Credits**

### Example: Wallet Top-up and Money Transfer

Suppose:

- Ravi adds ₹500 to his wallet.
- Ravi sends ₹200 to Amit.

The ledger records the following entries:

| Entry | Account | Direction | Amount |
|---|---|---|---:|
| 1 | SYSTEM | DEBIT | ₹500 |
| 2 | Ravi | CREDIT | ₹500 |
| 3 | Ravi | DEBIT | ₹200 |
| 4 | Amit | CREDIT | ₹200 |

### Final Wallet Balances

| Account | Balance |
|---|---:|
| Ravi | ₹300 |
| Amit | ₹200 |

The SYSTEM account represents money entering or leaving the wallet platform.

The ledger maintains the accounting relationship:

**Total Debits = ₹700**

**Total Credits = ₹700**

This ensures that every recorded money movement has a corresponding debit and credit.

### Why Use an Immutable Ledger?

Ledger entries should never be edited or deleted after they are committed.

If a transaction needs to be corrected, the system should create a reversing transaction with new ledger entries instead of modifying the original financial history.

This preserves auditability and transaction traceability.

---

## System Architecture

The application follows a layered backend architecture to separate HTTP handling, business logic, database operations, and validation.

```text
                    React Frontend
                          |
                          |
                    REST API Requests
                          |
                          v
                  Express.js Server
                          |
              -------------------------
              |           |           |
           Helmet       CORS      Rate Limiter
              |           |           |
              -------------------------
                          |
                          v
                  Authentication
                    (JWT Middleware)
                          |
                          v
                    Zod Validation
                          |
                          v
                  Idempotency Check
                          |
                          v
                     Controllers
                          |
                          v
                       Services
                          |
                 ------------------
                 |        |       |
              Wallet   Ledger  Transaction
              Logic    Logic     Logic
                 |        |       |
                 ------------------
                          |
                          v
                    Prisma ORM
                          |
                          v
                    PostgreSQL
```

### Backend Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and attach middleware |
| Middleware | Authentication, validation, idempotency and rate limiting |
| Controllers | Handle HTTP requests and responses |
| Services | Implement wallet, transfer and ledger business logic |
| Prisma | Manage database queries and transactions |
| PostgreSQL | Store users, accounts, transactions and ledger entries |
| Utilities | Handle money calculations, errors and logging |

The business logic is kept inside service layers so that important financial operations can be tested independently of HTTP requests.

---

## Database Design

The system uses PostgreSQL as its relational database and Prisma ORM for database access.

### Main Database Tables

#### 1. Users

Stores user account information.

| Field | Description |
|---|---|
| id | Unique user identifier |
| name | User name |
| email | Unique email address |
| passwordHash | Hashed password |
| role | USER or ADMIN |
| refreshTokenHash | Hashed refresh token |
| createdAt | Account creation timestamp |

#### 2. Accounts

Stores wallet account information.

| Field | Description |
|---|---|
| id | Unique wallet identifier |
| userId | Associated user |
| type | USER or SYSTEM |
| balance | Current balance in paise |
| currency | Wallet currency |
| status | ACTIVE or FROZEN |
| createdAt | Account creation timestamp |
| updatedAt | Last update timestamp |

#### 3. Transactions

Stores high-level money movement records.

| Field | Description |
|---|---|
| id | Unique transaction identifier |
| type | TOPUP, TRANSFER or WITHDRAW |
| status | Transaction status |
| amount | Transaction amount in paise |
| fromAccountId | Sender account |
| toAccountId | Receiver account |
| idempotencyKey | Unique request key |
| requestId | Request trace identifier |
| createdBy | User who initiated the transaction |
| createdAt | Transaction timestamp |

#### 4. Ledger Entries

Stores individual debit and credit records.

| Field | Description |
|---|---|
| id | Unique ledger entry identifier |
| transactionId | Associated transaction |
| accountId | Wallet account |
| direction | DEBIT or CREDIT |
| amount | Amount in paise |
| balanceAfter | Account balance after the entry |
| requestId | Request trace identifier |
| createdAt | Entry timestamp |

Ledger entries are append-only and should not be modified or deleted.

#### 5. Idempotency Keys

Stores request information to prevent duplicate money operations.

| Field | Description |
|---|---|
| id | Unique record identifier |
| userId | Request owner |
| key | Idempotency key |
| requestHash | Hash of the original request |
| status | IN_PROGRESS or DONE |
| responseSnapshot | Previously generated response |
| createdAt | Request creation timestamp |

### Important Database Design Decisions

- Use foreign keys to maintain relationships between tables.
- Use unique constraints for email addresses and idempotency keys.
- Use database transactions for related financial operations.
- Use appropriate indexes for wallet and transaction history queries.
- Use database constraints to protect important financial invariants.
- Store money as integer paise rather than floating-point values.

For example:

₹10.50 is stored as `1050` paise.

This avoids floating-point precision problems when performing financial calculations.

---

## Transaction Processing Flow

A peer-to-peer transfer follows this general process:

1. The user sends a transfer request with a valid JWT and an `Idempotency-Key`.
2. The backend authenticates the user.
3. Zod validates the request amount and recipient details.
4. The backend checks whether the idempotency key has already been used.
5. A PostgreSQL database transaction begins.
6. The sender's account is checked and safely debited.
7. The receiver's account is credited.
8. A transaction record is created.
9. Two corresponding ledger entries are inserted.
10. The database transaction commits.
11. The successful response is stored against the idempotency key.

If any operation fails before commit, the database transaction rolls back.

This prevents incomplete money transfers and maintains consistency between wallet balances, transactions, and ledger entries.

---

## API Endpoints

All API routes use the `/api/v1` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user and create a wallet |
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/refresh` | Generate a new access token |
| POST | `/auth/logout` | Invalidate the refresh token |

### Wallet

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wallet` | Get wallet balance and account details |
| POST | `/wallet/topup` | Add money to the wallet |
| POST | `/wallet/transfer` | Transfer money to another user |
| POST | `/wallet/withdraw` | Withdraw money (optional) |
| GET | `/wallet/transactions` | Get paginated transaction history |
| GET | `/wallet/transactions/:id` | Get transaction details and ledger entries |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/reconcile` | Recalculate wallet balances and report inconsistencies |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API availability |

### Transfer Request Example

```http
POST /api/v1/wallet/transfer
Authorization: Bearer <access_token>
Idempotency-Key: unique-request-key
Content-Type: application/json
```

Request body:

```json
{
  "toEmail": "amit@example.com",
  "amount": 20000
}
```

The amount is represented in paise. Therefore, `20000` represents ₹200.

---

## Security and Reliability

The project focuses on protecting both user accounts and financial operations.

- Passwords are hashed using bcrypt.
- JWTs are used for authentication.
- Refresh tokens are stored as hashes and can be invalidated.
- User identity is derived from the authenticated token rather than trusted from the request body.
- Zod validates incoming request data.
- Rate limiting protects login and money-related endpoints.
- Helmet and CORS help secure HTTP access.
- Sensitive configuration is stored in environment variables.
- Database transactions protect multi-step financial operations.
- Idempotency keys prevent duplicate processing.
- Structured logs and request IDs help trace errors and operations.

---

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Ajit180/double-ledger.git
cd double-ledger
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend root and configure the required environment variables.

### 3. Configure PostgreSQL

Create a PostgreSQL database for the project and configure its connection string.

Example:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/double_ledger"
DIRECT_URL="postgresql://username:password@localhost:5432/double_ledger"
```

For Neon, use its pooled connection string for `DATABASE_URL` and its direct (non-pooled) connection string for `DIRECT_URL`. Prisma uses the direct connection for schema migrations.

### 4. Run Prisma Migrations

After configuring the database:

```bash
npm run db:migrate
```

This creates the PostgreSQL schema for the existing user and wallet-account features. It does not copy records from an existing MongoDB database; importing existing data requires a MongoDB export/connection.

Generate the Prisma Client if needed:

```bash
npm run db:generate
```

### 5. Start the Backend

```bash
npm run dev
```

Use the actual scripts defined in `package.json` if their names differ.

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend should now be available at the local development URL shown by your development server.

---

## Environment Variables

Example configuration:

```env
PORT=3000
NODE_ENV=development

DATABASE_URL="postgresql://username:password@localhost:5432/double_ledger"
DIRECT_URL="postgresql://username:password@localhost:5432/double_ledger"

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

CLIENT_ORIGIN=http://localhost:5173
```

Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL URL and unique JWT secrets.

**Important:** Never commit your actual `.env` file, database credentials, or JWT secrets to GitHub.

---

## Testing

Financial correctness should be verified through automated tests, not just by checking whether an API returns a successful response.

Important scenarios to test include:

| Test Scenario | Expected Result |
|---|---|
| Successful wallet top-up | Wallet balance increases and balanced ledger entries are created |
| Successful money transfer | Sender is debited and receiver is credited |
| Insufficient balance | Transfer is rejected without changing balances |
| Duplicate request with same key | Only one money movement is recorded |
| Same key with different request body | Request is rejected with an idempotency conflict |
| Concurrent transfers | Final balances remain correct and no account is overdrawn |
| Failure during transfer | Database transaction rolls back |
| Frozen account | Money movement is rejected |
| Reconciliation | Incorrect cached balances are detected |
| Ledger consistency | Total debits equal total credits |

A particularly important concurrency test is to execute multiple transfers simultaneously and verify that the final wallet balances remain correct.

---

## Future Improvements

Potential improvements to extend the system include:

- Integration with real payment gateways for wallet top-ups.
- Payment gateway webhook verification.
- Refunds and reversals using compensating ledger entries.
- Redis-based rate limiting and idempotency optimization.
- BullMQ for background processing.
- Daily transaction limits and advanced wallet controls.
- Trial balance and financial reporting.
- More extensive load and concurrency testing.

---

## Core Engineering Principles

This project is built around a few important financial engineering principles:

1. **Never trust a balance update without a corresponding ledger record.**
2. **Every money movement must be atomic.**
3. **Every transaction must have balanced debit and credit entries.**
4. **Concurrent requests must never create an overdraft.**
5. **Retrying a request must not process the same transaction twice.**
6. **Financial history must remain auditable and immutable.**
7. **Balances should be verifiable through reconciliation.**

The goal of Double Ledger is to demonstrate how a reliable wallet backend can be designed using proper database transactions, concurrency control, idempotency, and double-entry bookkeeping.
