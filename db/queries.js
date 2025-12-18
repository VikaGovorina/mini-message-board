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

module.exports = {
    getAllMessages,
    getMessageById,
    insertMessage
};