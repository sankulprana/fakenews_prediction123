# Fake News Detection Platform - Complete Project Explanation

## 1. Project Overview

### What Problem This Project Solves
In today's digital age, fake news spreads rapidly on social media and news websites. It's difficult for regular users to determine if an article is trustworthy or fake. This project solves this problem by:
- Providing an automated system that analyzes news articles
- Giving users a probability score indicating how likely an article is to be fake
- Allowing users to submit feedback to improve the system
- Building a reputation system to track user contributions

### What The Final Application Does From A User's Point of View
1. **User Registration/Login**: Users create an account with username, email, and password
2. **Submit Articles**: Users can paste a news article (title and content) into a form
3. **Get Analysis**: The system analyzes the article and shows:
   - A fake probability score (0-100%)
   - A confidence score (how sure the system is)
   - A visual indicator (red for likely fake, green for likely real)
4. **View All Articles**: Users can see a dashboard with all submitted articles and their predictions
5. **Provide Feedback**: Users can rate predictions as accurate/inaccurate or helpful/not helpful
6. **Build Reputation**: Users earn reputation points for providing feedback

---

## 2. Tech Stack Used

### Frontend
- **React 18.2.0**: JavaScript library for building user interfaces
  - Why: Makes it easy to create interactive web pages with reusable components
- **React Router DOM 6.16.0**: Handles navigation between pages
  - Why: Allows users to move between Login, Dashboard, Submit Article pages without page refreshes
- **Axios 1.5.0**: Library for making HTTP requests to the backend
  - Why: Simplifies sending data to and receiving data from the API

### Backend
- **Node.js**: JavaScript runtime environment
  - Why: Allows running JavaScript on the server (not just in browsers)
- **Express 4.18.2**: Web framework for Node.js
  - Why: Makes it easy to create API endpoints (like `/api/articles`, `/api/auth/login`)
- **Mongoose 7.5.0**: MongoDB object modeling library
  - Why: Provides a simple way to define data structures and interact with MongoDB

### Database
- **MongoDB**: NoSQL document database
  - Why: Flexible schema, easy to store JSON-like documents, good for this type of application

### Security & Authentication
- **jsonwebtoken 9.0.2**: Creates and verifies JWT tokens
  - Why: Enables secure, stateless authentication (users don't need to log in repeatedly)
- **bcrypt 5.1.1**: Password hashing library
  - Why: Never store passwords in plain text - bcrypt converts passwords into unreadable hashes

### Validation
- **express-validator 7.0.1**: Validates incoming data
  - Why: Ensures users provide valid email addresses, passwords meet requirements, etc.

### Other
- **dotenv 16.3.1**: Loads environment variables from `.env` file
  - Why: Keeps sensitive data (like database passwords, JWT secrets) out of code
- **cors 2.8.5**: Enables Cross-Origin Resource Sharing
  - Why: Allows frontend (running on port 3000) to communicate with backend (running on port 5000)

---

## 3. Backend Architecture (High Level)

### How Requests Flow: Frontend → Backend → Database

```
User Action (Frontend)
    ↓
React Component (e.g., SubmitArticle.js)
    ↓
API Service (api.js) - Adds JWT token to request
    ↓
HTTP Request (POST /api/articles)
    ↓
Express Server (server.js) - Receives request
    ↓
Route Handler (articleRoutes.js) - Determines which function to call
    ↓
Auth Middleware (auth.js) - Checks if user is logged in (validates JWT)
    ↓
Controller (articleController.js) - Business logic
    ↓
Mongoose Model (Article.js) - Data structure definition
    ↓
MongoDB Database - Stores/Retrieves data
    ↓
Response sent back through the same chain
    ↓
Frontend displays result
```

### What Role Express Plays
Express is like a **traffic controller** for your backend:
1. **Listens for requests**: Express server runs on port 5000 and waits for HTTP requests
2. **Routes requests**: When a request comes in (like `POST /api/articles`), Express looks at the URL and sends it to the right handler
3. **Applies middleware**: Before reaching the controller, Express runs middleware functions:
   - `cors()`: Allows frontend to connect
   - `express.json()`: Converts JSON request body into JavaScript object
   - `auth`: Checks if user is authenticated
4. **Sends responses**: After processing, Express sends JSON response back to frontend

**Example**: When user submits an article:
- Frontend sends: `POST http://localhost:5000/api/articles` with `{title: "...", content: "..."}`
- Express receives it, routes to `articleRoutes.js`
- Middleware checks authentication
- Controller processes it
- Express sends back: `{message: "Article submitted", article: {...}, prediction: {...}}`

### What Role MongoDB Plays
MongoDB is like a **digital filing cabinet**:
1. **Stores data**: All user accounts, articles, predictions, and feedback are stored here
2. **Organizes data**: Data is organized into **collections** (like folders):
   - `users` collection: All user accounts
   - `articles` collection: All submitted articles
   - `predictions` collection: All ML predictions
   - `feedbacks` collection: All user feedback
3. **Retrieves data**: When backend needs data, it queries MongoDB (e.g., "Get all articles")
4. **Maintains relationships**: MongoDB stores references between documents (e.g., article contains `user_id` pointing to the user who created it)

**Key Point**: Unlike SQL databases (MySQL, PostgreSQL), MongoDB doesn't use tables with fixed columns. Instead, it stores **documents** (JSON-like objects) in collections. This makes it flexible - you can add new fields to documents without changing the entire database structure.

---

## 4. MongoDB Usage (VERY IMPORTANT)

### How MongoDB Is Connected To The Project

**Connection Code Location**: `backend/src/config/database.js`

**How It Works**:
1. The connection code uses **Mongoose** (a library that makes MongoDB easier to use)
2. It reads the MongoDB connection string from environment variables (`.env` file)
3. Connection string looks like: `mongodb://localhost:27017/fake_news_db`
   - `localhost:27017` = MongoDB server address and port
   - `fake_news_db` = Database name
4. When the backend server starts (`server.js`), it calls `connectDB()` which establishes the connection
5. Once connected, the backend can read from and write to MongoDB

**Important**: The connection happens **once** when the server starts. After that, all database operations use this same connection.

### Where The Connection Code Lives

**File**: `backend/src/config/database.js`

```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGODB_URI);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

module.exports = connectDB;
```

This function is called in `backend/src/server.js` at line 21: `connectDB();`

### What Collections Exist

MongoDB stores data in **collections** (similar to tables in SQL). This project has 4 collections:

#### 1. **User Collection** (`users`)
**Purpose**: Stores all user accounts

**What Data Is Stored**:
- `_id`: Unique identifier (automatically created by MongoDB)
- `username`: User's chosen username (must be unique)
- `email`: User's email address (must be unique)
- `password_hash`: Encrypted password (never stored in plain text)
- `reputation_score`: Number tracking how much feedback user has given (starts at 0)
- `created_at`: Date when account was created

**Example Document**:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "email": "john@example.com",
  "password_hash": "$2b$10$abc123...",
  "reputation_score": 5,
  "created_at": "2024-01-15T10:30:00Z"
}
```

#### 2. **Article Collection** (`articles`)
**Purpose**: Stores all submitted news articles

**What Data Is Stored**:
- `_id`: Unique identifier
- `title`: Article headline
- `content`: Full article text
- `user_id`: Reference to the User who submitted it (points to User collection)
- `published_date`: When article was submitted

**Example Document**:
```json
{
  "_id": "507f191e810c19729de860ea",
  "title": "Breaking: New Discovery in Science",
  "content": "Scientists have discovered...",
  "user_id": "507f1f77bcf86cd799439011",
  "published_date": "2024-01-20T14:22:00Z"
}
```

#### 3. **Prediction Collection** (`predictions`)
**Purpose**: Stores ML model predictions for each article

**What Data Is Stored**:
- `_id`: Unique identifier
- `article_id`: Reference to the Article (one prediction per article)
- `fake_probability`: Number between 0 and 1 (0 = definitely real, 1 = definitely fake)
- `confidence_score`: Number between 0 and 1 (how confident the model is)
- `predicted_at`: When prediction was made

**Example Document**:
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "article_id": "507f191e810c19729de860ea",
  "fake_probability": 0.75,
  "confidence_score": 0.82,
  "predicted_at": "2024-01-20T14:22:05Z"
}
```

#### 4. **Feedback Collection** (`feedbacks`)
**Purpose**: Stores user feedback on predictions

**What Data Is Stored**:
- `_id`: Unique identifier
- `article_id`: Reference to the Article
- `user_id`: Reference to the User who gave feedback
- `feedback_type`: One of: "accurate", "inaccurate", "helpful", "not_helpful"
- `created_at`: When feedback was submitted

**Example Document**:
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "article_id": "507f191e810c19729de860ea",
  "user_id": "507f1f77bcf86cd799439011",
  "feedback_type": "accurate",
  "created_at": "2024-01-20T15:00:00Z"
}
```

### How Data Is Inserted (POST / PUT)

**When Data Is Created**:

1. **User Registration** (`POST /api/auth/register`):
   - Location: `backend/src/controllers/authController.js` (register function)
   - Code: `const user = await User.create({ username, email, password_hash })`
   - What happens: Creates a new document in `users` collection

2. **Article Submission** (`POST /api/articles`):
   - Location: `backend/src/controllers/articleController.js` (submitArticle function)
   - Code: `const article = await Article.create({ title, content, user_id })`
   - What happens: Creates a new document in `articles` collection
   - Then: Creates a prediction document in `predictions` collection

3. **Feedback Submission** (`POST /api/feedback`):
   - Location: `backend/src/controllers/feedbackController.js` (submitFeedback function)
   - Code: `const feedback = await Feedback.create({ article_id, user_id, feedback_type })`
   - What happens: Creates a new document in `feedbacks` collection

**Key Method**: `.create()` is a Mongoose method that:
- Takes a JavaScript object
- Validates it against the schema (checks required fields, data types)
- Inserts it into MongoDB
- Returns the created document with `_id` assigned

### How Data Is Fetched (GET)

**When Data Is Retrieved**:

1. **Get All Articles** (`GET /api/articles`):
   - Location: `backend/src/controllers/articleController.js` (getArticles function)
   - Code: `const articles = await Article.find().populate('user_id')`
   - What happens:
     - `Article.find()`: Queries `articles` collection, gets all documents
     - `.populate('user_id')`: Replaces `user_id` reference with actual user data
     - Returns array of articles with user information

2. **Get Single Article** (`GET /api/articles/:id`):
   - Code: `const article = await Article.findById(req.params.id)`
   - What happens: Finds one document by its `_id`

3. **Get Feedback for Article** (`GET /api/feedback/article/:articleId`):
   - Code: `const feedbacks = await Feedback.find({ article_id: articleId })`
   - What happens: Finds all feedback documents where `article_id` matches

**Key Methods**:
- `.find()`: Gets multiple documents (returns array)
- `.findById()`: Gets one document by ID
- `.findOne()`: Gets one document matching criteria
- `.populate()`: Replaces reference IDs with actual data from another collection

**Example Query Flow**:
```
User requests: GET /api/articles
    ↓
Backend executes: Article.find()
    ↓
MongoDB searches articles collection
    ↓
Returns all article documents
    ↓
Backend formats and sends to frontend
```

---

## 5. Example Data Flow

### Example: Submitting a News Article

Let's trace what happens when a user submits an article from start to finish:

#### Step 1: User Fills Form (Frontend)
**File**: `frontend/src/pages/SubmitArticle.js`

- User types article title: "Breaking: Scientists Discover New Planet"
- User types article content: "A team of astronomers has discovered..."
- User clicks "Submit & Analyze" button

#### Step 2: Frontend Prepares Request
**File**: `frontend/src/pages/SubmitArticle.js` (handleSubmit function)

```javascript
const response = await articleAPI.submitArticle(formData.title, formData.content);
```

**File**: `frontend/src/services/api.js`

- `api.js` gets JWT token from `localStorage`
- Adds token to request header: `Authorization: Bearer <token>`
- Sends HTTP POST request to: `http://localhost:5000/api/articles`
- Request body: `{ title: "...", content: "..." }`

#### Step 3: Express Receives Request
**File**: `backend/src/server.js`

- Express server (running on port 5000) receives the request
- Sees URL: `/api/articles`
- Routes to: `articleRoutes.js` (line 34: `app.use('/api/articles', articleRoutes)`)

#### Step 4: Route Handler Processes
**File**: `backend/src/routes/articleRoutes.js`

- Route matches: `router.post('/', auth, articleValidation, submitArticle)`
- Executes in order:
  1. `auth` middleware: Checks JWT token is valid
  2. `articleValidation`: Validates title and content meet requirements
  3. `submitArticle`: Controller function

#### Step 5: Auth Middleware Validates
**File**: `backend/src/middleware/auth.js`

- Extracts token from `Authorization` header
- Verifies token using `jwt.verify()` with secret key
- If valid, extracts `userId` from token
- Attaches user info to `req.user` object
- Calls `next()` to continue

#### Step 6: Controller Executes Business Logic
**File**: `backend/src/controllers/articleController.js` (submitArticle function)

**What happens**:
1. Validates input data
2. Gets `userId` from `req.user` (set by auth middleware)
3. **Creates Article in MongoDB**:
   ```javascript
   const article = await Article.create({
     title,
     content,
     user_id: userId,
     published_date: new Date()
   });
   ```
   - Mongoose validates data against Article schema
   - MongoDB inserts document into `articles` collection
   - Returns article object with `_id` assigned

4. **Runs ML Model**:
   ```javascript
   const mlResult = await detectFakeNews(title, content);
   ```
   - Calls ML service (currently uses heuristic, but can be replaced with real model)
   - Returns: `{ fake_probability: 0.75, confidence_score: 0.82 }`

5. **Creates Prediction in MongoDB**:
   ```javascript
   const prediction = await Prediction.create({
     article_id: article._id,
     fake_probability: mlResult.fake_probability,
     confidence_score: mlResult.confidence_score,
     predicted_at: new Date()
   });
   ```
   - MongoDB inserts document into `predictions` collection
   - Links prediction to article via `article_id`

6. **Sends Response**:
   ```javascript
   res.status(201).json({
     message: 'Article submitted and analyzed',
     article: { ... },
     prediction: { ... }
   });
   ```

#### Step 7: Response Sent Back
- Express sends JSON response to frontend
- Status code: 201 (Created)
- Response body contains article and prediction data

#### Step 8: Frontend Displays Result
**File**: `frontend/src/pages/SubmitArticle.js`

- Receives response
- Updates state: `setResult(response.data)`
- Displays prediction result:
  - Shows "⚠️ Likely Fake News" if `fake_probability > 0.5`
  - Shows probability percentage
  - Shows confidence score
- Redirects to dashboard after 3 seconds

#### Summary of MongoDB Operations
1. **INSERT** into `articles` collection: New article document created
2. **INSERT** into `predictions` collection: New prediction document created
3. Both documents are now permanently stored in MongoDB
4. If user refreshes page, data can be retrieved using `Article.findById()` or `Article.find()`

---

## 6. What Parts Are Critical for Exam Demo

### MUST Work (Critical Files)

#### Backend
1. **`backend/src/server.js`**
   - Server must start and connect to MongoDB
   - Routes must be registered

2. **`backend/src/config/database.js`**
   - MongoDB connection must work
   - Connection string must be correct

3. **`backend/src/models/`** (All 4 models)
   - User.js
   - Article.js
   - Prediction.js
   - Feedback.js
   - These define the database structure

4. **`backend/src/controllers/authController.js`**
   - Registration and login must work
   - Password hashing must work

5. **`backend/src/middleware/auth.js`**
   - JWT validation must work
   - Protected routes must be protected

6. **`backend/src/controllers/articleController.js`**
   - Article submission must work
   - Article retrieval must work

#### Frontend
1. **`frontend/src/App.js`**
   - Routing must work
   - Protected routes must redirect to login

2. **`frontend/src/pages/Login.js`** and **`Register.js`**
   - User must be able to create account and log in

3. **`frontend/src/pages/SubmitArticle.js`**
   - Form submission must work
   - Must display prediction result

4. **`frontend/src/pages/Dashboard.js`**
   - Must display list of articles
   - Must show predictions

5. **`frontend/src/services/api.js`**
   - API calls must work
   - JWT token must be sent with requests

### Nice-to-Have (Not Required for Demo)

1. **Feedback functionality** - Can skip if time is limited
2. **Article detail page** - Dashboard is sufficient
3. **Reputation score updates** - Not visible to user anyway
4. **ML model integration** - Heuristic is fine for demo
5. **Docker setup** - Can run locally without Docker
6. **Jenkins CI/CD** - Not needed for demo
7. **Tests** - Not required to run during demo

### Minimum Viable Demo Flow

1. **Start MongoDB** (must be running)
2. **Start Backend**: `cd backend && npm start`
3. **Start Frontend**: `cd frontend && npm start`
4. **Register a new user**
5. **Login with that user**
6. **Submit an article**
7. **See prediction result**
8. **View dashboard with articles**

If these 8 steps work, the demo is successful!

---

## 7. Common Viva Questions & Suggested Answers

### MongoDB Related Questions

**Q: Why did you choose MongoDB over SQL databases like MySQL?**

**A**: 
- **Flexible Schema**: News articles have varying structures - some have images, some don't. MongoDB allows adding fields without altering the entire database structure.
- **JSON-like Documents**: Our data (articles, users) naturally fits document format. No need to split data across multiple tables.
- **Scalability**: MongoDB handles large amounts of unstructured data well, which is important for a news platform that might receive thousands of articles.
- **Easy Integration**: Works seamlessly with Node.js and Express (both use JavaScript).

**Q: How does MongoDB store relationships between collections?**

**A**: 
- MongoDB uses **references** (like foreign keys in SQL, but simpler).
- Example: In the Article collection, we store `user_id` which is the `_id` of a User document.
- When we need user data, we use `.populate('user_id')` which automatically fetches the user document.
- This is called "referencing" - we don't duplicate user data in articles, we just store a pointer.

**Q: What is Mongoose and why do you need it?**

**A**: 
- Mongoose is an **ODM (Object Document Mapping)** library for MongoDB.
- It provides:
  - **Schemas**: Define what fields a document should have (like a blueprint)
  - **Validation**: Automatically checks data before saving (e.g., email must be valid format)
  - **Methods**: Easy functions like `.create()`, `.find()`, `.findById()`
  - **Type Safety**: Ensures you're using correct data types
- Without Mongoose, you'd write raw MongoDB queries which are more complex and error-prone.

**Q: How do you ensure data consistency in MongoDB?**

**A**: 
- **Schema Validation**: Mongoose schemas enforce required fields and data types
- **Unique Indexes**: We use `unique: true` for email and username to prevent duplicates
- **References**: Using `ref` in schemas ensures we're linking to valid documents
- **Transaction Support**: MongoDB supports transactions for complex operations (though we don't use them in this project)

### NoSQL vs SQL Justification

**Q: When would you use SQL instead of MongoDB?**

**A**: 
- **Complex Relationships**: If data has many interconnected relationships (like banking transactions), SQL's JOIN operations are more efficient.
- **ACID Compliance**: SQL databases guarantee transactions are atomic, consistent, isolated, and durable - critical for financial data.
- **Structured Data**: If data always has the same structure (like employee records), SQL tables are more appropriate.
- **Reporting**: SQL is better for complex analytical queries and reports.

**Q: What are the disadvantages of MongoDB?**

**A**: 
- **No JOINs**: Can't easily combine data from multiple collections in one query (need multiple queries or populate)
- **Memory Usage**: MongoDB keeps frequently accessed data in RAM, which can be expensive
- **Less Mature**: SQL databases have been around longer, more tools and resources available
- **Learning Curve**: Different query language than SQL

### Project Design Decisions

**Q: Why did you use JWT for authentication instead of sessions?**

**A**: 
- **Stateless**: JWT tokens contain all user info, so server doesn't need to store session data. This makes scaling easier.
- **Cross-Domain**: Works well when frontend and backend are on different servers/ports
- **Mobile-Friendly**: Tokens can be stored on mobile devices easily
- **No Database Lookup**: Server validates token without querying database (faster)

**Q: Why did you hash passwords with bcrypt?**

**A**: 
- **Security**: If database is hacked, attackers can't see actual passwords
- **Salt Rounds**: bcrypt adds random "salt" to each password, so even identical passwords have different hashes
- **Industry Standard**: bcrypt is widely used and trusted
- **Slow by Design**: Intentionally slow to make brute-force attacks difficult

**Q: Why separate controllers, routes, and models?**

**A**: 
- **Separation of Concerns**: Each file has one responsibility
  - Routes: Define URLs and which functions handle them
  - Controllers: Business logic (what happens when endpoint is called)
  - Models: Data structure definitions
- **Maintainability**: Easy to find and fix bugs
- **Testability**: Can test each part independently
- **Scalability**: Easy to add new features without touching existing code

**Q: How does the ML model integration work?**

**A**: 
- Currently uses a **heuristic-based approach** (keyword detection) for demo purposes
- The ML service (`mlService.js`) is designed as a **service layer** - isolated from main code
- To integrate a real model:
  1. Place model file in `ml-model/` directory
  2. Update `detectFakeNews()` function to load and use the model
  3. Rest of the code doesn't need to change
- This design makes it easy to swap models without rewriting the entire application

**Q: What happens if MongoDB connection fails?**

**A**: 
- In `database.js`, if connection fails, it logs error and calls `process.exit(1)`
- This stops the server (better than running with broken database)
- In production, you'd add retry logic and health checks
- Frontend would show error message if backend is unreachable

---

## 8. What I Do NOT Need to Learn in Depth

### Safe to Treat as Black Boxes

#### 1. **Docker & Docker Compose**
- **What you need to know**: "We containerized the application for easy deployment"
- **What you DON'T need**: How Docker images are built, multi-stage builds, volume management
- **For demo**: Can run without Docker using `npm start`

#### 2. **Jenkins CI/CD Pipeline**
- **What you need to know**: "We set up automated testing and deployment"
- **What you DON'T need**: Jenkinsfile syntax, pipeline stages, Docker integration
- **For demo**: Not required to show

#### 3. **React Router Internals**
- **What you need to know**: "We use React Router for navigation between pages"
- **What you DON'T need**: How routing algorithm works, history API, route matching
- **For demo**: Just know it handles page navigation

#### 4. **JWT Token Cryptography**
- **What you need to know**: "JWT tokens are used for authentication, they expire after 7 days"
- **What you DON'T need**: How tokens are signed, encryption algorithms, token structure
- **For demo**: Just know tokens are stored in localStorage and sent with requests

#### 5. **bcrypt Hashing Algorithm**
- **What you need to know**: "Passwords are hashed with bcrypt before storing, using 10 salt rounds"
- **What you DON'T need**: How bcrypt works internally, what salt rounds mean mathematically
- **For demo**: Just know passwords are never stored in plain text

#### 6. **Express Middleware Chain**
- **What you need to know**: "Middleware functions run before controllers, like auth middleware checks if user is logged in"
- **What you DON'T need**: How Express processes middleware internally, next() mechanism details
- **For demo**: Just know middleware protects routes

#### 7. **Mongoose Query Optimization**
- **What you need to know**: "We use indexes on email, username, and dates for faster queries"
- **What you DON'T need**: How indexes are stored, query execution plans, index types
- **For demo**: Just know indexes make queries faster

#### 8. **Axios Interceptors**
- **What you need to know**: "Axios automatically adds JWT token to all requests"
- **What you DON'T need**: How interceptors work internally, promise chains
- **For demo**: Just know it handles authentication headers

#### 9. **React State Management**
- **What you need to know**: "We use React useState to manage form data and API responses"
- **What you DON'T need**: How React re-renders work, virtual DOM, reconciliation
- **For demo**: Just know state stores data that changes

#### 10. **ML Model Training**
- **What you need to know**: "The ML service analyzes articles and returns fake probability"
- **What you DON'T need**: How models are trained, feature extraction, model architecture
- **For demo**: Just know it's a service that can be swapped with a real model

### Focus Areas for Viva

**DO focus on**:
1. **MongoDB**: Collections, documents, how data is stored and retrieved
2. **Express**: Routes, controllers, middleware flow
3. **Authentication**: JWT tokens, password hashing, protected routes
4. **Data Flow**: How a request goes from frontend to backend to database
5. **Project Structure**: Why files are organized the way they are

**DON'T worry about**:
1. Advanced Docker features
2. Jenkins pipeline details
3. Low-level implementation of libraries
4. Complex algorithms
5. DevOps deployment strategies

---

## Quick Reference: File Locations

### Backend
- **Server Entry**: `backend/src/server.js`
- **Database Config**: `backend/src/config/database.js`
- **Models**: `backend/src/models/` (User.js, Article.js, Prediction.js, Feedback.js)
- **Routes**: `backend/src/routes/` (authRoutes.js, articleRoutes.js, feedbackRoutes.js)
- **Controllers**: `backend/src/controllers/` (authController.js, articleController.js, feedbackController.js)
- **Middleware**: `backend/src/middleware/auth.js`
- **ML Service**: `backend/src/utils/mlService.js`

### Frontend
- **Main App**: `frontend/src/App.js`
- **Pages**: `frontend/src/pages/` (Login.js, Register.js, Dashboard.js, SubmitArticle.js, ArticleDetail.js)
- **API Service**: `frontend/src/services/api.js`

### Configuration
- **Backend Dependencies**: `backend/package.json`
- **Frontend Dependencies**: `frontend/package.json`
- **Environment Variables**: `backend/.env` (create from `env.example`)

---

## Final Tips for Viva

1. **Start with the big picture**: Explain what the application does before diving into code
2. **Use simple analogies**: "MongoDB is like a filing cabinet", "Express is like a traffic controller"
3. **Show the flow**: Walk through one complete example (like article submission)
4. **Be honest about limitations**: "Currently uses heuristic, but designed to integrate real ML model"
5. **Focus on what you understand**: Don't try to explain things you're unsure about
6. **Practice the demo**: Make sure you can register, login, and submit an article smoothly
7. **Know your MongoDB**: Be able to explain collections, documents, and basic queries
8. **Security is important**: Be ready to explain JWT, bcrypt, and why they're used

Good luck with your viva! 🎓

