import "dotenv/config";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const app = express();
const port = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === "production";
const authCookieName = "pawcare_session";
const sessionDurationSeconds = 60 * 60 * 8;

app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true },
);

const animalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    type: { type: String, required: true, trim: true, maxlength: 60 },
    age: { type: String, required: true, trim: true, maxlength: 60 },
    imageUrl: { type: String, trim: true, maxlength: 2048, default: "" },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
const Animal = mongoose.model("Animal", animalSchema);

class ConfigurationError extends Error {}

function requireConfiguration() {
  const required = ["MONGODB_URI", "JWT_SECRET", "ADMIN_EMAIL", "ADMIN_PASSWORD"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new ConfigurationError(
      `Missing required environment settings: ${missing.join(", ")}`,
    );
  }
  if (process.env.JWT_SECRET.length < 32) {
    throw new ConfigurationError("JWT_SECRET must be at least 32 characters long.");
  }
  if (process.env.ADMIN_PASSWORD.length < 12) {
    throw new ConfigurationError("ADMIN_PASSWORD must be at least 12 characters long.");
  }
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function setSessionCookie(response, user) {
  const token = jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: sessionDurationSeconds },
  );
  response.cookie(authCookieName, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict",
    maxAge: sessionDurationSeconds * 1000,
    path: "/",
  });
}

async function authenticate(request, response, next) {
  const token = request.cookies[authCookieName];
  if (!token) {
    return response.status(401).json({ message: "Please log in to continue." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) {
      return response.status(401).json({ message: "Your session is no longer valid." });
    }
    request.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return response.status(401).json({ message: "Your session has expired. Please log in again." });
    }
    return next(error);
  }
}

function requireAdmin(request, response, next) {
  if (request.user.role !== "admin") {
    return response.status(403).json({ message: "Administrator access is required." });
  }
  return next();
}

function normalizeAnimalInput(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const type = typeof body.type === "string" ? body.type.trim() : "";
  const age = typeof body.age === "string" ? body.age.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  if (!name || !type || !age) {
    return { error: "Name, type, and age are required." };
  }
  if (imageUrl && !/^https?:\/\//i.test(imageUrl) && !/^(tommy|kitty|rocky|gauri)$/i.test(imageUrl)) {
    return { error: "Image must be an HTTP(S) URL or one of the bundled animal images." };
  }
  return { value: { name, type, age, imageUrl, description } };
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Please try again later." },
});

app.post("/api/auth/register", authLimiter, async (request, response, next) => {
  const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
  const email =
    typeof request.body.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password = request.body.password;

  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ message: "Enter a valid name and email address." });
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return response.status(400).json({ message: "Password must be between 8 and 72 characters." });
  }

  try {
    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "user",
    });
    setSessionCookie(response, user);
    return response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return response.status(409).json({ message: "An account with that email already exists." });
    }
    return next(error);
  }
});

app.post("/api/auth/login", authLimiter, async (request, response, next) => {
  const email =
    typeof request.body.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password = request.body.password;
  if (!email || typeof password !== "string") {
    return response.status(400).json({ message: "Email and password are required." });
  }

  try {
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ message: "Email or password is incorrect." });
    }
    setSessionCookie(response, user);
    return response.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/auth/me", authenticate, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

app.post("/api/auth/logout", (_request, response) => {
  response.clearCookie(authCookieName, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict",
    path: "/",
  });
  response.status(204).end();
});

app.get("/api/animals", async (_request, response, next) => {
  try {
    const animals = await Animal.find().sort({ createdAt: 1 });
    response.json({ animals });
  } catch (error) {
    next(error);
  }
});

app.post("/api/animals", authenticate, requireAdmin, async (request, response, next) => {
  const input = normalizeAnimalInput(request.body);
  if (input.error) return response.status(400).json({ message: input.error });

  try {
    const animal = await Animal.create(input.value);
    return response.status(201).json({ animal });
  } catch (error) {
    return next(error);
  }
});

app.put("/api/animals/:id", authenticate, requireAdmin, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: "Invalid animal ID." });
  }
  const input = normalizeAnimalInput(request.body);
  if (input.error) return response.status(400).json({ message: input.error });

  try {
    const animal = await Animal.findByIdAndUpdate(request.params.id, input.value, {
      new: true,
      runValidators: true,
    });
    if (!animal) return response.status(404).json({ message: "Animal not found." });
    return response.json({ animal });
  } catch (error) {
    return next(error);
  }
});

app.delete("/api/animals/:id", authenticate, requireAdmin, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: "Invalid animal ID." });
  }
  try {
    const animal = await Animal.findByIdAndDelete(request.params.id);
    if (!animal) return response.status(404).json({ message: "Animal not found." });
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
});

app.use((error, _request, response, _next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return response.status(400).json({ message: "The submitted data is invalid." });
  }
  console.error("API request failed:", error.name || "Error");
  return response.status(500).json({ message: "An unexpected server error occurred." });
});

async function initializeAdmin() {
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const configuredAdmin = await User.findOne({ email });
  const existingAdmin = await User.findOne({ role: "admin" });

  if (existingAdmin) {
    if (existingAdmin.email !== email) {
      throw new Error("An administrator already exists with a different ADMIN_EMAIL.");
    }
    return;
  }
  if (configuredAdmin) {
    throw new Error("ADMIN_EMAIL belongs to an existing non-admin account.");
  }

  await User.create({
    name: process.env.ADMIN_NAME?.trim() || "PawCare Admin",
    email,
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
    role: "admin",
  });
  console.info("Initial PawCare administrator created.");
}

async function initializeAnimals() {
  if ((await Animal.estimatedDocumentCount()) > 0) return;
  await Animal.insertMany([
    { name: "Tommy", type: "Dog", age: "2 Years", imageUrl: "tommy" },
    { name: "Kitty", type: "Cat", age: "1 Year", imageUrl: "kitty" },
    { name: "Rocky", type: "Dog", age: "3 Years", imageUrl: "rocky" },
    { name: "Gauri", type: "Cow", age: "4 Years", imageUrl: "gauri" },
  ]);
  console.info("Initial adoption listings created.");
}

async function start() {
  requireConfiguration();
  await mongoose.connect(process.env.MONGODB_URI);
  await initializeAdmin();
  await initializeAnimals();
  app.listen(port, () => {
    console.info(`PawCare API listening on port ${port}.`);
  });
}

start().catch(async (error) => {
  if (error instanceof ConfigurationError) {
    console.error(`PawCare API configuration error: ${error.message}`);
  } else {
    console.error(
      "PawCare API could not connect or initialize. Check MongoDB network access and administrator bootstrap settings.",
    );
    console.error("Startup error type:", error.name || "Error");
  }
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error("Could not close the MongoDB connection:", disconnectError.name || "Error");
  }
  process.exitCode = 1;
});
