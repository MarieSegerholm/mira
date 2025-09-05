import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// Health check endpoint - MUST be registered first to avoid middleware interference
app.get('/health', (req: Request, res: Response) => {
  
  // Set timeout to ensure quick response
  const timeout = setTimeout(() => {
    if (!res.headersSent) {
      res.status(500).json({ status: 'timeout', timestamp: new Date().toISOString() });
    }
  }, 2000); // 2 second timeout

  try {
    // Quick response without any external dependencies
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      port: process.env.PORT || '5000',
      uptime: process.uptime()
    });
    
    clearTimeout(timeout);
  } catch (error) {
    clearTimeout(timeout);
    
    if (!res.headersSent) {
      res.status(500).json({ 
        status: 'error', 
        timestamp: new Date().toISOString(),
        error: 'Health check failed'
      });
    }
  }
});

// Performance and security middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Add compression and caching headers
app.use((req, res, next) => {
  // Enable compression for all text-based responses
  res.set('Vary', 'Accept-Encoding');
  
  // Set caching headers based on file type
  const ext = req.path.split('.').pop()?.toLowerCase();
  
  if (['js', 'css', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ico', 'woff', 'woff2'].includes(ext || '')) {
    // Static assets - cache for 1 year
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (['html', 'json', 'xml'].includes(ext || '') || req.path === '/') {
    // Dynamic content - cache for 1 hour with revalidation
    res.set('Cache-Control', 'public, max-age=3600, must-revalidate');
  } else if (req.path.startsWith('/api/')) {
    // API endpoints - no cache for dynamic data
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
  }
  
  // Security headers
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('X-XSS-Protection', '1; mode=block');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    const server = await registerRoutes(app);

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      console.error('Error occurred:', err);
      res.status(status).json({ message });
      // Removed 'throw err;' to prevent server crashes
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // ALWAYS serve the app on the port specified in the environment variable PORT
    // Other ports are firewalled. Default to 5000 if not specified.
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = parseInt(process.env.PORT || '5000', 10);
    
    const httpServer = server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, async () => {
      log(`serving on port ${port}`);
      
      // Auto-seed Mira posts on server start (development only)
      if (app.get("env") === "development") {
        try {
          const { seedMiraPosts } = await import('./seedMiraPosts');
          await seedMiraPosts();
          log(`🌱 Mira community posts seeded successfully`);
        } catch (error) {
          log(`⚠️ Failed to seed Mira posts: ${error}`);
        }
      }
    });

    // Graceful shutdown handling
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully');
      httpServer.close(() => {
        console.log('Process terminated');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('SIGINT received, shutting down gracefully');  
      httpServer.close(() => {
        console.log('Process terminated');
        process.exit(0);
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      console.error('Uncaught Exception:', err);
      httpServer.close(() => {
        process.exit(1);
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
      httpServer.close(() => {
        process.exit(1);
      });
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
})();
