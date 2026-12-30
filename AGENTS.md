# Hotel Booking & Management System — Project Rules

These rules apply to the full-stack Hotel Booking & Management System project in `c:\it` (see `PROJECT REQUIREMENTS.pdf`).

## 1. Architecture & Stack Invariants
- **Frontend:** React.js, Tailwind CSS, React Router, Axios/Fetch API, FullCalendar. Luxury minimalist theme (Cream, Beige, Deep Brown, Champagne Gold accents; clear dark text; loading, empty, success/error states; confirmation before cancel/delete).
- **Backend:** Node.js, Express.js, TypeScript, RESTful API, **Prisma ORM (`@prisma/client`)**, JWT authentication, `bcrypt` or `Argon2` password hashing.
- **Database:** MySQL 8 (InnoDB) managed via **Prisma Migrate** (`backend/prisma/schema.prisma`) and **Prisma Seed** (`backend/prisma/seed.ts`), normalized schema with Primary Keys, Foreign Keys, Indexes, Unique constraints (`email`, room code), `DECIMAL` for currency, and `DATETIME`/`DATE` for schedules. Do not use `mysql2` or raw concatenated SQL for standard CRUD.
- **Scale & Business Model:** Single hotel, ~30 specific rooms (`P101`, `P102`, ...), two roles (`CUSTOMER`, `ADMIN`).

## 2. Security & Data Privacy Guardrails
- **End-to-end protection:** Protect customer PII, booking history, and payment records across Frontend, Backend, and Database. Never display personal data on public pages.
- **Authentication & Authorization:** Hash passwords with `bcrypt` or `Argon2`; enforce HTTPS in deployment; use secure JWT with strict Backend RBAC (`CUSTOMER` / `ADMIN`) and ownership checks (prevent IDOR—customers can only view/manage their own bookings).
- **Vulnerability defense:** Protect all endpoints and UI against SQL Injection, XSS, and CSRF; validate all inputs on the Backend; enforce login rate limiting.
- **Secrets & Sensitive Data:** Never hardcode API keys, DB passwords, JWT secrets, or payment keys in source code (use `.env` + `.env.example`). Never store bank card numbers or CVV.
- **Operations & Audit:** Implement structured logging, backup, and recovery procedures; perform a security check before production deployment.

## 3. Illustrative Room Images Policy
- Initial room images are **illustrative only** and do not represent actual physical rooms; never describe or advertise them as real room photos.
- Provide distinct illustrative image sets tailored to each room type (`room_types` / `room_images`).
- **Mandatory UI notice:** Always display *"Hình ảnh phòng chỉ mang tính chất minh họa. Hình ảnh thực tế có thể khác."* wherever illustrative room images are shown.
- **Replaceable architecture:** Allow `ADMIN` to upload/update room images via the Admin Dashboard so illustrative images can later be swapped with real photos without changing the website structure.

## 4. Transparency, Reliability & Vibe Coding Guardrails
- **Pricing & Policy clarity:** Display full itemized pricing (room rate, taxes, surcharges, and total) before booking confirmation, calculated on the Backend. Publicly display booking, cancellation, and refund policies.
- **Truthful data & status:** Never auto-confirm payment without verified payment-gateway confirmation (e.g., VNPay signed webhook/callback). Strictly separate `Booking Status` (7 states) and `Payment Status` (6 states). Never display fake/mock data as real transactions, reviews, or real customers.
- **Booking concurrency:** Enforce half-open overlap checks inside `prisma.$transaction` using strictly parameterized `tx.$queryRaw(Prisma.sql`...`)` for `SELECT ... FOR UPDATE` row locking on `rooms`; never use `$queryRawUnsafe` or string concatenation.
- **Full-stack integrity:** Frontend, Backend, and MySQL must be genuinely connected via Prisma ORM with modular code, no decorative buttons, Prisma schema + migrations + seed (`backend/prisma/`), `.env.example`, `README.md`, and stage-by-stage verification (Section 15 & 16).
