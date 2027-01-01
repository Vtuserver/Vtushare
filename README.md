# VTUSHARE (test-mode starter)
1. Create a MongoDB Atlas cluster, a database user, and allow network access for Vercel (0.0.0.0/0 for testing). Copy the connection string, adding `/vtushare` as the database name.
2. Upload this folder to a GitHub repository, then import it in Vercel.
3. Add MONGODB_URI, AUTH_SECRET and ADMIN_KEY (see .env.example) and deploy.
4. Register, then fund the account at /admin.

Prices live in the `plans` collection, in kobo.
Before real money: VTU provider and payment integrations, pending/refund handling, email verification, password reset, real admin accounts with MFA, rate limiting, tests and a security review.

####################


########################