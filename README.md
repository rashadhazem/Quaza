# QUAZA - Coding Excellence Platform

A modern, responsive web application built with the MERN Stack (MongoDB, Express.js, React.js, Node.js) for students to practice programming questions and earn certificates.

## 🚀 Features

### For Students
- **Interactive Coding Challenges**: Practice with multiple-choice and code-answer questions
- **Progress Tracking**: Monitor your learning journey with detailed analytics
- **Score System**: Earn points for correct answers and track your total score
- **Certificate Generation**: Download certificates upon reaching score thresholds
- **Leaderboard**: Compete with other students and see rankings
- **Question Recommendations**: Get personalized question suggestions based on performance
- **Responsive Design**: Works perfectly on mobile, tablet, and desktop

### For Admins
- **Question Management**: Create, edit, and delete programming questions
- **Student Management**: Monitor student progress and manage accounts
- **Analytics Dashboard**: View detailed statistics and performance metrics
- **Point System Management**: Set point values for different questions
- **Certificate Threshold Control**: Configure score requirements for certificates

### Technical Features
- **JWT Authentication**: Secure login system for both students and admins
- **Protected Routes**: Role-based access control
- **Real-time Validation**: Form validation and error handling
- **Modern UI/UX**: Clean, intuitive design with smooth animations
- **Responsive Design**: Mobile-first approach
- **API Rate Limiting**: Protection against abuse
- **Error Handling**: Comprehensive error management

## 🛠️ Tech Stack

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **helmet**: Security middleware
- **cors**: Cross-origin resource sharing
- **pdfkit**: PDF generation for certificates

### Frontend
- **React.js**: UI library
- **React Router**: Client-side routing
- **React Query**: Data fetching and caching
- **React Hook Form**: Form management
- **Framer Motion**: Animations
- **React Icons**: Icon library
- **Axios**: HTTP client
- **React Hot Toast**: Notifications

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quaza
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   
   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Environment Configuration**
   
   Create a `.env` file in the backend directory:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/quaza_db
   
   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d
   
   # Certificate Configuration
   CERTIFICATE_THRESHOLD=100
   
   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

4. **Start the application**
   ```bash
   # From the root directory
   npm run dev
   
   # Or start backend and frontend separately
   npm run server:dev  # Backend on port 5000
   npm run client      # Frontend on port 3000
   ```

## 🏃‍♂️ Quick Start

1. **Access the application**: Open `http://localhost:3000` in your browser

2. **Create an account**: Register as a student or admin

3. **Demo Accounts** (if available):
   - Student: `student@demo.com` / `demo123`
   - Admin: `admin@demo.com` / `demo123`

4. **Start learning**: Browse questions, practice coding, and track your progress

## 📁 Project Structure

```
quaza/
├── backend/                 # Backend API
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── server.js           # Main server file
│   └── package.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   └── App.js          # Main app component
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Questions
- `GET /api/questions` - Get all questions (with filters)
- `GET /api/questions/:id` - Get single question
- `POST /api/questions/:id/answer` - Answer a question
- `POST /api/questions` - Create question (admin)
- `PUT /api/questions/:id` - Update question (admin)
- `DELETE /api/questions/:id` - Delete question (admin)

### Students
- `GET /api/students/dashboard` - Student dashboard
- `GET /api/students/progress` - Student progress
- `GET /api/students/leaderboard` - Leaderboard
- `GET /api/students/recommendations` - Question recommendations

### Admin
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/students` - Get all students
- `GET /api/admin/questions` - Get all questions (admin view)
- `GET /api/admin/analytics` - Analytics data

### Certificates
- `POST /api/certificates/generate` - Generate certificate
- `GET /api/certificates/download` - Download certificate
- `GET /api/certificates/status` - Certificate status

## 🎨 Customization

### Styling
The application uses custom CSS with CSS variables for easy theming. Main color variables are defined in `frontend/src/index.css`.

### Adding Questions
Admins can create questions through the admin dashboard or by adding them directly to the database.

### Certificate Design
Certificate templates can be modified in `backend/routes/certificates.js` in the `generateCertificateContent` function.

## 🚀 Deployment

### Backend Deployment
1. Set up a MongoDB database (MongoDB Atlas recommended)
2. Configure environment variables
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information
4. Contact the development team

## 🔮 Future Enhancements

- [ ] Real-time code execution
- [ ] Multiple programming language support
- [ ] Advanced analytics and reporting
- [ ] Social features and discussions
- [ ] Mobile app development
- [ ] Integration with external coding platforms
- [ ] Advanced certificate customization
- [ ] Automated question generation

---

**Built by Eng / rashad hazem ** 