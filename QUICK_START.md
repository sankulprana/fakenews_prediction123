# Quick Start Guide

## 🚀 Fastest Way to Run the Project

### Option 1: Docker Compose (Recommended - Easiest)

```bash
# 1. Clone/navigate to project directory
cd "project - 5th sem"

# 2. Create backend .env file
cd backend
cp .env.example .env
# Edit .env and set:
# - MONGODB_URI=mongodb://mongodb:27017/fake_news_db (for Docker)
# - JWT_SECRET=your-secret-key-here
cd ..

# 3. Start everything with Docker Compose
docker-compose up -d --build

# 4. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
# MongoDB: localhost:27017
```

### Option 2: Local Development

```bash
# 1. Start MongoDB
docker run -d -p 27017:27017 --name mongodb mongo:7.0
# OR use local MongoDB installation

# 2. Setup Backend
cd backend
npm install
cp .env.example .env
# Edit .env: MONGODB_URI=mongodb://localhost:27017/fake_news_db
npm start
# Backend runs on http://localhost:5000

# 3. Setup Frontend (new terminal)
cd frontend
npm install
npm start
# Frontend runs on http://localhost:3000
```

## 📝 First Steps After Starting

1. **Register a new user**:
   - Go to http://localhost:3000/register
   - Create an account

2. **Login**:
   - Use your credentials to login

3. **Submit an article**:
   - Click "Submit New Article"
   - Enter title and content (min 50 chars)
   - View prediction results

4. **View articles**:
   - Dashboard shows all articles with predictions
   - Click "View Details" for more info

## 🧪 Test the API

```bash
# Health check
curl http://localhost:5000/health

# Register (replace with your values)
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
# Save the token from response

# Submit article (replace TOKEN with actual token)
curl -X POST http://localhost:5000/api/articles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"Test Article","content":"This is a test article with enough content to meet the minimum requirements for submission."}'
```

## 🛑 Stop the Application

### Docker Compose
```bash
docker-compose down
# Remove volumes too: docker-compose down -v
```

### Local Development
```bash
# Stop backend: Ctrl+C in backend terminal
# Stop frontend: Ctrl+C in frontend terminal
# Stop MongoDB: docker stop mongodb
```

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Check what's using the port
lsof -i :5000  # Backend
lsof -i :3000  # Frontend
lsof -i :27017 # MongoDB

# Kill process or change ports in docker-compose.yml
```

### MongoDB Connection Error
```bash
# Check MongoDB is running
docker ps | grep mongodb

# Check connection string in .env
cat backend/.env | grep MONGODB_URI
```

### Docker Build Fails
```bash
# Clean and rebuild
docker-compose down
docker system prune -f
docker-compose up -d --build
```

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [ml-model/README.md](ml-model/README.md) for ML integration
- Review code comments for security and DevOps explanations

