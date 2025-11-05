# Wed2Feed Development Setup Guide

## Prerequisites

Before setting up the development environment, ensure you have the following installed:

### Required Software
- **Node.js**: Version 18.0 or higher
- **MySQL**: Version 8.0 or higher
- **Git**: Latest version
- **npm**: Comes with Node.js (or yarn/pnpm)

### Optional Tools
- **VS Code**: Recommended IDE with extensions
- **Postman/Insomnia**: For API testing
- **MySQL Workbench**: For database management
- **GitHub Desktop**: For Git GUI

## Quick Setup (5 minutes)

### 1. Clone and Install
```bash
# Clone the repository
git clone <repository-url>
cd wed2feed

# Install dependencies
npm install
```

### 2. Database Setup
```bash
# Start MySQL service (if using local MySQL)
sudo systemctl start mysql  # Linux
# or
brew services start mysql   # macOS

# Create database
mysql -u root -p
CREATE DATABASE wed2feed;
EXIT;
```

### 3. Environment Configuration
```bash
# Copy environment template
cp .env .env.local

# Edit .env.local with your settings
# DATABASE_URL="mysql://root:password@localhost:3306/wed2feed"
# NEXTAUTH_SECRET="your-random-secret-here"
# NEXTAUTH_URL="http://localhost:3000"
```

### 4. Database Initialization
```bash
# Generate Prisma client
npx prisma generate

# Push database schema
npx prisma db push

# Seed with test data
node seed.js
```

### 5. Start Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) and you're ready to develop!

## Detailed Setup Instructions

### Node.js Installation

#### Windows
1. Download from [nodejs.org](https://nodejs.org/)
2. Run installer
3. Verify: `node --version` and `npm --version`

#### macOS
```bash
# Using Homebrew
brew install node

# Or using nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

#### Linux (Ubuntu/Debian)
```bash
# Using apt
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### MySQL Installation

#### Windows
1. Download MySQL Installer from [mysql.com](https://dev.mysql.com/downloads/installer/)
2. Run installer and select "Developer Default" setup
3. Set root password during installation

#### macOS
```bash
# Using Homebrew
brew install mysql
brew services start mysql

# Secure installation
mysql_secure_installation
```

#### Linux (Ubuntu)
```bash
# Install MySQL
sudo apt update
sudo apt install mysql-server

# Secure installation
sudo mysql_secure_installation

# Start service
sudo systemctl start mysql
sudo systemctl enable mysql
```

### VS Code Setup (Recommended)

#### Essential Extensions
- **TypeScript and JavaScript Language Features** (built-in)
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Prisma** - Database schema support
- **Tailwind CSS IntelliSense** - CSS framework support
- **Auto Rename Tag** - HTML/JSX tag renaming
- **Bracket Pair Colorizer** - Better bracket visualization

#### Recommended Settings
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative",
  "emmet.includeLanguages": {
    "typescript": "html",
    "typescriptreact": "html"
  }
}
```

## Project Structure Overview

```
wed2feed/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/            # API routes
│   │   ├── auth/           # Authentication pages
│   │   ├── dashboard/      # Donor dashboard
│   │   ├── ngo/            # NGO dashboard
│   │   ├── admin/          # Admin panel
│   │   └── globals.css     # Global styles
│   ├── components/         # React components
│   ├── lib/                # Utility libraries
│   └── types/              # TypeScript definitions
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Database migrations
├── public/                 # Static assets
└── package.json            # Dependencies and scripts
```

## Development Workflow

### 1. Branching Strategy
```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "Add: descriptive commit message"

# Push to remote
git push origin feature/your-feature-name
```

### 2. Code Quality
```bash
# Run linting
npm run lint

# Type checking
npx tsc --noEmit

# Build check
npm run build
```

### 3. Database Changes
```bash
# After schema changes
npx prisma generate
npx prisma db push

# Create migration (for production)
npx prisma migrate dev --name your-migration-name
```

### 4. Testing
```bash
# Start development server
npm run dev

# Test different user roles
# Donor: donor@test.com / password123
# NGO: ngo@test.com / password123
```

## Common Development Tasks

### Adding a New API Endpoint

1. **Create the route file**
   ```typescript
   // src/app/api/example/route.ts
   import { NextRequest, NextResponse } from 'next/server';

   export async function GET() {
     return NextResponse.json({ message: 'Hello World' });
   }
   ```

2. **Add to API documentation**
   Update `API_DOCUMENTATION.md` with the new endpoint

### Creating a New Component

1. **Create component file**
   ```typescript
   // src/components/ExampleComponent.tsx
   'use client';

   export default function ExampleComponent() {
     return <div>Example Component</div>;
   }
   ```

2. **Add to component exports** (if needed)
   ```typescript
   // src/components/index.ts
   export { default as ExampleComponent } from './ExampleComponent';
   ```

### Database Schema Changes

1. **Update schema.prisma**
   ```prisma
   model Example {
     id        String @id @default(cuid())
     name      String
     createdAt DateTime @default(now())
   }
   ```

2. **Generate and push**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

### Adding Environment Variables

1. **Add to .env.local**
   ```env
   NEW_VARIABLE=your-value
   ```

2. **Use in code**
   ```typescript
   const value = process.env.NEW_VARIABLE;
   ```

## Debugging Tips

### Common Issues

#### Port Already in Use
```bash
# Find process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

#### Database Connection Issues
```bash
# Test MySQL connection
mysql -u root -p -e "SELECT 1;"

# Check DATABASE_URL format
echo $DATABASE_URL

# Reset Prisma client
npx prisma generate --force
```

#### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Clear node_modules
rm -rf node_modules package-lock.json
npm install

# Check TypeScript errors
npx tsc --noEmit
```

### Development Tools

#### Prisma Studio (Database GUI)
```bash
npx prisma studio
# Opens http://localhost:5555
```

#### Next.js Debug Mode
```bash
NODE_OPTIONS='--inspect' npm run dev
# Use Chrome DevTools for debugging
```

#### API Testing
```bash
# Using curl
curl -X GET http://localhost:3000/api/donations

# Or use Postman/Insomnia with the API documentation
```

## Performance Optimization

### Development Best Practices
- Use React DevTools for component debugging
- Enable React Strict Mode for development
- Use Next.js built-in performance monitoring
- Profile database queries with Prisma

### Code Quality Tools
```bash
# ESLint for code quality
npm run lint

# TypeScript for type checking
npx tsc --noEmit

# Bundle analyzer
npm install --save-dev @next/bundle-analyzer
```

## Testing Strategy

### Manual Testing Checklist
- [ ] User registration flow
- [ ] Authentication (sign in/out)
- [ ] Role-based access control
- [ ] Donation creation and management
- [ ] NGO donation acceptance
- [ ] Admin user verification
- [ ] Notification system
- [ ] Mobile responsiveness
- [ ] Error handling

### Automated Testing (Future)
```bash
# Install testing framework
npm install --save-dev jest @testing-library/react

# Add test scripts to package.json
"test": "jest",
"test:watch": "jest --watch"
```

## Deployment Preparation

### Pre-deployment Checklist
- [ ] All tests pass
- [ ] No console errors
- [ ] Optimized images and assets
- [ ] Environment variables configured
- [ ] Database schema migrated
- [ ] Documentation updated

### Local Production Build Test
```bash
# Build for production
npm run build

# Test production build
npm start
```

## Getting Help

### Resources
- **Next.js Documentation**: [nextjs.org/docs](https://nextjs.org/docs)
- **Prisma Documentation**: [prisma.io/docs](https://www.prisma.io/docs)
- **Tailwind CSS**: [tailwindcss.com/docs](https://tailwindcss.com/docs)
- **NextAuth.js**: [next-auth.js.org](https://next-auth.js.org)

### Community Support
- Create issues in the repository
- Check existing issues and solutions
- Join development discussions

---

**Happy coding!** 🎉 Your Wed2Feed development environment is ready. Start building features that make a difference in reducing food waste!