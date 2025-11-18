# Story 2.3: Password Reset Flow

Status: drafted

## Story

As a **user who forgot their password**,  
I want **to reset my password via email link**,  
so that **I can regain access to my account**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | "Forgot Password" page accessible at /forgot-password | Navigate to /forgot-password, form renders |
| AC-2 | User can request password reset by entering email | Submit email → success message shown |
| AC-3 | Password reset email sent with secure token link | Check email inbox for reset link |
| AC-4 | Reset link navigates to /reset-password page with token in URL | Click email link → see /reset-password?token=... |
| AC-5 | User can enter new password on reset page | Form accepts new password input |
| AC-6 | Successful password reset allows login with new password | Reset password → login with new password → success |
| AC-7 | Expired or invalid tokens show appropriate error message | Use old/fake token → see "Invalid or expired token" error |

## Tasks / Subtasks

- [ ] **Task 1: Configure Email Sending in Better Auth** (AC-3)
  - [ ] Update `convex/auth.ts` sendResetPassword handler:
    ```typescript
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      sendResetPassword: async ({ user, url }) => {
        // For MVP: Console log (development mode)
        console.log(`Password reset for ${user.email}`);
        console.log(`Reset URL: ${url}`);
        
        // TODO Story 2.3: Integrate email service (Resend or SendGrid)
        // Production implementation would call email API:
        // await sendEmail({
        //   to: user.email,
        //   subject: 'Reset Your blogo Password',
        //   html: resetPasswordEmailTemplate(url),
        // });
      },
    },
    ```
  - [ ] For MVP: Manual copy URL from console for testing
  - [ ] Future enhancement: Integrate Resend or SendGrid API
  - [ ] Note: Email integration complexity deferred to post-MVP

- [ ] **Task 2: Create "Forgot Password" Request Page** (AC-1, AC-2)
  - [ ] Create file: `src/routes/forgot-password.tsx`
  - [ ] Set up route structure:
    ```typescript
    import { createFileRoute } from '@tanstack/react-router';
    import { ForgotPasswordForm } from '~/components/auth/ForgotPasswordForm';
    
    export const Route = createFileRoute('/forgot-password')({
      component: ForgotPasswordPage,
    });
    
    function ForgotPasswordPage() {
      return (
        <div className="flex min-h-screen items-center justify-center">
          <ForgotPasswordForm />
        </div>
      );
    }
    ```
  - [ ] Create `src/components/auth/ForgotPasswordForm.tsx`:
    ```typescript
    import { useState } from 'react';
    import { authClient } from '~/lib/auth-client';
    import { Button } from '~/components/ui/button';
    import { Input } from '~/components/ui/input';
    import { Label } from '~/components/ui/label';
    import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
    import { Loader2, Mail, CheckCircle } from 'lucide-react';
    import { toast } from 'sonner';
    
    export function ForgotPasswordForm() {
      const [email, setEmail] = useState('');
      const [loading, setLoading] = useState(false);
      const [emailSent, setEmailSent] = useState(false);
      
      const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!email) {
          toast.error('Please enter your email address');
          return;
        }
        
        try {
          setLoading(true);
          await authClient.forgetPassword({
            email,
            redirectTo: `${window.location.origin}/reset-password`,
          });
          
          setEmailSent(true);
          toast.success('Password reset email sent!');
        } catch (error) {
          toast.error('Failed to send reset email. Please try again.');
        } finally {
          setLoading(false);
        }
      };
      
      if (emailSent) {
        return (
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              <CardTitle className="text-center">Check Your Email</CardTitle>
              <CardDescription className="text-center">
                We've sent a password reset link to <strong>{email}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-center">
                  Click the link in the email to reset your password. 
                  The link will expire in 1 hour.
                </p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.location.href = '/login'}
                >
                  Back to Login
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      }
      
      return (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Forgot Password</CardTitle>
            <CardDescription>
              Enter your email and we'll send you a reset link
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Reset Link
                  </>
                )}
              </Button>
              
              <p className="text-sm text-center text-muted-foreground">
                Remember your password?{' '}
                <a href="/login" className="text-primary hover:underline">
                  Sign in
                </a>
              </p>
            </form>
          </CardContent>
        </Card>
      );
    }
    ```

- [ ] **Task 3: Create Reset Password Page** (AC-4, AC-5, AC-6)
  - [ ] Create file: `src/routes/reset-password.tsx`
  - [ ] Handle token from URL query parameter:
    ```typescript
    import { createFileRoute } from '@tanstack/react-router';
    import { ResetPasswordForm } from '~/components/auth/ResetPasswordForm';
    
    export const Route = createFileRoute('/reset-password')({
      component: ResetPasswordPage,
      validateSearch: (search: Record<string, unknown>) => {
        return {
          token: search.token as string | undefined,
        };
      },
    });
    
    function ResetPasswordPage() {
      const { token } = Route.useSearch();
      
      if (!token) {
        return (
          <div className="flex min-h-screen items-center justify-center">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Invalid Reset Link</CardTitle>
                <CardDescription>
                  This password reset link is invalid or has expired.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full"
                  onClick={() => window.location.href = '/forgot-password'}
                >
                  Request New Link
                </Button>
              </CardContent>
            </Card>
          </div>
        );
      }
      
      return (
        <div className="flex min-h-screen items-center justify-center">
          <ResetPasswordForm token={token} />
        </div>
      );
    }
    ```
  - [ ] Create `src/components/auth/ResetPasswordForm.tsx`:
    ```typescript
    import { useState } from 'react';
    import { authClient } from '~/lib/auth-client';
    import { Button } from '~/components/ui/button';
    import { Input } from '~/components/ui/input';
    import { Label } from '~/components/ui/label';
    import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '~/components/ui/card';
    import { Loader2, CheckCircle } from 'lucide-react';
    import { toast } from 'sonner';
    
    interface ResetPasswordFormProps {
      token: string;
    }
    
    export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
      const [password, setPassword] = useState('');
      const [confirmPassword, setConfirmPassword] = useState('');
      const [loading, setLoading] = useState(false);
      const [success, setSuccess] = useState(false);
      
      const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation
        if (password.length < 8) {
          toast.error('Password must be at least 8 characters');
          return;
        }
        
        if (password !== confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }
        
        try {
          setLoading(true);
          
          // Better Auth reset password method
          await authClient.resetPassword({
            newPassword: password,
          });
          
          setSuccess(true);
          toast.success('Password reset successfully!');
          
          // Redirect to login after 2 seconds
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
          
        } catch (error: any) {
          // Handle expired/invalid token (AC-7)
          if (error.message?.includes('expired') || 
              error.message?.includes('invalid')) {
            toast.error('This reset link has expired or is invalid');
          } else {
            toast.error('Failed to reset password. Please try again.');
          }
        } finally {
          setLoading(false);
        }
      };
      
      if (success) {
        return (
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              <CardTitle className="text-center">Password Reset!</CardTitle>
              <CardDescription className="text-center">
                Your password has been successfully reset. 
                Redirecting to login...
              </CardDescription>
            </CardHeader>
          </Card>
        );
      }
      
      return (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Reset Password</CardTitle>
            <CardDescription>
              Enter your new password below
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  'Reset Password'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      );
    }
    ```

- [ ] **Task 4: MVP Email Workaround** (AC-3)
  - [ ] Since email integration is complex, use console-based testing for MVP:
    1. User enters email on /forgot-password
    2. Reset URL logged to Convex logs (visible in dashboard)
    3. Developer manually copies URL from logs
    4. Paste URL in browser to test reset flow
  - [ ] Document this limitation in user-facing docs
  - [ ] Add TODO comment for email service integration

- [ ] **Task 5: Test Password Reset Flow** (AC-1 through AC-7)
  - [ ] Test request password reset:
    - [ ] Navigate to /forgot-password
    - [ ] Enter registered email
    - [ ] See success message
    - [ ] Check Convex logs for reset URL
  - [ ] Test reset with valid token:
    - [ ] Copy reset URL from logs
    - [ ] Navigate to reset URL
    - [ ] See reset password form
    - [ ] Enter new password (min 8 chars)
    - [ ] Confirm new password matches
    - [ ] Submit → see success message
    - [ ] Redirected to /login
  - [ ] Test login with new password:
    - [ ] Use new password to log in
    - [ ] Verify successful authentication
  - [ ] Test invalid token (AC-7):
    - [ ] Modify token in URL (change random characters)
    - [ ] See "Invalid or expired token" error
  - [ ] Test expired token (manual expiry check):
    - [ ] Tokens expire after 1 hour (Better Auth default)
    - [ ] Wait or manually expire in DB (optional)
  - [ ] Test validation errors:
    - [ ] Password < 8 chars → error
    - [ ] Mismatched passwords → error

- [ ] **Task 6: Add Password Strength Indicator** (Enhancement - Optional)
  - [ ] Visual indicator during password entry:
    ```typescript
    const getPasswordStrength = (pwd: string): 'weak' | 'medium' | 'strong' => {
      if (pwd.length < 8) return 'weak';
      if (pwd.length < 12) return 'medium';
      return 'strong';
    };
    
    const strength = getPasswordStrength(password);
    const strengthColors = {
      weak: 'bg-red-500',
      medium: 'bg-yellow-500',
      strong: 'bg-green-500',
    };
    
    <div className="h-2 w-full bg-gray-200 rounded">
      <div 
        className={`h-full rounded ${strengthColors[strength]}`}
        style={{ width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%' }}
      />
    </div>
    ```
  - [ ] **MVP Decision**: Skip for now, implement if time permits

- [ ] **Task 7: Update Login Page Link** (AC-1)
  - [ ] Ensure "Forgot password?" link points to /forgot-password
  - [ ] Already included in Story 2.2 login form

- [ ] **Task 8: Document Email Integration Plan** (Future Enhancement)
  - [ ] Create `docs/email-integration.md` with:
    - Recommended services: Resend (preferred), SendGrid, AWS SES
    - Implementation steps
    - Email template design requirements
    - Cost estimates
  - [ ] Add to project backlog for post-MVP

## Dev Notes

### Architecture Context

Password reset is a critical security feature that enables account recovery without compromising security. Better Auth provides built-in token generation and validation.

**Reset Flow**:
```
User requests reset
→ Better Auth generates secure token
→ Token stored in database with expiry (1 hour default)
→ Email sent with reset link (MVP: console log)
→ User clicks link with token
→ Better Auth validates token
→ New password hashed and stored
→ Old sessions invalidated
```

**Security Considerations**:
- Tokens are cryptographically random (Better Auth handles this)
- Tokens expire after 1 hour (prevents long-term link sharing)
- One-time use: Token invalidated after password reset
- No user enumeration: Same "email sent" message for valid/invalid emails

[Source: Architecture best practices for password reset flows]

### Technical Implementation Notes

1. **Better Auth Methods**:
   - `authClient.forgetPassword({ email, redirectTo })`: Request reset
   - `authClient.resetPassword({ newPassword })`: Complete reset with token
   - Token automatically parsed from URL by Better Auth

2. **Token Handling**:
   - Better Auth creates token in `passwordResetTokens` table (auto-managed)
   - Token format: URL-safe random string
   - Expiry: 1 hour (configurable in Better Auth config)
   - Validation: Automatic by Better Auth

3. **MVP Email Strategy**:
   - **Development**: Console log reset URL
   - **Production**: Requires email service integration
   - **Deferral Rationale**: Email setup complex, not blocking for MVP demo
   - **Future**: Integrate Resend (modern, simple API, generous free tier)

4. **URL Structure**:
   - Forgot password: `/forgot-password`
   - Reset password: `/reset-password?token=<secure-token>`
   - Token passed via query parameter

5. **User Experience**:
   - Clear success/error messages
   - Visual feedback (icons, colors)
   - Auto-redirect after successful reset
   - Graceful handling of expired tokens

6. **Error Scenarios**:
   - Invalid token: "Link expired or invalid"
   - Email not found: Same message as valid (prevents email enumeration)
   - Network error: "Please try again"
   - Validation errors: Specific messages

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 2.1: Email/password enabled ✅
- Story 2.2: Login form working ✅

**Email Service Options** (Post-MVP):
- **Resend** (Recommended): 
  - Free tier: 100 emails/day
  - Modern API, great DX
  - Installation: `npm install resend`
- **SendGrid**:
  - Free tier: 100 emails/day
  - Well-established
  - More complex setup
- **AWS SES**:
  - Very cheap ($0.10/1000 emails)
  - Requires AWS account setup

### Project Structure Alignment

**New Files Created**:
```
src/
├── routes/
│   ├── forgot-password.tsx           # Request password reset
│   └── reset-password.tsx            # Reset with token
└── components/
    └── auth/
        ├── ForgotPasswordForm.tsx    # Email input form
        └── ResetPasswordForm.tsx     # New password form
```

**Modified Files**:
- `convex/auth.ts`: sendResetPassword handler (console log for MVP)

[Source: docs/architecture.md#Complete Project Structure]

### Testing Checklist

- [ ] /forgot-password route accessible
- [ ] Email input form renders correctly
- [ ] Form submission triggers Better Auth reset request
- [ ] Success message shown after submission
- [ ] Reset URL logged to Convex console (MVP)
- [ ] Reset URL includes valid token
- [ ] /reset-password route accessible with token
- [ ] Reset form renders with password inputs
- [ ] Password validation works (min 8 chars, match confirmation)
- [ ] Successful reset saves new password
- [ ] Login with new password works
- [ ] Old password no longer works
- [ ] Invalid token shows error message
- [ ] Expired token handled gracefully (1 hour expiry)
- [ ] Mobile responsive design
- [ ] No sensitive info in error messages

### Common Issues & Troubleshooting

**Issue**: "Reset URL not appearing in console"
- **Solution**: Check Convex dashboard logs, ensure sendResetPassword handler has console.log

**Issue**: "Token not found in URL"
- **Solution**: Verify Better Auth redirectTo URL format, check token query parameter

**Issue**: "Password reset not working"
- **Solution**: Check Better Auth config has resetPassword enabled, verify token not expired

**Issue**: "Can't login with new password"
- **Solution**: Verify password was actually updated (check database), clear browser cache, try incognito

**Issue**: "Error: 'forgetPassword' is not a function"
- **Solution**: Update @convex-dev/better-auth to latest version, check Better Auth docs for correct method name

**Issue**: "Token expired immediately"
- **Solution**: Check Better Auth token expiry config, default is 1 hour

**Issue**: "Same token works multiple times"
- **Solution**: Verify Better Auth invalidates tokens after use (should be automatic)

### References

- [Architecture: Better Auth Integration](../architecture.md#ADR-003)
- [Architecture: Security Architecture](../architecture.md#Security-Architecture)
- [Story 2.1: Email/Password Registration](./2-1-email-password-registration.md)
- [Story 2.2: Email/Password Login](./2-2-email-password-login.md)
- [Better Auth Password Reset Docs](https://www.better-auth.com/docs/authentication/password-reset)
- [Better Auth Example Repo](C:\Users\Admin\Desktop\blog\better-auth\examples\tanstack)
- [OWASP Password Reset Best Practices](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)

### Learnings from Previous Stories

**From Story 1.3 (Better Auth Setup)**:
- Better Auth manages token tables automatically
- Session management handled by component
- HTTP-only cookies for security

**From Story 2.1 (Email/Password Registration)**:
- Password validation: min 8 characters
- Toast notification patterns
- Form component structure

**From Story 2.2 (Email/Password Login)**:
- Consistent error messaging
- Loading states and UX patterns
- Navigation after authentication

**Key Security Pattern**: Generic Error Messages
```typescript
// DON'T reveal if email exists
if (emailNotFound) {
  return "User not found";
}

// DO use generic message
return "If that email exists, we sent a reset link";
```

This prevents attackers from enumerating registered emails.

## Dev Agent Record

### Context Reference

<!-- Story context XML will be added by story-context workflow -->

### Agent Model Used

_To be filled by DEV agent during implementation_

### Debug Log References

_To be filled by DEV agent during implementation_

### Completion Notes List

_To be filled by DEV agent after implementation_

### File List

_To be filled by DEV agent after implementation_

---

**Change Log**:
- 2025-11-14: Initial story creation (SM agent - Bob)
