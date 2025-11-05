# Wed2Feed Project Overview

## Vision
Wed2Feed is a comprehensive food donation platform that connects wedding caterers, restaurants, and food donors with verified NGOs to reduce food waste and help feed those in need.

## Current Status ✅

### ✅ Completed Features
- **User Authentication**: Role-based auth (Donor, NGO, Admin) with NextAuth.js
- **Donation Management**: Create, edit, delete donations with photo uploads
- **NGO Dashboard**: Browse nearby donations, accept and track collections
- **Admin Panel**: User verification and platform management
- **Real-time Notifications**: Instant alerts for donation lifecycle events
- **Location Services**: GPS-based donation discovery with geolocation
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Database Integration**: MySQL with Prisma ORM and optimized schema
- **API Architecture**: RESTful endpoints with proper error handling
- **Build System**: Clean TypeScript compilation with no errors

### 🔧 Technical Stack
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4.0
- **Backend**: Next.js API Routes
- **Database**: MySQL 8.0 with Prisma ORM v6.18.0
- **Authentication**: NextAuth.js 4.24.13
- **Deployment**: Vercel-ready

### 📊 Database Schema
- **Users**: Role-based (DONOR, NGO, ADMIN) with profile management
- **Donations**: Full lifecycle tracking with status management
- **Notifications**: Real-time alerts for all platform events
- **Optimized**: Proper indexing and relations for performance

## Quick Start 🚀

```bash
# Clone and setup
git clone <repo-url>
cd wed2feed
npm run setup

# Start development
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Test Accounts 🔑
- **Donor**: `donor@test.com` / `password123`
- **NGO**: `ngo@test.com` / `password123`

## Project Structure 📁

```
wed2feed/
├── 📖 README.md              # Main project documentation
├── 📖 API_DOCUMENTATION.md   # Complete API reference
├── 📖 DEPLOYMENT_GUIDE.md    # Production deployment guide
├── 📖 DEVELOPMENT_GUIDE.md   # Development setup instructions
├── 📖 CONTRIBUTING.md        # Contribution guidelines
├── 🔧 prisma/schema.prisma   # Database schema
├── 🌐 src/app/              # Next.js App Router pages
├── 🧩 src/components/       # React components
├── 🔗 src/lib/              # Utility functions
└── 🧪 seed.js               # Test data seeding
```

## Key Features 🌟

### For Donors
- ✅ Post donations with photos and details
- ✅ Real-time status tracking
- ✅ Edit/delete donations before acceptance
- ✅ Dashboard with donation analytics

### For NGOs
- ✅ Browse nearby available donations
- ✅ Accept donations for pickup
- ✅ Track collection and completion
- ✅ Profile management with statistics

### For Admins
- ✅ Verify user accounts
- ✅ Monitor platform activity
- ✅ Manage donations and users
- ✅ View analytics and reports

### Platform Features
- ✅ Real-time notifications system
- ✅ Location-based donation discovery
- ✅ Photo verification for transparency
- ✅ Mobile-responsive design
- ✅ Secure authentication and authorization

## Development Commands 💻

```bash
# Development
npm run dev              # Start development server
npm run build           # Production build
npm run start           # Production server
npm run lint            # Code linting
npm run type-check      # TypeScript checking

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema to database
npm run db:studio       # Open Prisma Studio
npm run db:seed         # Seed test data
npm run db:migrate      # Create migration
npm run db:reset        # Reset database

# Utilities
npm run clean           # Clear caches
npm run setup           # Complete setup
npm run test:all        # Run all checks
```

## API Endpoints 📡

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth.js auth

### Donations
- `GET /api/donations` - List donations
- `POST /api/donations` - Create donation
- `PUT /api/donations/[id]` - Update donation
- `DELETE /api/donations/[id]` - Delete donation
- `POST /api/donations/[id]/accept` - Accept donation
- `POST /api/donations/[id]/collect` - Mark collected
- `POST /api/donations/[id]/complete` - Mark completed

### Users & Admin
- `GET /api/users/profile` - User profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users` - List users (admin)
- `POST /api/users/[id]/verify` - Verify user (admin)

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications` - Mark as read

## Environment Variables 🔐

```env
DATABASE_URL="mysql://user:pass@localhost:3306/wed2feed"
NEXTAUTH_SECRET="your-random-secret"
NEXTAUTH_URL="http://localhost:3000"
```

## Deployment 🚀

### Vercel (Recommended)
1. Connect GitHub repository
2. Add environment variables
3. Deploy automatically

### Docker
```bash
docker-compose up -d
```

### Manual Server
```bash
npm run build
npm start
```

## Contributing 🤝

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Make changes and test thoroughly
4. Submit pull request with description
5. Follow coding standards and guidelines

## Future Enhancements 🔮

### High Priority
- [ ] Chat system between donors and NGOs
- [ ] Rating and review system
- [ ] Advanced analytics dashboard
- [ ] Emergency mode for urgent needs
- [ ] Pickup scheduling system

### Medium Priority
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Bulk donation management
- [ ] NGO verification badges
- [ ] Donor recognition system

### Nice to Have
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Advanced search and filters
- [ ] Integration with food banks
- [ ] Sustainability tracking

## Impact Metrics 📈

- **Food Waste Reduced**: Track pounds of food saved
- **People Fed**: Count beneficiaries served
- **NGOs Supported**: Number of verified partners
- **Donations Facilitated**: Total successful matches

## Support 📞

- **Documentation**: Comprehensive guides included
- **Issues**: GitHub Issues for bug reports
- **Discussions**: GitHub Discussions for questions
- **Email**: Contact maintainers for support

---

**Wed2Feed** - Making a difference, one meal at a time. 🍽️❤️

*Built with ❤️ using Next.js, TypeScript, and modern web technologies.*