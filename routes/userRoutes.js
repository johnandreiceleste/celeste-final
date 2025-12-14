const express = require("express")
const router = express.Router()
const bcrypt = require("bcrypt")
const User = require("../models/user")

const requireLogin = (req, res, next) => {
    if(req.session.userId) return next()
        return res.redirect("/users/login")
}

router.get("/index", requireLogin, (req, res) => {
    res.render("index")
})

router.get("/registration", (req, res) => {
    res.render("registration", {formData: {}, errors: {}})
})

router.post("/registration", async (req, res) => {
    try {
        const {username, password} = req.body
        if (password.length == 0) {
            return res.render("registration", {formData: req.body, errors: {password: "Password is required!"}})
        }
        const hashed = await bcrypt.hash(password, 10)
        const user = new User({username, password: hashed})
        await user.save() 
        res.render("login", {formData: {}, message: "User Created"})
    } catch (e) {
        console.error(e.message)
        res.render("registration", {formData: req.body, errors: e.errors})
    }
})

router.get("/login", (req, res) => {
    res.render("login", {formData: {}, message: ""})
})

router.post("/login", async (req, res) => {
    try {
        const {username, password} = req.body
        if (username.length == 0) {
            return res.render("login", {formData: req.body, message: "Username is required"})
        }
        if (password.length == 0) {
            return res.render("login", {formData: req.body, message: "Password is required"})
        }
        const user = await User.findOne({username})
        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user._id
            res.redirect("/users/index")
        } else {
            res.render("login", {formData: req.body, message: "Incorrect username or password"})
        }
    } catch (e) {
        console.error(e.message)
        res.render("login", {formData: req.body, message: "Login failed. Try again."})
    }
})

router.get("/logout", (req, res) => {
    req.session.destroy(err => {
        if (err) return res.send("logout failed")
            return res.redirect("/users/login")
    })
})

module.exports = router