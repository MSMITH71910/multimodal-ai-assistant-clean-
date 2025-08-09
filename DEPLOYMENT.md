# 🚀 Deployment Guide - Multimodal AI Assistant

## ✅ Pre-Deployment Checklist

### 🔑 API Keys Configuration
- [ ] OpenAI API key configured in `.env`
- [ ] Anthropic API key configured (optional)
- [ ] API keys have sufficient credits/quota
- [ ] Environment variables properly set

### 📦 Dependencies & Build
- [ ] All dependencies installed (`npm run install-all`)
- [ ] Server dependencies verified
- [ ] Client dependencies verified
- [ ] No security vulnerabilities in packages

### 🧪 Testing & Validation
- [ ] Health check passes (`node health-check.js`)
- [ ] Server starts without errors
- [ ] Client builds successfully
- [ ] Voice recording works
- [ ] Image upload works
- [ ] Text chat functions
- [ ] Context memory works
- [ ] Provider switching works

## 🌐 Production Deployment Options

### Option 1: Traditional VPS/Server

#### Server Setup
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <your-repo>
cd multimodal-ai-assistant
npm run install-all

# Configure environment
cp .env.example .env
nano .env  # Add your API keys

# Build client for production
cd client
npm run build
cd ..
```

#### Process Management (PM2)
```bash
# Install PM2
npm install -g pm2

# Start server with PM2
pm2 start server/index.js --name "multimodal-ai"
pm2 startup
pm2 save
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Serve React build
    location / {
        root /path/to/multimodal-ai-assistant/client/build;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Option 2: Docker Deployment

#### Dockerfile (Server)
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY server/package*.json ./
RUN npm ci --only=production

# Copy server code
COPY server/ ./

EXPOSE 5000

CMD ["node", "index.js"]
```

#### Dockerfile (Client)
```dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY client/package*.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
```

#### Docker Compose
```yaml
version: '3.8'

services:
  server:
    build: 
      context: .
      dockerfile: Dockerfile.server
    ports:
      - "5000:5000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - NODE_ENV=production
    volumes:
      - ./server/temp:/app/temp

  client:
    build:
      context: .
      dockerfile: Dockerfile.client
    ports:
      - "80:80"
    depends_on:
      - server
```

### Option 3: Cloud Platform Deployment

#### Vercel (Frontend) + Railway/Render (Backend)

**Frontend (Vercel):**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from client directory
cd client
vercel --prod
```

**Backend (Railway):**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy from server directory
cd server
railway login
railway init
railway up
```

#### Environment Variables for Cloud
```bash
# Set in your cloud platform
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
NODE_ENV=production
PORT=5000
```

## 🔒 Security Considerations

### API Security
- [ ] API keys stored securely (environment variables)
- [ ] Rate limiting implemented
- [ ] File upload validation in place
- [ ] CORS properly configured
- [ ] HTTPS enabled in production

### File Security
- [ ] File type validation
- [ ] File size limits enforced
- [ ] Temporary file cleanup
- [ ] No sensitive data in logs

### Network Security
- [ ] Firewall configured
- [ ] Only necessary ports open
- [ ] SSL/TLS certificates installed
- [ ] Security headers configured

## 📊 Monitoring & Maintenance

### Health Monitoring
```bash
# Create health check script
#!/bin/bash
curl -f http://localhost:5000/api/health || exit 1
```

### Log Management
```bash
# PM2 logs
pm2 logs multimodal-ai

# Custom logging
tail -f /var/log/multimodal-ai.log
```

### Performance Monitoring
- Monitor API response times
- Track memory usage
- Monitor file upload sizes
- Watch for rate limit hits

## 🔧 Troubleshooting

### Common Issues

#### "API key not configured"
```bash
# Check environment variables
echo $OPENAI_API_KEY
# Restart server after adding keys
pm2 restart multimodal-ai
```

#### "Socket connection failed"
```bash
# Check if server is running
curl http://localhost:5000/api/health
# Check firewall settings
sudo ufw status
```

#### "File upload failed"
```bash
# Check file permissions
ls -la server/temp/
# Check disk space
df -h
```

#### "Voice recording not working"
```bash
# Ensure HTTPS in production
# Check microphone permissions
# Verify WebRTC support
```

## 📈 Scaling Considerations

### Horizontal Scaling
- Load balancer for multiple server instances
- Redis for session storage
- CDN for static assets
- Database for persistent conversation history

### Performance Optimization
- Image compression before upload
- Audio compression for voice messages
- Caching for repeated API calls
- Connection pooling for databases

### Cost Optimization
- Monitor API usage and costs
- Implement request caching
- Use cheaper models for simple tasks
- Set up usage alerts

## 🎯 Production Checklist

### Before Go-Live
- [ ] All tests passing
- [ ] Performance testing completed
- [ ] Security audit performed
- [ ] Backup strategy in place
- [ ] Monitoring configured
- [ ] Documentation updated
- [ ] Team trained on deployment

### Post-Deployment
- [ ] Health checks passing
- [ ] Monitoring alerts configured
- [ ] Log aggregation working
- [ ] Backup verification
- [ ] Performance baseline established
- [ ] User feedback collection setup

## 📞 Support & Maintenance

### Regular Maintenance
- Update dependencies monthly
- Review API usage and costs
- Clean up temporary files
- Monitor performance metrics
- Update documentation

### Emergency Procedures
- Server restart procedure
- Rollback plan
- Emergency contacts
- Incident response plan

---

**🎉 Your Multimodal AI Assistant is ready for production deployment!**

This comprehensive setup ensures:
- ✅ Scalable architecture
- ✅ Security best practices  
- ✅ Monitoring and maintenance
- ✅ Production-ready deployment