import User from "../models/User.js";
import { verifyFirebaseToken } from "../config/firebaseAdmin.js";
import generateToken from "../utils/generateToken.js";
import { isEmail, normalizeUsername, requireFields, sanitizeText } from "../utils/validators.js";
import crypto from "node:crypto";

const authPayload = (user) => ({ user, token: generateToken(user._id) });

const uniqueUsername = async (source) => {
  const base = normalizeUsername(source || "user") || "user";
  let candidate = base;
  let suffix = 1;

  while (await User.exists({ username: candidate })) {
    candidate = normalizeUsername(`${base}${suffix}`);
    suffix += 1;
  }

  return candidate;
};

export const register = async (req, res, next) => {
  try {
    requireFields(req.body, ["name", "username", "email", "password"]);
    const email = String(req.body.email).toLowerCase().trim();
    const username = normalizeUsername(req.body.username);

    if (!isEmail(email)) {
      const error = new Error("Please provide a valid email address");
      error.statusCode = 400;
      throw error;
    }
    if (!username || req.body.password.length < 6) {
      const error = new Error("Username is invalid or password is too short");
      error.statusCode = 400;
      throw error;
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      const error = new Error("Email or username is already in use");
      error.statusCode = 409;
      throw error;
    }

    const user = await User.create({
      name: sanitizeText(req.body.name).slice(0, 80),
      username,
      email,
      password: req.body.password,
      bio: sanitizeText(req.body.bio || "")
    });

    res.status(201).json(authPayload(user));
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    requireFields(req.body, ["email", "password"]);
    const user = await User.findOne({ email: String(req.body.email).toLowerCase().trim() });

    if (!user || !(await user.matchPassword(req.body.password))) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    res.json(authPayload(user));
  } catch (error) {
    next(error);
  }
};

export const firebaseLogin = async (req, res, next) => {
  try {
    requireFields(req.body, ["idToken"]);
    const decoded = await verifyFirebaseToken(req.body.idToken);
    const email = String(decoded.email || "").toLowerCase().trim();

    if (!email || !isEmail(email)) {
      const error = new Error("Firebase account must have a valid email address");
      error.statusCode = 400;
      throw error;
    }

    const providerId = decoded.firebase?.sign_in_provider || "password";
    const authProvider = providerId === "google.com" ? "google" : "firebase-password";
    let user = await User.findOne({ $or: [{ firebaseUid: decoded.uid }, { email }] });

    if (!user) {
      const displayName = sanitizeText(req.body.name || decoded.name || email.split("@")[0]).slice(0, 80);
      user = await User.create({
        name: displayName,
        username: await uniqueUsername(req.body.username || decoded.email?.split("@")[0] || decoded.uid),
        email,
        password: crypto.randomUUID(),
        firebaseUid: decoded.uid,
        authProvider,
        avatar: decoded.picture || ""
      });
    } else {
      user.firebaseUid = user.firebaseUid || decoded.uid;
      user.authProvider = authProvider;
      user.avatar = user.avatar || decoded.picture || "";
      if (req.body.name || decoded.name) user.name = sanitizeText(req.body.name || decoded.name).slice(0, 80);
      await user.save();
    }

    res.json(authPayload(user));
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
};

export const me = async (req, res) => {
  res.json(req.user);
};
