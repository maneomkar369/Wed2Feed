# Wed2Feed - Food Donation Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.0.1-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.18.0-green)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)](https://www.mysql.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-blue)](https://tailwindcss.com/)

A comprehensive food donation platform that connects wedding caterers, restaurants, and food donors with verified NGOs to reduce food waste and help feed those in need.

## 🌟 Features

### For Donors
- **Post Donations**: Easily create donation listings with food details, photos, and location
- **Real-time Tracking**: Monitor donation status from posting to completion
- **Edit/Delete Donations**: Manage your donations before they're accepted
- **Dashboard Analytics**: View donation statistics and history
- **Notification System**: Get updates on donation lifecycle events

### For NGOs
- **Browse Nearby Donations**: View available donations on an interactive map
- **Accept Donations**: Claim donations for pickup and distribution
- **Collection Tracking**: Mark donations as collected and completed
- **Profile Management**: Update NGO information and operating hours
- **Performance Metrics**: Track accepted and completed donations

### For Administrators
- **User Management**: Verify and manage donor/NGO accounts
- **Donation Oversight**: Monitor all platform activities
- **Analytics Dashboard**: View platform-wide statistics
- **Content Moderation**: Ensure platform integrity

### Core Features
- **Real-time Notifications**: Instant alerts for all donation events
- **Location Services**: GPS-based donation discovery
- **Photo Verification**: Visual confirmation of food quality
- **Role-based Access**: Secure authentication with different user types
- **Responsive Design**: Mobile-friendly interface
- **Data Analytics**: Comprehensive reporting and insights

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4.0
- **Backend**: Next.js API Routes
- **Database**: MySQL 8.0 with Prisma ORM
- **Authentication**: NextAuth.js 4
- **Deployment**: Vercel-ready

### Database Schema

#### Core Models
- **User**: Donors, NGOs, and admins with role-based permissions
- **Donation**: Food listings with status tracking and relationships
- **Notification**: Real-time alerts for platform events

#### Enums
- **Role**: DONOR, NGO, ADMIN
- **Status**: AVAILABLE, ACCEPTED, COLLECTED, COMPLETED
- **NotificationType**: Various event types for notifications

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd wed2feed
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env .env.local
   ```

   Edit `.env.local` with your configuration:
   ```env
   # Database
   DATABASE_URL="mysql://username:password@localhost:3306/wed2feed"

   # NextAuth.js
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate

   # Run database migrations
   npx prisma db push

   # Seed with test data
   node seed.js
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Database Setup

### MySQL Configuration
1. Create a MySQL database named `wed2feed`
2. Update the `DATABASE_URL` in your `.env.local` file
3. Run Prisma migrations to create tables

### Seeding Test Data
The `seed.js` file creates test users:
- **Donor**: `donor@test.com` / `password123`
- **NGO**: `ngo@test.com` / `password123`

## 🔧 API Documentation

### Authentication Endpoints
- `POST /api/auth/[...nextauth]` - NextAuth.js authentication
- `POST /api/auth/register` - User registration

### Donation Endpoints
- `GET /api/donations` - List donations (filtered by user role)
- `POST /api/donations` - Create new donation
- `PUT /api/donations/[id]` - Update donation (donors only)
- `DELETE /api/donations/[id]` - Delete donation (donors only)
- `POST /api/donations/[id]/accept` - Accept donation (NGOs only)
- `POST /api/donations/[id]/collect` - Mark as collected
- `POST /api/donations/[id]/complete` - Mark as completed

### User Management
- `GET /api/users` - List all users (admin only)
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/[id]/verify` - Verify user (admin only)
- `DELETE /api/admin/users/[id]` - Delete user (admin only)

### Notification System
- `GET /api/notifications` - Get user notifications
- `POST /api/notifications` - Mark notifications as read

### Admin Endpoints
- `GET /api/admin/stats` - Platform statistics
- `DELETE /api/admin/donations/[id]` - Delete any donation
- `POST /api/admin/users/[id]/verify` - Verify any user

## 🎨 User Interface

### Landing Page
- Hero section with platform value proposition
- Feature highlights for different user types
- Call-to-action for registration

### Authentication
- Sign in/Sign up forms
- Role selection during registration
- Password hashing with bcryptjs

### Donor Dashboard
- Donation posting form with photo upload
- Donation management (edit/delete)
- Real-time status tracking
- Statistics overview

### NGO Dashboard
- Map view of nearby donations
- Donation acceptance workflow
- Collection and completion tracking
- Profile management

### Admin Panel
- User verification queue
- Platform analytics
- Content moderation tools

## 🔒 Security Features

- **Authentication**: JWT-based session management
- **Authorization**: Role-based access control
- **Input Validation**: Server-side validation on all endpoints
- **SQL Injection Protection**: Prisma ORM parameterized queries
- **XSS Protection**: React's built-in sanitization
- **CSRF Protection**: NextAuth.js security measures

## 📱 Mobile Responsiveness

The platform is fully responsive and optimized for:
- Desktop computers
- Tablets
- Mobile phones
- Different screen sizes and orientations

## 🧪 Testing

### Manual Testing Checklist
- [ ] User registration and authentication
- [ ] Donation creation and management
- [ ] NGO donation acceptance workflow
- [ ] Admin user verification
- [ ] Notification system functionality
- [ ] Mobile responsiveness
- [ ] Error handling and edge cases

### Test Accounts
Use the seeded test accounts for testing different user roles.

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Set up MySQL database (consider PlanetScale or AWS RDS)
4. Deploy automatically on git push

### Environment Variables for Production
```env
DATABASE_URL="mysql://user:pass@host:port/db"
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://yourdomain.com"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed
- Follow the existing code style

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Database managed with [Prisma](https://www.prisma.io/)
- Authentication powered by [NextAuth.js](https://next-auth.js.org/)

## 📞 Support

For support, email support@wed2feed.com or create an issue in this repository.

---

**Wed2Feed** - Making a difference, one meal at a time. 🍽️❤️
