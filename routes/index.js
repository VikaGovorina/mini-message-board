const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const db = require("../db/queries");
const bcrypt = require("bcrypt");
const passport = require("passport");
const { isAuth, isAdmin } = require("../middleware/auth");

router.get("/", async (req, res) => {
    const messages = await db.getAllMessages();
    res.render("index", {title: "Mini Messageboard", messages: messages, user: req.user});
});

router.get("/new", (req, res) => {
    res.render("form", {title: "New Message"});
});

router.post(
    "/new",
    [
        body("messageText")
            .trim()
            .isLength({min: 1, max: 500})
            .withMessage("Message text must be between 1 and 500 characters")         
    ],
    async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render("form", {
                title: "New Message",
                errors: errors.array()
            });
        }

        const { messageText } = req.body;
        await db.insertMessage(req.user.id, messageText);
        res.redirect("/");  
    }
);

router.get("/message/:id", async (req, res) => {
    const message = await db.getMessageById(req.params.id);

    if (!message) {
        return res.status(404).send("Message not found");
    }

    res.render("message", { message });
});

router.post("/message/:id/delete", isAuth, isAdmin, async (req, res) => {
    // const { password } = req.body;
    // if (password !== process.env.ADMIN_PASSWORD) {
    //     return res.status(403).send("Wrong password!");
    // }
    await db.deleteMessage(req.params.id);
    res.redirect("/");
});

router.get("/message/:id/edit", async (req, res) => {
    const message = await db.getMessageById(req.params.id);

    if (!message) {
        return res.status(404).send("Message not found");
    }

    res.render("edit", { message });
});

router.post("/message/:id/edit", async (req, res) => {
  const { messageAuthor, messageText, password } = req.body;

  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(403).send("Wrong password");
  }

  await db.editMessage(
    req.params.id,
    messageAuthor,
    messageText
  );

  res.redirect(`/message/${req.params.id}`);
});

router.get("/register", (req, res) => {
    res.render("register", { errors: []});
});

router.post(
    "/register", 
    [
        body("username").trim().isLength({ min: 3 }),
        body("password").isLength({ min: 6 }),
        body("confirmPassword").custom((value, { req }) => {
            if (value != req.body.password) {
                throw new Error("Passwords don't match");
            }
            return true;    
        })
    ],
    async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.render("register", { errors: errors.array() });
        }

        const hash = await bcrypt.hash(req.body.password, 10);

        // await pool.query(
        //     "INSERT INTO users (username, password_hash) VALUES ($1, $2)",
        //     [req.body.username, hash]  
        // );
        await db.registerUser(req.body.username, hash);

        res.redirect("/login");
    }
);

router.get("/login", (req, res) => {
    res.render("login");
});

router.post(
    "/login",
    passport.authenticate("local", {
        successRedirect: "/",
        failureRedirect: "/login"
    })
);

router.post("/logout", (req, res) => {
    req.logout(() => {
        res.redirect("/");
    });
});

module.exports = router;