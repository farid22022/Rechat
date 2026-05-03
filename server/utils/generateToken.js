import jwt from "jsonwebtoken";

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET || "change-this-secret", {
    expiresIn: "30d"
  });

export default generateToken;
