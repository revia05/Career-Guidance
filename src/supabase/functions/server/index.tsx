import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Middleware
app.use("*", cors());
app.use("*", logger(console.log));

// Create Supabase client
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// Helper function to generate session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ==================== AUTH ROUTES ====================

// Sign up new user
app.post("/make-server-c1a0b791/auth/signup", async (c) => {
  try {
    const { name, email, password } = await c.req.json();

    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true, // Auto-confirm since email server not configured
    });

    if (error) {
      console.log("Signup error:", error);
      return c.json({ error: error.message }, 400);
    }

    // Log signup interaction
    const userId = data.user.id;
    const timestamp = Date.now();
    await kv.set(`user_interaction:${userId}:${timestamp}`, {
      action: "signup",
      email,
      name,
      timestamp: new Date().toISOString(),
    });

    return c.json({ 
      success: true, 
      user: { 
        id: userId, 
        email: data.user.email, 
        name 
      } 
    });
  } catch (error) {
    console.log("Signup error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Sign in user
app.post("/make-server-c1a0b791/auth/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();

    // Sign in with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log("Signin error:", error);
      return c.json({ error: error.message }, 400);
    }

    const userId = data.user.id;
    const sessionId = generateSessionId();
    const timestamp = Date.now();

    // Store session info
    await kv.set(`user_session:${userId}:${sessionId}`, {
      userId,
      email: data.user.email,
      name: data.user.user_metadata.name,
      sessionId,
      loginTime: new Date().toISOString(),
      status: "active",
    });

    // Log login interaction
    await kv.set(`user_interaction:${userId}:${timestamp}`, {
      action: "login",
      email: data.user.email,
      sessionId,
      timestamp: new Date().toISOString(),
    });

    return c.json({
      success: true,
      accessToken: data.session.access_token,
      user: {
        id: userId,
        email: data.user.email,
        name: data.user.user_metadata.name,
      },
      sessionId,
    });
  } catch (error) {
    console.log("Signin error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Sign out user
app.post("/make-server-c1a0b791/auth/signout", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    // Get user from token
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const { sessionId } = await c.req.json();
    const userId = user.id;
    const timestamp = Date.now();

    // Update session status
    const sessionKey = `user_session:${userId}:${sessionId}`;
    const session = await kv.get(sessionKey);
    if (session) {
      await kv.set(sessionKey, {
        ...session,
        logoutTime: new Date().toISOString(),
        status: "inactive",
      });
    }

    // Log logout interaction
    await kv.set(`user_interaction:${userId}:${timestamp}`, {
      action: "logout",
      email: user.email,
      sessionId,
      timestamp: new Date().toISOString(),
    });

    // Sign out from Supabase
    await supabase.auth.admin.signOut(accessToken);

    return c.json({ success: true });
  } catch (error) {
    console.log("Signout error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== INTERACTION TRACKING ====================

// Track user interaction
app.post("/make-server-c1a0b791/track/interaction", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const { action, step, data: interactionData } = await c.req.json();
    const userId = user.id;
    const timestamp = Date.now();

    // Store interaction
    await kv.set(`user_interaction:${userId}:${timestamp}`, {
      action,
      step,
      data: interactionData,
      email: user.email,
      timestamp: new Date().toISOString(),
    });

    return c.json({ success: true });
  } catch (error) {
    console.log("Track interaction error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== ASSESSMENT DATA ====================

// Save assessment progress
app.post("/make-server-c1a0b791/assessment/save", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const { profile, step } = await c.req.json();
    const userId = user.id;
    const timestamp = Date.now();

    // Save assessment data
    await kv.set(`user_assessment:${userId}`, {
      userId,
      email: user.email,
      profile,
      currentStep: step,
      lastUpdated: new Date().toISOString(),
    });

    // Track interaction
    await kv.set(`user_interaction:${userId}:${timestamp}`, {
      action: "assessment_progress",
      step,
      email: user.email,
      timestamp: new Date().toISOString(),
    });

    return c.json({ success: true });
  } catch (error) {
    console.log("Save assessment error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Save final results
app.post("/make-server-c1a0b791/assessment/results", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const { profile, results } = await c.req.json();
    const userId = user.id;
    const timestamp = Date.now();

    // Save results
    await kv.set(`user_results:${userId}`, {
      userId,
      email: user.email,
      profile,
      results,
      completedAt: new Date().toISOString(),
    });

    // Track interaction
    await kv.set(`user_interaction:${userId}:${timestamp}`, {
      action: "assessment_completed",
      email: user.email,
      resultsCount: results.length,
      timestamp: new Date().toISOString(),
    });

    return c.json({ success: true });
  } catch (error) {
    console.log("Save results error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get user's assessment data
app.get("/make-server-c1a0b791/assessment/get", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const userId = user.id;

    const assessment = await kv.get(`user_assessment:${userId}`);
    const results = await kv.get(`user_results:${userId}`);

    return c.json({ 
      success: true, 
      assessment,
      results 
    });
  } catch (error) {
    console.log("Get assessment error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== ADMIN ANALYTICS ====================

// Get all user interactions (for admin dashboard)
app.get("/make-server-c1a0b791/admin/interactions", async (c) => {
  try {
    // In production, you'd want to add admin authentication here
    const interactions = await kv.getByPrefix("user_interaction:");
    
    return c.json({ 
      success: true, 
      interactions,
      count: interactions.length 
    });
  } catch (error) {
    console.log("Get interactions error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get all sessions (for admin dashboard)
app.get("/make-server-c1a0b791/admin/sessions", async (c) => {
  try {
    const sessions = await kv.getByPrefix("user_session:");
    
    return c.json({ 
      success: true, 
      sessions,
      count: sessions.length 
    });
  } catch (error) {
    console.log("Get sessions error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get all assessments (for admin dashboard)
app.get("/make-server-c1a0b791/admin/assessments", async (c) => {
  try {
    const assessments = await kv.getByPrefix("user_assessment:");
    const results = await kv.getByPrefix("user_results:");
    
    return c.json({ 
      success: true, 
      assessments,
      results,
      totalUsers: assessments.length 
    });
  } catch (error) {
    console.log("Get assessments error:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Health check
app.get("/make-server-c1a0b791/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);
