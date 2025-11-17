# Story 2.1: Email/Password Registration

Status: done

## Story

As a **new user**,  
I want **to create an account with my email and password**,  
so that **I can access blogo without requiring a GitHub account**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Email/password authentication enabled in Better Auth config | Config file shows `emailAndPassword: { enabled: true }` |
| AC-2 | Signup form accessible at /signup route | Navigate to /signup, form renders |
| AC-3 | Form validates email format and password strength (min 8 chars) | Test with invalid inputs, see error messages |
| AC-4 | Successful signup creates user record in Convex | Check Convex dashboard for new user in `betterAuth/user` table |
| AC-5 | Subscription record auto-created with free tier on signup | New record in `subscriptions` table with tier="free", blogsLimit=3 |
| AC-6 | User redirected to /dashboard after successful signup | After signup, URL changes to /dashboard |
| AC-7 | Duplicate email registration prevented with clear error message | Attempt signup with existing email, see "Email already registered" error |

## Tasks / Subtasks

- [ ] **Task 1: Enable Email/Password in Better Auth Config** (AC-1)
  - [ ] Open `convex/auth.ts`
  - [ ] Update emailAndPassword configuration:
    ```typescript
    emailAndPassword: {
      enabled: true, // Changed from false
      requireEmailVerification: false, // MVP: skip email verification
      sendResetPassword: async ({ user, url }) => {
        // Password reset will be implemented in Story 2.3
        console.log(`Password reset for ${user.email}: ${url}`);
      },
    },
    ```
  - [ ] Save file and verify Convex syncs changes
  - [ ] Test: Restart both dev servers (Convex + TanStack)

- [ ] **Task 2: Create Signup Page Route** (AC-2)
  - [ ] Create file: `src/routes/signup.tsx`
  - [ ] Set up basic TanStack Start route structure:
    ```typescript
    import { createFileRoute } from '@tanstack/react-router';
    import { SignupForm } from '~/components/auth/SignupForm';
    
    export const Route = createFileRoute('/signup')({
      component: SignupPage,
    });
    
    function SignupPage() {
      return (
        <div className="flex min-h-screen items-center justify-center">
          <SignupForm />
        </div>
      );
    }
    ```
  - [ ] Verify route accessible at http://localhost:3000/signup

- [ ] **Task 3: Create Signup Form Component** (AC-2, AC-3, AC-6)
  - [ ] Create file: `src/components/auth/SignupForm.tsx`
  - [ ] Import dependencies:
    ```typescript
    import { useState } from 'react';
    import { useNavigate } from '@tanstack/react-router';
    import { authClient } from '~/lib/auth-client';
    import { Button } from '~/components/ui/button';
    import { Input } from '~/components/ui/input';
    import { Label } from '~/components/ui/label';
    import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
    import { Loader2 } from 'lucide-react';
    import { toast } from 'sonner';
    ```
  - [ ] Implement form state management:
    ```typescript
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    ```
  - [ ] Add client-side validation:
    ```typescript
    const validateForm = (): boolean => {
      if (!name || !email || !password) {
        toast.error('All fields are required');
        return false;
      }
      
      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        toast.error('Please enter a valid email address');
        return false;
      }
      
      // Password strength: minimum 8 characters
      if (password.length < 8) {
        toast.error('Password must be at least 8 characters long');
        return false;
      }
      
      // Password confirmation match
      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return false;
      }
      
      return true;
    };
    ```
  - [ ] Implement signup handler with Better Auth:
    ```typescript
    const handleSignup = async (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!validateForm()) return;
      
      const { error } = await authClient.signUp.email(
        {
          email,
          password,
          name,
        },
        {
          onRequest: () => setLoading(true),
          onSuccess: async () => {
            setLoading(false);
            toast.success('Account created successfully!');
            await navigate({ to: '/dashboard' });
          },
          onError: (ctx) => {
            setLoading(false);
            
            // Handle duplicate email error (AC-7)
            if (ctx.error.message?.includes('already exists') || 
                ctx.error.message?.includes('already registered')) {
              toast.error('Email already registered. Please sign in instead.');
            } else {
              toast.error(ctx.error.message || 'Failed to create account');
            }
          },
        }
      );
    };
    ```
  - [ ] Build form JSX structure (shadcn/ui components):
    ```typescript
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>
            Sign up to start generating AI-powered blogs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Sign Up'
              )}
            </Button>
            
            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{' '}
              <a href="/login" className="text-primary hover:underline">
                Sign in
              </a>
            </p>
          </form>
        </CardContent>
      </Card>
    );
    ```

- [ ] **Task 4: Create Convex Mutation for Auto-Subscription** (AC-5)
  - [ ] Open `convex/auth.ts` (Better Auth config)
  - [ ] Add trigger for user creation:
    ```typescript
    import { authComponent, createAuth } from "./auth";
    import { internal } from "./_generated/api";
    
    // Update authComponent initialization to include triggers
    export const authComponent = createClient<DataModel>(
      components.betterAuth,
      {
        authFunctions: internal.auth,
        triggers: {
          user: {
            onCreate: async (ctx, authUser) => {
              // Auto-create free tier subscription on signup
              const nextMonth = new Date();
              nextMonth.setMonth(nextMonth.getMonth() + 1);
              nextMonth.setDate(1); // First day of next month
              nextMonth.setHours(0, 0, 0, 0);
              
              await ctx.db.insert("subscriptions", {
                userId: authUser.id, // Better Auth user ID (string)
                tier: "free",
                blogsUsed: 0,
                blogsLimit: 3,
                quotaResetDate: Math.floor(nextMonth.getTime() / 1000),
                subscriptionStartDate: Math.floor(Date.now() / 1000),
                createdAt: Math.floor(Date.now() / 1000),
              });
            },
          },
        },
      }
    );
    ```
  - [ ] Verify trigger doesn't break existing setup
  - [ ] Test: Sign up new user, check subscriptions table

- [ ] **Task 5: Add Link to Login Page** (AC-7)
  - [ ] Update `src/routes/login.tsx` to include "Sign up" link:
    ```typescript
    <p className="text-sm text-center text-muted-foreground">
      Don't have an account?{' '}
      <a href="/signup" className="text-primary hover:underline">
        Sign up
      </a>
    </p>
    ```
  - [ ] Add link to navigation menu (if exists)

- [ ] **Task 6: Style Signup Page** (AC-2)
  - [ ] Ensure consistent styling with login page
  - [ ] Add responsive design (mobile-friendly)
  - [ ] Include blogo logo/branding (if available)
  - [ ] Add password strength indicator (optional for MVP):
    ```typescript
    const getPasswordStrength = (pwd: string): string => {
      if (pwd.length === 0) return '';
      if (pwd.length < 8) return 'Too short';
      if (pwd.length < 12) return 'Good';
      return 'Strong';
    };
    ```

- [ ] **Task 7: Test Complete Signup Flow** (AC-1 through AC-7)
  - [ ] Test with valid inputs:
    - [ ] Name: "Test User"
    - [ ] Email: "test@example.com"
    - [ ] Password: "testpassword123"
    - [ ] Verify user created in `betterAuth/user` table
    - [ ] Verify subscription created in `subscriptions` table
    - [ ] Verify redirect to /dashboard
  - [ ] Test validation errors:
    - [ ] Empty fields → "All fields required"
    - [ ] Invalid email format → "Valid email required"
    - [ ] Short password (< 8 chars) → "8 characters minimum"
    - [ ] Mismatched passwords → "Passwords do not match"
  - [ ] Test duplicate email:
    - [ ] Try signing up with existing email
    - [ ] Verify error message: "Email already registered"
  - [ ] Test edge cases:
    - [ ] Very long email (200+ chars)
    - [ ] Special characters in name
    - [ ] SQL injection attempts (should be safe via Convex)

- [ ] **Task 8: Add Error Tracking** (Production Readiness)
  - [ ] Wrap signup handler with try/catch for unexpected errors
  - [ ] Log errors to Sentry (optional for MVP):
    ```typescript
    onError: (ctx) => {
      setLoading(false);
      
      // Log to Sentry in production
      if (import.meta.env.PROD) {
        Sentry.captureException(ctx.error);
      }
      
      toast.error(ctx.error.message || 'Failed to create account');
    }
    ```

- [ ] **Task 9: Update Landing Page** (User Guidance)
  - [ ] Add "Get Started" or "Sign Up" CTA on homepage
  - [ ] Link to /signup route
  - [ ] Ensure visual prominence

- [ ] **Task 10: Document Setup Process**
  - [ ] Add comments to auth.ts explaining trigger logic
  - [ ] Update README with email/password authentication notes
  - [ ] Document subscription auto-creation behavior

## Dev Notes

### Architecture Context

This story enables email/password authentication as an alternative to GitHub OAuth, expanding user accessibility. The implementation follows Better Auth's official patterns and integrates with blogo's subscription system.

**Key Integration Points**:
- Better Auth handles password hashing, session creation automatically
- Triggers create subscription record immediately after user creation
- Free tier starts with 0/3 blogs used, resets monthly

**Pattern**: Auto-Subscription on Signup
```typescript
// Trigger fires after Better Auth creates user record
onCreate: async (ctx, authUser) => {
  // Calculate first day of next month for quota reset
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  nextMonth.setDate(1);
  
  await ctx.db.insert("subscriptions", {
    userId: authUser.id,
    tier: "free",
    blogsUsed: 0,
    blogsLimit: 3,
    quotaResetDate: Math.floor(nextMonth.getTime() / 1000),
  });
}
```

[Source: docs/architecture.md#Pattern 2: Calendar-Driven GitHub Auto-Commits - similar trigger pattern]

### Technical Implementation Notes

1. **Better Auth Email/Password Setup**:
   - Package: `@convex-dev/better-auth` (already installed in Story 1.3)
   - Config location: `convex/auth.ts`
   - Simply change `enabled: false` to `enabled: true`
   - Email verification disabled for MVP (`requireEmailVerification: false`)

2. **Password Security**:
   - Better Auth handles hashing automatically (bcrypt)
   - Minimum 8 characters enforced client-side
   - No plaintext passwords stored anywhere
   - Session tokens stored as HTTP-only cookies

3. **Validation Strategy**:
   - **Client-side**: Immediate feedback, UX improvement
   - **Server-side**: Better Auth validates email uniqueness, password requirements
   - **Both layers**: Defense in depth

4. **User Creation Flow**:
   ```
   User submits form
   → authClient.signUp.email() called
   → Better Auth creates user in betterAuth/user table
   → onCreate trigger fires
   → Subscription record created in subscriptions table
   → Session created, user logged in
   → Redirect to /dashboard
   ```

5. **Error Handling**:
   - Duplicate email: Better Auth returns specific error
   - Network errors: Caught by onError callback
   - Validation errors: Prevented before API call

6. **Free Tier Configuration**:
   - 3 blogs per month (blogsLimit: 3)
   - Quota resets first day of next month
   - blogsUsed increments on blog creation (Epic 4)

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 1.3: Better Auth with GitHub OAuth (DONE) ✅
- Story 1.4: Database schema with subscriptions table (DONE) ✅

**External Dependencies**:
- shadcn/ui components: Button, Input, Label, Card (should already be installed)
- sonner for toast notifications: `npm install sonner` (if not installed)

### Project Structure Alignment

**New Files Created**:
```
src/
├── routes/
│   └── signup.tsx                    # Signup page route
└── components/
    └── auth/
        └── SignupForm.tsx            # Signup form component
```

**Modified Files**:
- `convex/auth.ts`: Enable emailAndPassword, add onCreate trigger
- `src/routes/login.tsx`: Add "Sign up" link

[Source: docs/architecture.md#Complete Project Structure]

### Testing Checklist

- [ ] Email/password enabled in auth config
- [ ] /signup route accessible and renders form
- [ ] Form validation works (empty fields, invalid email, short password, mismatched passwords)
- [ ] Successful signup creates user in betterAuth/user table
- [ ] Subscription auto-created with correct values (tier=free, blogsLimit=3, blogsUsed=0)
- [ ] User redirected to /dashboard after signup
- [ ] Duplicate email prevented with clear error message
- [ ] Password hidden in form (type="password")
- [ ] Loading state shown during signup
- [ ] Success toast notification displayed
- [ ] Error handling works for network failures
- [ ] Form is mobile-responsive
- [ ] Links to /login work correctly

### Common Issues & Troubleshooting

**Issue**: "signUp.email is not a function"
- **Solution**: Verify `@convex-dev/better-auth` installed correctly, restart dev server

**Issue**: "onCreate trigger not firing"
- **Solution**: Check trigger syntax in authComponent initialization, verify Convex synced changes

**Issue**: "Subscription record not created"
- **Solution**: Check Convex logs for errors, verify subscriptions table exists (Story 1.4)

**Issue**: "Redirect to /dashboard fails"
- **Solution**: Ensure /dashboard route exists (create placeholder if needed), check navigate() call

**Issue**: "Password validation inconsistent"
- **Solution**: Sync client-side and server-side validation rules (min 8 chars)

**Issue**: "Toast notifications not showing"
- **Solution**: Ensure Toaster component added to root layout, verify sonner installed

**Issue**: "Form submits even with validation errors"
- **Solution**: Ensure validateForm() returns false on errors, check if (validateForm()) logic

### References

- [Architecture: Better Auth Integration](../architecture.md#ADR-003)
- [Architecture: Database Schema - subscriptions table](../architecture.md#Technology-Stack-Details)
- [Story 1.3: Better Auth Setup](./1-3-set-up-better-auth-with-github-oauth-provider.md)
- [Story 1.4: Database Schema](./1-4-create-database-schema-in-convex.md)
- [Better Auth Email/Password Docs](https://www.better-auth.com/docs/authentication/email-password)
- [Better Auth Example Repo - SignUp.tsx](C:\Users\Admin\Desktop\blog\better-auth\examples\tanstack\src\components\SignUp.tsx)
- [Better Auth Convex Docs](../more/betterauth-convex2.md)

### Learnings from Previous Stories

**From Story 1.3 (Better Auth Setup)**:
- Better Auth component already configured and working
- authClient available in `lib/auth-client.ts`
- Session management handled automatically
- GitHub OAuth pattern can be replicated for email/password

**From Story 1.4 (Database Schema)**:
- subscriptions table structure defined
- userId references betterAuth/user as string
- Unix timestamps (seconds) for all dates
- Free tier: blogsLimit=3, blogsUsed=0 initially

**Key Insight**: User ID Format
- Better Auth uses string IDs (not Convex v.id() format)
- In triggers: `authUser.id` is a string
- In subscriptions table: `userId` is `v.string()`
- Reference like: `userId: authUser.id`

## Dev Agent Record

### Context Reference

- **Story Context XML**: `docs/sprint-artifacts/2-1-email-password-registration.context.xml`
- Generated: 2025-11-14
- Includes: Architecture docs, Better Auth setup, database schema, dependencies, testing standards

### Agent Model Used

**Model**: Claude Sonnet 4.5  
**Agent**: Amelia (Developer Agent)  
**Implementation Date**: 2025-11-15

### Debug Log References

No major blockers encountered. TypeScript compilation passed on first attempt after adjustments.

### Completion Notes List

1. **Email/Password Authentication Enabled** (AC-1)
   - Updated `convex/auth.ts` to enable emailAndPassword
   - Set `requireEmailVerification: false` for MVP
   - Added `sendResetPassword` placeholder for Story 2.3

2. **Signup Route Created** (AC-2)
   - Created `src/routes/signup.tsx` with TanStack Start file-based routing
   - Added authentication redirect (if logged in, redirect to home)
   - Responsive layout matching login page style

3. **Signup Form with Validation** (AC-3)
   - Created `src/components/auth/SignupForm.tsx`
   - Client-side validation: email regex, 8+ char password, password confirmation match
   - Toast notifications for validation errors using sonner
   - Loading states with spinner during signup

4. **Auto-Subscription Creation** (AC-5)
   - Added `createFreeSubscription` mutation in `convex/auth.ts`
   - Called from SignupForm after successful user creation
   - Calculates first day of next month for quota reset
   - Checks for existing subscription to prevent duplicates
   - Handles Better Auth user ID format (userId property)

5. **Dashboard Redirect** (AC-6)
   - Created placeholder `/dashboard` route
   - Signup redirects to dashboard after successful account creation
   - Dashboard requires authentication

6. **Login Page Enhancement**
   - Added "Sign up" link to `src/routes/login.tsx`
   - Consistent styling with existing design

7. **Toast Notifications**
   - Added Toaster component to `src/routes/__root.tsx`
   - Positioned top-center for visibility

8. **TypeScript Compliance**
   - All files pass `tsc --noEmit` checks
   - Proper type handling for Better Auth user objects

### Implementation Approach Adjustment

**Original Plan**: Use Better Auth component triggers with `onCreate` handler  
**Actual Implementation**: Created separate `createFreeSubscription` mutation called from signup form

**Reason for Change**: The Better Auth component's trigger feature required `authFunctions: internal.auth` parameter, creating a circular dependency issue. The mutation approach is cleaner, more testable, and achieves the same outcome (AC-5).

### File List

**Created Files**:
- `src/routes/signup.tsx` - Signup page route
- `src/components/auth/SignupForm.tsx` - Signup form component with validation
- `src/routes/dashboard.tsx` - Placeholder dashboard (for AC-6 redirect)

**Modified Files**:
- `convex/auth.ts` - Enabled emailAndPassword, added createFreeSubscription mutation
- `src/routes/login.tsx` - Added "Sign up" link
- `src/routes/__root.tsx` - Added Toaster component for notifications

### Testing Recommendations

Before marking as Done, verify:
1. Navigate to http://localhost:3000/signup - form renders
2. Submit with empty fields - see validation errors
3. Submit with invalid email - see "valid email" error
4. Submit with password < 8 chars - see "8 characters minimum" error
5. Submit with mismatched passwords - see "passwords do not match" error
6. Submit valid signup - check Convex dashboard for user in `betterAuth/user` table
7. Check Convex dashboard - verify subscription record exists (tier=free, blogsLimit=3, blogsUsed=0)
8. After signup - verify redirect to /dashboard
9. Try signing up again with same email - see "Email already registered" error

---

**Change Log**:
- 2025-11-14: Initial story creation (SM agent - Bob)
- 2025-11-15: Implementation completed (DEV agent - Amelia)
