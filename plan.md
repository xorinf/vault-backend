# Vault Backend - Project Plan and Notes

## What is Vault?

A college resource-sharing platform where students can upload, discover, vote on, and discuss academic resources like notes, PDFs, and study materials. Built as a startup product, not a class project.

---

## Architecture Decisions

### Why Express over Fastify?
- Express has a larger ecosystem and more middleware options
- Easier to find help and hire developers who know it
- Performance difference is negligible at our scale (sub-10k users)
- Can migrate to Fastify later if needed, the service layer stays the same

### Why MongoDB over PostgreSQL?
- Our data is document-heavy (resources, notes, comments)
- Schema flexibility helps during rapid iteration phase
- MongoDB Atlas free tier gives us 512MB, enough for MVP
- Mongoose ODM makes schema validation easy without raw queries

### Why Zod over Joi?
- Better error messages out of the box
- Smaller bundle size
- Composable schemas with transforms
- Works well with both TypeScript and plain JavaScript

### Why Cloudinary over S3?
- Generous free tier (25GB storage, 25GB bandwidth/month)
- Built-in CDN (no separate CloudFront setup)
- Image transformations included (resize, crop, optimize)
- Much less setup code compared to S3 + presigned URLs

---

## Database Schema Notes

### Denormalized Fields
- `Resource.voteCount` is denormalized from the Vote collection for performance.
  Every vote/unvote updates this counter atomically.
  This avoids aggregation queries on every resource listing.
- `Tag.usageCount` is similarly denormalized for the "popular tags" endpoint.

### Why Compound Index on Votes?
- `{ user: 1, resource: 1 }` with `unique: true` on the Vote model
- This prevents duplicate votes at the database level, not just application level
- Even if two requests hit simultaneously, only one will succeed

### Text Search
- MongoDB text index on `Resource.title` and `Resource.description`
- Good enough for MVP. Switch to Elasticsearch or Algolia when search
  becomes a core differentiator.

---

## Security Measures

1. **Password Hashing**: bcrypt with salt rounds = 10
2. **JWT Access Tokens**: Short-lived (15 min default)
3. **JWT Refresh Tokens**: Long-lived (7 days), stored in DB for revocation
4. **Token Rotation**: Every refresh issues a new refresh token and invalidates the old one
5. **Rate Limiting**: 100 req/15min general, 20 req/15min for auth endpoints
6. **Input Validation**: Every endpoint validates input with Zod before processing
7. **CORS**: Configured to only accept requests from the frontend origin
8. **Cookie Security**: httpOnly, secure (in production), sameSite strict

---

## API Response Format

Every response follows this structure:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Description of what happened",
  "data": {}
}
```

Errors follow:
```json
{
  "success": false,
  "message": "What went wrong",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

---

## Scaling Roadmap

### Phase 1 (Current - MVP)
- Basic CRUD for resources, tags, comments
- JWT auth
- File uploads via Cloudinary
- Voting system
- Text search

### Phase 2 (Post-Launch)
- Redis caching for popular resources and search results (Upstash free tier)
- Email verification for registration
- Password reset flow
- User profiles with upload history

### Phase 3 (Growth)
- Doubt/answer forum feature
- Real-time notifications with Socket.io
- Collaborative whiteboard (Socket.io)
- College-based private communities
- Moderation tools and reporting

### Phase 4 (Scale)
- Move file storage to S3 if Cloudinary limits are hit
- Add Elasticsearch for advanced search
- GitHub Actions CI/CD pipeline
- Docker containerization
- Monitoring with Grafana Cloud

---

## Common Gotchas

1. **Express 5**: We are using Express 5 (installed as latest). The error handling
   works slightly differently -- async errors in route handlers are caught
   automatically, but we still use asyncHandler for explicit control.

2. **Multer + Validation Order**: In resource creation, multer runs before Zod
   validation. This means the file is uploaded to Cloudinary even if validation
   fails. To fix this properly, you would need to upload to a temp location first.
   For MVP this is acceptable since failed uploads are rare.

3. **Cloudinary Cleanup**: When deleting a resource, we destroy the Cloudinary
   file using its public ID. If the deletion fails (network error), the file
   becomes orphaned. Add a cleanup cron job in Phase 2.

4. **Vote Count Consistency**: The denormalized voteCount could drift from
   actual votes if there is a crash between the Vote write and the Resource
   update. Add a periodic reconciliation job in Phase 2.

---

## Folder Structure Reference

```
src/
  config/       -> Environment, database, and third-party service configs
  controllers/  -> HTTP request/response handling (thin, delegates to services)
  services/     -> Business logic (testable, no HTTP awareness)
  models/       -> Mongoose schemas and model definitions
  routes/       -> Express route definitions and middleware wiring
  middleware/   -> Auth, validation, error handling, file upload, rate limiting
  utils/        -> Shared helpers (ApiError, ApiResponse, asyncHandler, tokens, logger)
  validators/   -> Zod schemas for request validation
  app.js        -> Express app configuration
  server.js     -> Entry point (boots DB, Cloudinary, starts listening)

ping/           -> .http files for API testing (use with REST Client extension)
```

---

## Running the Project

1. Copy `.env.example` to `.env` and fill in your values
2. `npm install`
3. `npm run dev` (starts with nodemon for hot reloading)
4. Hit `http://localhost:5000/health` to verify

---

## Deployment Notes (for later)

- Render.com free tier for hosting
- Set all .env values in Render dashboard
- Connect GitHub repo for auto-deploy on push to main
- Add a Procfile or use the default `npm start` command
