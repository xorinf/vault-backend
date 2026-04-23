# Vault Backend

College resource-sharing platform backend. Built with Node.js, Express, and MongoDB.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express
- **Database**: MongoDB (Mongoose ODM)
- **Validation**: Zod
- **Auth**: JWT (access + refresh tokens) with bcrypt
- **File Storage**: Cloudinary
- **Rate Limiting**: express-rate-limit

## Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/vault-backend.git
cd vault-backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your values

# Start development server
npm run dev
```

The server runs on `http://localhost:5000` by default.

## API Endpoints

### Auth
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/v1/auth/register` | Register | No |
| POST | `/api/v1/auth/login` | Login | No |
| POST | `/api/v1/auth/refresh` | Refresh tokens | No |
| GET | `/api/v1/auth/me` | Current user | Yes |
| POST | `/api/v1/auth/logout` | Logout | Yes |

### Resources
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/v1/resources` | List (paginated) | No |
| GET | `/api/v1/resources/search` | Full-text search | No |
| GET | `/api/v1/resources/:id` | Get by ID | No |
| POST | `/api/v1/resources` | Create (with file) | Yes |
| PUT | `/api/v1/resources/:id` | Update | Yes |
| DELETE | `/api/v1/resources/:id` | Delete | Yes |

### Votes
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/v1/votes/resources/:id` | Cast vote | Yes |
| DELETE | `/api/v1/votes/resources/:id` | Remove vote | Yes |
| GET | `/api/v1/votes/resources/:id` | Vote status | Yes |

### Tags
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/v1/tags` | List all | No |
| GET | `/api/v1/tags/popular` | Popular tags | No |
| POST | `/api/v1/tags` | Create (admin) | Yes |

### Comments
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/v1/comments/resources/:id` | List for resource | No |
| POST | `/api/v1/comments/resources/:id` | Add comment | Yes |
| PUT | `/api/v1/comments/:id` | Edit comment | Yes |
| DELETE | `/api/v1/comments/:id` | Delete comment | Yes |

## Project Structure

```
src/
  config/       - Environment, database, Cloudinary configs
  controllers/  - HTTP handlers
  services/     - Business logic
  models/       - Mongoose schemas
  routes/       - Route definitions
  middleware/   - Auth, validation, error handling, uploads, rate limiting
  utils/        - ApiError, ApiResponse, asyncHandler, tokens, logger
  validators/   - Zod schemas
ping/           - .http files for API testing
```

## Testing

Use the `.http` files in the `ping/` folder with the REST Client VS Code extension to test all endpoints.

## License

ISC
