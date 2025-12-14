const express = require("express")
const app = express()
const session = require("express-session")
const connectDB = require("./db/connection")

app.set("view engine", "ejs")
app.use(express.urlencoded({extended: true}))
app.use(session({
    secret: "secret",
    resave: false,
    saveUninitialized: true
}))

connectDB()

app.get("/", (req, res) => {
    res.redirect("/users/login")
})

const userRoutes = require("./routes/userRoutes")
app.use("/users", userRoutes)

app.listen(3000, ()=>{
    console.log("http://localhost:3000")
})