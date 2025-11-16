const express = require("express");
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const cors = require("cors");  
app.use(cors());
app.use(express.static("public"));

const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

mongoose.connect("mongodb://127.0.0.1:27017/webdev", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const UserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    practiceHistory: [
        {
            codeTitle: String,
            date: { type: Date, default: Date.now }
        }
    ]
});

const User = mongoose.model("User", UserSchema);


// ---------------- REGISTER ROUTE ----------------
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.json({ message: "User already exists" });
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // save new user
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        res.json({ message: "User registered successfully!" });
    } 
    catch (err) {
        res.json({ error: err.message });
    }
});

app.post("/get-user", async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) return res.json({ success: false, message: "User not found" });

        res.json({
            success: true,
            name: user.name,
            history: user.practiceHistory
        });

    } catch (err) {
        res.json({ success: false, message: err.message });
    }
});

// ---------------- LOGIN ROUTE ----------------
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        // find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: "Incorrect password" });
        }

        return res.json({ success: true, message: "Login successful" });
    } 
    catch (err) {
    console.log("LOGIN ERROR:", err);   // shows actual backend error in terminal
    res.json({ success: false, message: "Server error", error: err.message });
}
});

app.post("/practice/save", async (req, res) => {
    const { email, codeTitle } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        user.practiceHistory.push({ codeTitle });
        await user.save();

        res.json({ success: true, message: "Practice saved!" });
    } 
    catch (err) {
        console.log("Practice Save Error:", err);
        res.json({ success: false, message: err.message });
    }
});

app.post("/practice/history", async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({ success: true, history: user.practiceHistory });
    } 
    catch (err) {
        console.log("Practice History Error:", err);
        res.json({ success: false, message: err.message });
    }
});

// static
app.use(express.static("public"));

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Home
app.get("/", (req, res) => {
  res.render("home");
});

// CATEGORY ROUTES
app.get("/tree-algorithms", (req, res) => {
  res.render("tree-algorithms");
});

app.get("/sorting-algorithms", (req, res) => {
  res.render("sorting-algorithms");
});

app.get("/graph-algorithms", (req, res) => {
  res.render("graph-algorithms");
});

app.get("/dynamic-programming", (req, res) => {
  res.render("dynamic-programming");
});

app.get("/greedy-algorithms", (req, res) => {
  res.render("greedy-algorithms");
});

app.get("/searching-algorithms", (req, res) => {
  res.render("searching-algorithms");
});

// COMING SOON PAGE
app.get("/comingsoon", (req, res) => {
  res.render("ComingSoon");  // rename file if needed
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/123", (req, res) => {
  res.render("123");
});

// Linear Search Page
app.get("/linear-search", (req, res) => {
  res.render("linear-search");
});

// Binary Search Page
app.get("/binary-search", (req, res) => {
  res.render("binary-search");
});

app.get("/practice", (req, res) => {
    res.render("practice");
});

app.listen(3000, () => console.log("Server running"));