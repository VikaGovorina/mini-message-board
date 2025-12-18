require("dotenv").config();

console.log("DB URL:", process.env.DATABASE_URL);

const {Client} = require("pg");

const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {rejectUnauthorized: false}
});

async function init() {
    await client.connect();

    await client.query(`
        create table if not exists messages (
            id serial primary key,
            user_name text not null,
            text text not null, 
            added timestamp default current_timestamp
        );    
    `);

    await client.query(`
        insert into messages (user_name, text)   
        values
            ('Amando', 'Hi, there!'),
            ('Charles', 'Hello World!')
        on conflict do nothing; 
    `);

    await client.end();
    console.log('DB initialized');
}

init().catch(console.error);