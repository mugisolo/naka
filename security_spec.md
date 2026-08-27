# Security Specification: Naka's Best Premium Briquettes

## Data Invariants & Zero-Trust Policies
1. **Public Catalog Visibility**: Briquette products and approved customer reviews must be publicly readable to allow retail customers and institutional buyers to browse without logging in.
2. **Order Integrity**: Orders must have valid items, positive totals, contact information, and immutable order IDs. Customers can create orders and view their own orders or query by order number.
3. **Internal Operational Records**: Raw materials, production batches, expenses, tax records, worker attendance, and distributor records require authentication and staff/owner privileges.
4. **Admin Protection**: Administrative and owner operations are restricted to authenticated owners/admins (e.g. `mugisolo@gmail.com`).

## The Dirty Dozen Payloads Handled
1. Modifying another customer's order status.
2. Injecting negative or zero pricing into products.
3. Submitting reviews with unapproved status or missing ratings.
4. Tampering with production batch timestamps.
5. Unauthorized deletion of raw material inventories.
6. Accessing internal expense receipts without authorization.
7. Modifying tax records without admin privileges.
8. Injecting unbounded character strings into document IDs.
9. Attempting shadow field injection in order documents.
10. Spoofing user roles or distributor identities.
11. Bypassing stock verification during order checkout.
12. Deleting operational logs or delivery tracking records.
