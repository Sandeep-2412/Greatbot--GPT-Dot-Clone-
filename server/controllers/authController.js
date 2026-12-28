import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
// Register a new user and return the authentication token
export async function signup(req, res){
    const {name, email, password} = req.body;
    if(await User.exists({email})){
        return res.status(400).json({error: "Email already exists"});
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({name, email, passwordHash});
    const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "7d"});
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days,
        path: "/"
    });
    res.json({
        user: {id: user._id, name: user.name, email: user.email, createdAt: user.createdAt,}, token
    });
}
// Verify user credentials and return the authentication token
export async function login(req, res){
    const {email, password} = req.body;
    const user = await User.findOne({email});
    if(!user || !(await bcrypt.compare(password, user.passwordHash))){
        return res.status(401).json({error: "Invalid email or password"});
    }
    const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "7d"});
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days,
        path: "/"
    });
    res.json({
        user: {id: user._id, name: user.name, email: user.email, createdAt: user.createdAt,}, token
    });
}
// Clear auth cookies and log out the user
export async function logout(_req, res){
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });
    res.json({message: "Logged out successfully"});
}
// Return the current logged-in user's information based on the authentication token
export async function me(req, res){
    const {id: _id, name: name, email: email, createdAt: createdAt} = req.user;
    res.json({user: {_id, name, email, createdAt}});
}