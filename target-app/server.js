const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Target application is running!");
});

app.get("/products", (req, res) => {
    const id = req.query.id;

    res.json({
        message: "Product requested",
        productId: id
    });
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    res.json({
        message: "Login request received",
        username: username
    });
});

app.listen(3000, () => {
    console.log("Target application running on http://localhost:3000");
});
