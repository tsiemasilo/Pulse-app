# Pulse - Enterprise Management System

A comprehensive business management application built with modern web technologies, focusing on user access management, attendance tracking, and asset management.

## 🚀 Features

### Core Modules
- **User Access Management**: Complete request and approval workflow system
- **Attendance Management**: Real-time attendance tracking and reporting
- **Asset Management**: Equipment check-in/check-out system with assignment history
- **Dashboard**: Overview with statistics and quick actions

### Technical Features
- **Authentication**: Secure Replit Auth integration with OpenID Connect
- **Role-based Access**: Department-based permissions and user roles
- **Real-time Updates**: Live data synchronization across modules
- **Responsive Design**: Mobile-friendly interface with dark mode support
- **Type Safety**: Full TypeScript implementation with strict type checking

## 🏗️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling with custom design system
- **shadcn/ui** component library built on Radix UI
- **TanStack Query** for server state management
- **Wouter** for lightweight client-side routing
- **React Hook Form** with Zod validation

### Backend
- **Node.js** with Express.js framework
- **TypeScript** with ES modules
- **Drizzle ORM** for type-safe database operations
- **PostgreSQL** via Neon serverless database
- **OpenID Connect** authentication flow
- **Express sessions** with PostgreSQL store

### Database
- **PostgreSQL** with comprehensive schema design
- **Drizzle migrations** for schema management
- **Optimized queries** with proper indexing
- **Session storage** for authentication persistence

## 📊 Database Schema

### Core Tables
- `users` - User profiles and authentication data
- `user_access_requests` - Access request workflow management
- `attendance_records` - Daily attendance tracking
- `assets` - Equipment and asset inventory
- `asset_assignments` - Assignment history and tracking
- `sessions` - Authentication session storage

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Replit account for authentication

### Environment Variables
```bash
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_session_secret
REPL_ID=your_replit_app_id
ISSUER_URL=https://replit.com/oidc
REPLIT_DOMAINS=your_deployed_domain
```

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/tsiemasilo/Pulse-app.git
   cd Pulse-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## 🏃‍♂️ Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio for database management

## 📁 Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages/routes
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions and configurations
│   │   └── App.tsx         # Main application component
├── server/                 # Backend Express server
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API route definitions
│   ├── storage.ts         # Database operations
│   ├── db.ts              # Database connection
│   └── replitAuth.ts      # Authentication setup
├── shared/                # Shared code between client and server
│   └── schema.ts          # Database schema and types
└── README.md
```

## 🔐 Authentication Flow

1. User clicks "Login" button
2. Redirected to Replit OAuth provider
3. User authenticates with Replit account
4. Callback processed and session created
5. User redirected to dashboard with authenticated session
6. Role-based access controls applied throughout application

## 📱 Usage

### User Access Management
1. **Submit Request**: Users can request new access, role changes, or terminations
2. **Manager Review**: Managers review and approve/reject requests
3. **Status Tracking**: Real-time status updates throughout the workflow
4. **Completion**: Automated completion notifications and updates

### Attendance Management
1. **Daily Check-in**: Record daily attendance with status and comments
2. **Team Updates**: Track team changes and assignments
3. **Historical Data**: View attendance history with filtering options
4. **Reporting**: Generate attendance reports and statistics

### Asset Management
1. **Asset Inventory**: Maintain comprehensive equipment database
2. **Check-out System**: Assign assets to users with tracking
3. **Return Process**: Process returns and update availability
4. **History Tracking**: Complete assignment and return history

## 🚀 Deployment

The application is designed for deployment on Replit with automatic builds and hosting:

1. **Database Setup**: Configure PostgreSQL connection
2. **Environment Variables**: Set required secrets in Replit
3. **Domain Configuration**: Update REPLIT_DOMAINS for authentication
4. **Deploy**: Use Replit's one-click deployment

## 🔧 Development

### Code Style
- TypeScript strict mode enabled
- ESLint and Prettier for code formatting
- Component-based architecture with clear separation of concerns
- Comprehensive error handling and validation

### Testing
- React component testing setup
- API endpoint testing
- Database operation validation
- Authentication flow testing

## 📝 API Endpoints

### Authentication
- `GET /api/login` - Initiate OAuth login
- `GET /api/logout` - Process logout
- `GET /api/callback` - OAuth callback handler
- `GET /api/auth/user` - Get current user

### User Access Management
- `GET /api/user-access-requests` - List all requests
- `POST /api/user-access-requests` - Create new request
- `PATCH /api/user-access-requests/:id` - Update request status

### Attendance Management
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Create attendance record
- `GET /api/attendance/today` - Today's attendance

### Asset Management
- `GET /api/assets` - List all assets
- `POST /api/assets` - Create new asset
- `PATCH /api/assets/:id` - Update asset
- `GET /api/asset-assignments` - Assignment history

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Replit](https://replit.com) for seamless development and deployment
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Database powered by [Neon](https://neon.tech)
- Icons from [Lucide React](https://lucide.dev)

---

**Pulse** - Streamlining enterprise operations with modern technology.