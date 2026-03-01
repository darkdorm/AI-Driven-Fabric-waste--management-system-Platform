# AI-Driven Fabric Optimization Platform

A comprehensive web-based system designed for the fashion and tailoring industry to minimize fabric waste through AI-powered inventory management and design recommendations.

## 🌟 Features

### 1. **Fabric Inventory Management**
- Add, edit, and delete fabric records
- Track fabric type, color, pattern, dimensions (length × width)
- Record client/owner information
- Monitor fabric availability status
- Real-time inventory updates

### 2. **Dashboard & Analytics**
- Visual overview of fabric inventory status
- Key metrics: total fabrics, available fabric area, garments produced
- Sustainability metrics: fabric saved, cost reduction
- Utilization rate tracking
- Recent activity feed

### 3. **AI Recommendations Engine**
- Intelligent fabric-garment matching algorithm
- Minimize waste through optimal fabric utilization
- Group similar fabrics for larger projects
- Calculate efficiency and waste percentage
- Suggest best combinations based on available inventory

### 4. **Production Tracking**
- Record garment production with fabric usage
- Automatic inventory updates after production
- Track fabric saved and cost reduction per production
- Production history with detailed metrics
- Calculate efficiency rates

### 5. **Weekly Reports**
- Automated weekly summary generation
- Track fabric usage trends over time
- Monitor sustainability impact
- Cost savings analysis
- Production volume tracking

### 6. **Admin Panel**
- User management system
- Role assignment (Admin/User)
- System information and configuration
- First registered user becomes admin automatically

## 🎨 Design System

### Color Scheme
- **Primary (Green):** #10b981 - Represents sustainability
- **Secondary (Blue):** #3b82f6 - Represents innovation
- **Accent:** Light green tones for highlights
- **Background:** Clean white with subtle green tints

### Layout
- Desktop-first responsive design
- Sidebar navigation for easy access
- Card-based interface for data presentation
- Modern flat design with clear visual hierarchy

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Vite** for build tooling
- **React Router** for navigation

### Backend
- **Supabase** (PostgreSQL database)
- **Row Level Security (RLS)** for data isolation
- **Supabase Auth** for authentication

### AI/Optimization
- Custom fabric grouping algorithm
- Waste minimization calculations
- Efficiency optimization logic

## 📊 Database Schema

### Tables
1. **profiles** - User accounts and roles
2. **fabrics** - Fabric inventory records
3. **garment_templates** - Predefined garment specifications (15 templates)
4. **production_records** - Production history and metrics
5. **weekly_reports** - Aggregated weekly statistics

### Garment Templates Included
- Kurtis (Standard, Long, Short)
- Blouses (Standard, Designer, Saree Blouse)
- Kidswear (Multiple age groups)
- Dresses (Casual, Formal)
- Shirts, Pants, Skirts, Dupatta

## 🔐 Authentication

- **Method:** Username + Password
- **Email Verification:** Disabled for smooth UX
- **First User:** Automatically becomes admin
- **Data Isolation:** Each user has separate inventory
- **Admin Access:** Can manage all users and view system-wide data

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- pnpm package manager

### Installation
```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev
```

### First Time Setup
1. Open the application in your browser
2. Click "Sign Up" on the login page
3. Create your admin account (first user)
4. Start adding fabrics to your inventory

## 📖 User Guide

### For Regular Users

#### Adding Fabrics
1. Navigate to "Fabric Inventory"
2. Click "Add Fabric"
3. Fill in fabric details (type, color, dimensions, etc.)
4. Submit to add to inventory

#### Getting AI Recommendations
1. Navigate to "AI Recommendations"
2. View optimized fabric-garment combinations
3. See waste percentage and efficiency metrics
4. Check similar fabric groups for larger projects

#### Recording Production
1. Navigate to "Production Tracking"
2. Click "Record Production"
3. Select fabric and garment type
4. Enter quantity and fabric used
5. System automatically updates inventory

#### Generating Reports
1. Navigate to "Weekly Reports"
2. Click "Generate Report"
3. View weekly statistics and trends
4. Track sustainability impact over time

### For Administrators

#### Managing Users
1. Navigate to "Admin Panel"
2. View all registered users
3. Change user roles as needed
4. Monitor system statistics

## 🎯 Key Algorithms

### Fabric Optimization Algorithm
```
For each available fabric:
  For each garment template:
    If fabric width >= minimum required width:
      Calculate maximum quantity producible
      Calculate fabric used and remaining
      Calculate waste percentage
      
Sort recommendations by waste percentage (ascending)
Return top recommendations with minimal waste
```

### Fabric Grouping Algorithm
```
Group fabrics by:
  - Fabric type
  - Color
  
For each group with 2+ fabrics:
  Calculate total area
  Calculate average size
  Suggest for combined projects
```

## 📈 Sustainability Metrics

The platform tracks:
- **Fabric Saved:** Total meters of fabric waste prevented
- **Cost Reduction:** Monetary savings from waste reduction
- **Utilization Rate:** Percentage of fabric inventory used
- **Efficiency:** Fabric saved vs. fabric used ratio

## 🔒 Security Features

- Row Level Security (RLS) on all tables
- User data isolation
- Admin-only access to user management
- Secure authentication with Supabase
- No direct database access from frontend

## 🎓 Target Users

- Tailoring centers and workshops
- Fashion boutiques
- Apparel manufacturing units
- Fashion training institutes
- Sustainable fashion startups
- Individual tailors and designers

## 📝 Future Enhancements

Potential features for future versions:
- Image upload for fabric visualization
- Advanced ML-based pattern recognition
- Multi-language support
- Export reports to PDF/Excel
- Mobile app version
- Fabric supplier integration
- Cost per meter tracking
- Customer order management

## 🤝 Support

For issues or questions:
1. Check the ADMIN_SETUP.md for authentication details
2. Review the TODO.md for implementation notes
3. Ensure first user is created for admin access

## 📄 License

Copyright 2025 AI-Driven Fabric Optimization Platform

---

**Built with sustainability in mind. Every meter saved counts! 🌱**
