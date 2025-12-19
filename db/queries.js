const pool = require("./pool");

async function getAllMessages() {
    const { rows } = await pool.query(
        "select * from messages order by added desc"
    );
    return rows;
}

async function getMessageById(id) {
    const { rows } = await pool.query(
        "select * from messages where id = $1",
        [id]
    );
    return rows[0];
}

async function insertMessage(author, text) {
    await pool.query(
        "insert into messages (user_name, text) values ($1, $2)",
        [author, text]
    );
}

async function deleteMessage(id) {
    await pool.query(
        "delete from messages where id = $1",
        [id]
    );
}

async function editMessage(id, author, text) {
    await pool.query(
        "update messages set user_name = $1, text = $2 where id = $3",
        [author, text, id]
    );
}

async function registerUser(name, hash) {
    await pool.query(
        "INSERT INTO users (username, password_hash) VALUES ($1, $2)",
        [name, hash]  
    );
}

module.exports = {
    getAllMessages,
    getMessageById,
    insertMessage,
    deleteMessage,
    editMessage,
    registerUser,
};