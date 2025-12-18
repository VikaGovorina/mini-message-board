const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const db = require("../db/queries");

// const messages = [
//   {
//     text: "Hi there!",
//     user: "Amando",
//     added: new Date()
//   },
//   {
//     text: "Hello World!",
//     user: "Charles",
//     added: new Date()
//   }
// ];

router.get("/", async (req, res) => {
    const messages = await db.getAllMessages();
    res.render("index", {title: "Mini Messageboard", messages: messages});
});

router.get("/new", (req, res) => {
    res.render("form", {title: "New Message"});
});

// router.post("/new", (req, res) => {
//     const { messageAuthor, messageText } = req.body;

//     messages.push({
//         text: messageText,
//         user: messageAuthor,
//         added: new Date()
//     });

//     res.redirect("/");
// });
router.post(
    "/new",
    [
        body("messageAuthor")
            .trim()
            .isLength({min: 1, max: 50})
            .withMessage("Author name must be between 1 and 50 characters"),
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

        const { messageAuthor, messageText } = req.body;
        await db.insertMessage(messageAuthor, messageText);
        res.redirect("/");  
    }
);

// router.get("/message/:id", (req, res) => {
//     const message = messages[req.params.id];

//     res.render("message", {message});
// });
router.get("/messages/:id", async (req, res) => {
    const message = await db.getMessageById(req.params.id);

    if (!message) {
        return res.status(404).send("Message not found");
    }

    res.render("message", { message });
});

module.exports = router;