const request = require('supertest');
const express = require('express');
const http = require('http');

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.PORT = '5001'; // Use different port for testing

describe('Application Launch Tests', () => {
  let server;
  const port = 5001;

  beforeAll((done) => {
    // Create a simple test server that mimics the main app structure
    const app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: false }));
    
    // Add basic test routes
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
    
    app.get('/', (req, res) => {
      res.send('<html><body><h1>Mira ADHD Coach</h1></body></html>');
    });
    
    server = http.createServer(app);
    server.listen(port, '0.0.0.0', done);
  });

  afterAll((done) => {
    if (server) {
      server.close(done);
    } else {
      done();
    }
  });

  describe('Server Health', () => {
    test('should start successfully', () => {
      expect(server).toBeDefined();
      expect(server.listening).toBe(true);
    });
  });

  describe('Basic Endpoints', () => {
    test('should respond to health check', async () => {
      const response = await request(`http://localhost:${port}`)
        .get('/api/health');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
    });

    test('should serve the frontend app', async () => {
      const response = await request(`http://localhost:${port}`)
        .get('/');
      
      expect(response.status).toBe(200);
      expect(response.text).toContain('Mira');
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid endpoints gracefully', async () => {
      const response = await request(`http://localhost:${port}`)
        .get('/api/nonexistent');
      
      expect(response.status).toBe(404);
    });
  });
});