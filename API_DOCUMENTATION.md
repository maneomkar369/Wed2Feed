# Wed2Feed API Documentation

## Overview

Wed2Feed uses RESTful API endpoints built with Next.js API routes. All endpoints require authentication except for the landing page and authentication routes.

## Authentication

All API requests (except auth endpoints) require a valid session. Authentication is handled via NextAuth.js with JWT tokens.

### Headers
```
Authorization: Bearer <jwt-token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

## Endpoints

### Authentication

#### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "DONOR|NGO|ADMIN",
  "phone": "+1234567890",
  "address": "123 Main St, City, State",
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "DONOR",
    "verified": false
  }
}
```

### Donations

#### GET /api/donations
Get donations based on user role.

**Query Parameters:**
- `status` (optional): Filter by status (AVAILABLE, ACCEPTED, COLLECTED, COMPLETED)
- `limit` (optional): Number of results (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "donations": [
    {
      "id": "donation_id",
      "foodType": "Rice and Curry",
      "quantity": "50 servings",
      "expiryTime": "2025-11-10T20:00:00.000Z",
      "description": "Freshly cooked meal",
      "status": "AVAILABLE",
      "latitude": 12.9716,
      "longitude": 77.5946,
      "photos": "[\"data:image/jpeg;base64,...\"]",
      "donor": {
        "name": "John Doe"
      },
      "ngo": null,
      "createdAt": "2025-11-05T10:00:00.000Z"
    }
  ]
}
```

#### POST /api/donations
Create a new donation (Donors only).

**Request Body (FormData):**
```
foodType: "Rice and Curry"
quantity: "50 servings"
expiryTime: "2025-11-10T20:00:00"
description: "Freshly cooked meal"
latitude: "12.9716"
longitude: "77.5946"
photos: [File objects]
```

**Response:**
```json
{
  "donation": {
    "id": "donation_id",
    "foodType": "Rice and Curry",
    "status": "AVAILABLE"
  },
  "message": "Donation created successfully"
}
```

#### PUT /api/donations/{id}
Update an existing donation (Donors only, if not accepted).

**Request Body:**
```json
{
  "foodType": "Updated Food Type",
  "quantity": "Updated Quantity",
  "expiryTime": "2025-11-10T21:00:00",
  "description": "Updated description",
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

#### DELETE /api/donations/{id}
Delete a donation (Donors only, if not accepted).

**Response:**
```json
{
  "message": "Donation deleted successfully"
}
```

#### POST /api/donations/{id}/accept
Accept a donation for pickup (NGOs only).

**Response:**
```json
{
  "message": "Donation accepted successfully"
}
```

#### POST /api/donations/{id}/collect
Mark donation as collected (NGOs only).

**Response:**
```json
{
  "message": "Donation marked as collected"
}
```

#### POST /api/donations/{id}/complete
Mark donation as completed with feedback (NGOs only).

**Request Body:**
```json
{
  "feedback": "Successfully distributed to 50 people"
}
```

### Users

#### GET /api/users/profile
Get current user profile with statistics.

**Response:**
```json
{
  "id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "address": "123 Main St",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "verified": true,
  "totalDonationsAccepted": 15,
  "totalDonationsCompleted": 12,
  "rating": 4.5,
  "description": "NGO description",
  "website": "https://ngo.org",
  "operatingHours": "9 AM - 6 PM"
}
```

#### PUT /api/users/profile
Update user profile.

**Request Body (FormData):**
```
name: "Updated Name"
phone: "+1234567890"
address: "Updated Address"
latitude: "12.9716"
longitude: "77.5946"
description: "Updated description"
website: "https://updated-website.com"
operatingHours: "Updated hours"
```

#### GET /api/users (Admin only)
Get all users for admin management.

**Response:**
```json
{
  "users": [
    {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "DONOR",
      "verified": true,
      "phone": "+1234567890",
      "createdAt": "2025-11-01T00:00:00.000Z"
    }
  ]
}
```

#### POST /api/users/{id}/verify (Admin only)
Verify a user account.

**Response:**
```json
{
  "message": "User verified successfully",
  "user": { ... }
}
```

### Notifications

#### GET /api/notifications
Get user notifications.

**Query Parameters:**
- `limit` (optional): Number of results (default: 20)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "notifications": [
    {
      "id": "notification_id",
      "type": "DONATION_ACCEPTED",
      "title": "Donation Accepted",
      "message": "Your rice donation has been accepted by Green NGO",
      "read": false,
      "createdAt": "2025-11-05T15:30:00.000Z",
      "donationId": "donation_id"
    }
  ],
  "unreadCount": 3
}
```

#### POST /api/notifications
Mark notifications as read.

**Request Body:**
```json
{
  "notificationIds": ["id1", "id2"]
}
```

### Admin Endpoints

#### GET /api/admin/stats
Get platform statistics (Admin only).

**Response:**
```json
{
  "totalUsers": 150,
  "totalDonations": 450,
  "activeDonations": 25,
  "completedDonations": 380,
  "totalNGOs": 20,
  "verifiedNGOs": 18
}
```

#### DELETE /api/admin/donations/{id}
Delete any donation (Admin only).

#### DELETE /api/admin/users/{id}
Delete any user (Admin only).

## Error Codes

- `UNAUTHORIZED`: User not authenticated
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input data
- `INTERNAL_ERROR`: Server error

## Rate Limiting

API endpoints are rate limited to prevent abuse:
- Authentication: 5 requests per minute
- General endpoints: 100 requests per minute
- File uploads: 10 requests per minute

## WebSocket Events (Future)

Real-time notifications will be available via WebSocket:
- `notification:new` - New notification received
- `donation:updated` - Donation status changed
- `user:verified` - User account verified