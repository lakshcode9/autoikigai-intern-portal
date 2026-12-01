# Autoikigai Intern Portal

Internal portal for managing intern applications, enrollments, and certificates.

**Live URL:** https://portal.autoikigai.space

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **Deployment:** Vercel

## Setup

### 1. Clone and install

```bash
cd autoikigai-intern-portal
npm install
```

### 2. Set up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the migration in `supabase/migrations/001_initial_schema.sql`
3. Enable Email auth in Authentication > Providers
4. Configure email templates if needed

### 3. Configure environment

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon/public key

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Database Schema

### Tables

- **profiles** - User profiles extending Supabase auth
- **cohorts** - Groups of interns (e.g., "December 2026 Cohort")
- **enrollments** - Links interns to cohorts
- **projects** - Project definitions (e.g., "AI Research Assistant")
- **milestones** - Steps within a project
- **submissions** - Intern milestone submissions
- **certificates** - Issued certificates

### Roles

- `applicant` - Default role for new registrations
- `intern` - Approved interns
- `admin` - Can review applications and manage portal

### Application Status

- `pending` - Awaiting review
- `approved` - Application accepted
- `rejected` - Application not accepted
- `active` - Currently interning
- `completed` - Finished internship

## Admin Setup

To make a user an admin, run this SQL in Supabase:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Deployment

### Vercel

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Custom Domain

Configure `portal.autoikigai.space` in Vercel:
1. Go to Project Settings > Domains
2. Add `portal.autoikigai.space`
3. Update DNS records as instructed

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login, register, forgot password
│   ├── (dashboard)/      # Protected intern dashboard
│   ├── admin/            # Admin dashboard
│   ├── auth/callback/    # Auth redirect handler
│   └── verify/           # Public certificate verification
├── components/
│   └── dashboard/        # Dashboard components
├── lib/
│   └── supabase/         # Supabase client utilities
└── middleware.ts         # Auth middleware
```

## Features

### Public
- Landing page with application CTA
- Login / Register / Forgot password
- Certificate verification

### Intern Dashboard
- Application status
- Profile management
- (Post-approval) Project milestones and submissions

### Admin Dashboard
- Application review
- Cohort management
- Submission review
- Certificate issuance

## License

Private - Autoikigai
